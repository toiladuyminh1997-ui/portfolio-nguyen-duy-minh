"""Extract images + text data from the two CV .ai files (PDF-compatible) into ../img and ../js/data.js.

usage: python tools/extract.py            (all)
       python tools/extract.py wineco ... (only those slugs; data.js is always rewritten)
Raw embedded images are taken at full resolution (CMYK -> sRGB), resized to MAX px, saved as WebP.
Branding pages with "logo": true also get the vector logo area rendered crisply (logo.webp).
"""
import io, json, os, sys, warnings
warnings.filterwarnings("ignore")
import fitz
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, "tools", "projects.json"), encoding="utf-8"))
IMG = os.path.join(ROOT, "img")
MAX = 1800     # gallery images
THUMB = 760    # card / archive thumbs
MIN_SIDE = 120

docs = {k: fitz.open(v) for k, v in CFG["sources"].items()}


def pil_from_xref(doc, xref):
    pix = fitz.Pixmap(doc, xref)
    info = doc.extract_image(xref)
    if pix.alpha:
        pix = fitz.Pixmap(pix, 0)
    if pix.colorspace and pix.colorspace.n != 3:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    sm = info.get("smask") or 0
    if sm:
        try:
            m = fitz.Pixmap(doc, sm)
            if m.n != 1:
                m = fitz.Pixmap(fitz.csGRAY, m)
            mask = Image.frombytes("L", (m.width, m.height), m.samples)
            if mask.size != im.size:
                mask = mask.resize(im.size, Image.LANCZOS)
            if mask.getextrema()[0] < 250:
                im = im.convert("RGBA")
                im.putalpha(mask)
        except Exception as e:  # noqa
            print("   smask fail", xref, e)
    return im


def save(im, path, maxside, q=82):
    im = im.copy()
    im.thumbnail((maxside, maxside), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    return im.size


def page_images(src, pno):
    """xrefs of real images on a page in reading order, with their bbox."""
    p = docs[src][pno - 1]
    seen, out = set(), []
    for inf in p.get_image_info(xrefs=True):
        x = inf["xref"]
        if not x or x in seen:
            continue
        if min(inf["width"], inf["height"]) < MIN_SIDE:
            continue
        r = fitz.Rect(inf["bbox"]) & p.rect
        if r.is_empty or r.width < 40 or r.height < 40:
            continue
        seen.add(x)
        out.append((x, r))
    # reading order: rows (by top, tolerance 60pt) then left -> right
    out.sort(key=lambda t: (round(t[1].y0 / 60), t[1].x0))
    return out


def render_clip(src, pno, rect, zoom):
    p = docs[src][pno - 1]
    pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=rect, colorspace=fitz.csRGB, alpha=False)
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def logo_rect(src, pno):
    p = docs[src][pno - 1]
    imgs = [fitz.Rect(i["bbox"]) for i in p.get_image_info()]
    U = fitz.Rect()
    for g in p.get_drawings():
        r = g["rect"]
        if r.width > 1300 and r.height > 900:
            continue
        if any(ib.contains(r) for ib in imgs):
            continue
        if r.x1 < 660 and r.y0 > 300 and r.width < 400:
            U |= r
    blocks = [fitz.Rect(b[:4]) for b in p.get_text("blocks")]
    for r in blocks:  # wordmarks set as live text
        if r.y0 > 330 and r.x1 < 660:
            U |= r
    if U.is_empty:
        return None
    top = U.y0 - 40
    for r in blocks:  # never reach up into the description paragraph
        if r.y1 <= U.y0 + 2 and r.x0 < U.x1 and r.x1 > U.x0:
            top = max(top, r.y1 + 4)
    return fitz.Rect(U.x0 - 40, top, U.x1 + 40, U.y1 + 40)


def main(only):
    data = {"cats": CFG["cats"], "projects": [], "extras": {}}
    for pr in CFG["projects"]:
        slug = pr["slug"]
        d = os.path.join(IMG, "w", slug)
        do = (not only) or slug in only
        imgs = []
        best, best_area = None, -1
        n = 0
        for src, pno in pr["pages"]:
            for x, r in page_images(src, pno):
                n += 1
                name = f"{n:02d}.webp"
                if do:
                    im = pil_from_xref(docs[src], x)
                    w, h = save(im, os.path.join(d, name), MAX)
                else:
                    with Image.open(os.path.join(d, name)) as im0:
                        w, h = im0.size
                imgs.append({"src": f"img/w/{slug}/{name}", "w": w, "h": h})
                area = r.width * r.height
                if (src, pno) == tuple(pr["pages"][0]) and area > best_area:
                    best, best_area = n, area
        cover = pr.get("cover", best)
        if do:
            with Image.open(os.path.join(d, f"{cover:02d}.webp")) as im:
                save(im, os.path.join(d, "thumb.webp"), THUMB, 80)
        item = {k: v for k, v in pr.items() if k not in ("pages",)}
        item["images"] = imgs
        item["cover"] = f"img/w/{slug}/{cover:02d}.webp"
        item["thumb"] = f"img/w/{slug}/thumb.webp"
        if pr.get("logo"):
            src, pno = pr["pages"][0]
            r = logo_rect(src, pno)
            if r:
                if do:
                    im = render_clip(src, pno, r, 4)
                    save(im, os.path.join(d, "logo.webp"), 1400, 90)
                item["logo"] = f"img/w/{slug}/logo.webp"
            else:
                item.pop("logo", None)
        data["projects"].append(item)
        print(f"{slug:22s} {len(imgs):2d} imgs  cover {cover}", flush=True)

    # section illustrations (category covers + contents + cover)
    ex = CFG["extras"]
    if not only:
        for c in CFG["cats"]:
            src, pno = c["art"]
            x, r = page_images(src, pno)[0]
            save(pil_from_xref(docs[src], x), os.path.join(IMG, "cat", c["id"] + ".webp"), 1400)
        src, pno = ex["contents_art"]
        x, r = page_images(src, pno)[0]
        save(pil_from_xref(docs[src], x), os.path.join(IMG, "cat", "contents.webp"), 1400)
        src, pno = ex["cover"]
        p = docs[src][pno - 1]
        save(render_clip(src, pno, p.rect, 2.4), os.path.join(IMG, "cover.webp"), 2400, 86)
        src, pno, x = ex["portrait_cv"]
        save(pil_from_xref(docs[src], x), os.path.join(IMG, "about", "portrait-cv.webp"), 1200)
        for key in ("awards", "hobbies"):
            for src, pno, xs in ex[key]:
                for i, x in enumerate(xs):
                    save(pil_from_xref(docs[src], x), os.path.join(IMG, "about", f"{key}-{i+1}.webp"), 1400)
    data["extras"] = {
        "awards": [f"img/about/awards-{i+1}.webp" for i in range(len(ex["awards"][0][2]))],
        "hobbies": [f"img/about/hobbies-{i+1}.webp" for i in range(len(ex["hobbies"][0][2]))],
    }
    js = "window.DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
    os.makedirs(os.path.join(ROOT, "js"), exist_ok=True)
    open(os.path.join(ROOT, "js", "data.js"), "w", encoding="utf-8").write(js)
    print("data.js written:", len(data["projects"]), "projects")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
