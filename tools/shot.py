"""Screenshot the site at scroll positions (fractions of a section or absolute px) + collect console errors.
usage: python tools/shot.py URL OUTPREFIX W H spec1 spec2 ...
  spec: '#id@0.5' -> scroll to section id, 50% through its sticky range; 'y=1200' -> absolute; 'hash=#/works' -> route
"""
import sys, time, os
from playwright.sync_api import sync_playwright

url, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
specs = sys.argv[5:]
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    pg.goto(url, wait_until="networkidle", timeout=60000)
    time.sleep(3.5)
    for i, sp in enumerate(specs):
        if sp.startswith("hash="):
            pg.evaluate(f"location.hash = {sp[5:]!r}")
            time.sleep(2.2)
        elif sp.startswith("y="):
            pg.evaluate(f"window.scrollTo(0, {int(sp[2:])})")
            time.sleep(1.6)
        elif sp.startswith("#"):
            sid, f = sp[1:].split("@")
            pg.evaluate(f"""(() => {{ const el = document.getElementById('{sid}');
                const top = el.offsetTop, h = el.offsetHeight;
                window.scrollTo(0, top + Math.max(0, h - innerHeight) * {float(f)}); }})()""")
            time.sleep(float(os.environ.get("WAIT", 1.8)))
        elif sp.startswith("click="):
            pg.click(sp[6:]); time.sleep(1.8)
        pg.screenshot(path=f"{out}_{i:02d}.png")
    b.close()
print("\n".join(errs) or "no console errors")
