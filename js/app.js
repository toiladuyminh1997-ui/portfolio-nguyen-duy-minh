/* Nguyễn Duy Minh — portfolio
   lit-plaster WebGL background · 3D name ring · the eye of five crafts ·
   polyhedra medallions · tarot deck drawn by scroll · chronicle · project pages */
(() => {
'use strict';

const D = window.DATA;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const roman = n => { const m = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
const italicLast = t => { const w = t.split(' '); return w.length < 2 ? t : w.slice(0, -1).join(' ') + ' <em>' + w[w.length - 1] + '</em>'; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

const P = D.projects;
P.forEach((p, i) => { p.i = i; p.num = roman(i + 1); });
const bySlug = Object.fromEntries(P.map(p => [p.slug, p]));
const CAT = Object.fromEntries(D.cats.map(c => [c.id, c]));
const FEATURED = ['adepta-sororitas', 'wineco', 'higanbana', 'epoxy-vnpay', 'samurai', 'phu-ho', 'music-box',
  'den-keo-quan', 'landsknecht', 'free-style', 'lost-and-found', 'tro'].map(s => bySlug[s]);

let vw = innerWidth, vh = innerHeight;
const mouse = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0 };

/* ------------------------------------------------------------------ emblems */
const EMB = {
  eye: `<svg viewBox="0 0 100 100"><path d="M8 50C24 28 76 28 92 50C76 72 24 72 8 50Z"/><circle cx="50" cy="50" r="13"/><circle cx="50" cy="50" r="4"/><path d="M50 14v8M50 78v8M22 24l5 6M78 24l-5 6M22 76l5-6M78 76l-5-6"/></svg>`,
  star: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30"/><path d="M50 4L56 44L96 50L56 56L50 96L44 56L4 50L44 44Z"/><path d="M50 4V96M4 50H96" opacity=".5"/><path d="M50 26L54 46L74 50L54 54L50 74L46 54L26 50L46 46Z" transform="rotate(45 50 50)"/></svg>`,
  moon: `<svg viewBox="0 0 100 100"><path d="M62 14A38 38 0 1 0 62 86A30 30 0 1 1 62 14Z"/><path d="M78 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM84 62l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></svg>`,
  sun: (() => { let r = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); const r0 = 24, r1 = i % 2 ? 36 : 46; r += i % 2 ? `M${50 + c * r0} ${50 + s * r0}L${50 + c * r1} ${50 + s * r1}` : `M${50 + c * r0} ${50 + s * r0}Q${50 + Math.cos(a + .12) * 36} ${50 + Math.sin(a + .12) * 36} ${50 + c * r1} ${50 + s * r1}`; } return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="20"/><circle cx="50" cy="50" r="15"/><path d="${r}"/><path d="M43 47q2-2 4 0M53 47q2-2 4 0M45 56q5 3 10 0"/></svg>`; })(),
  card: `<svg viewBox="0 0 62 88"><rect x="1" y="1" width="60" height="86" rx="4"/><rect x="5" y="5" width="52" height="78" rx="2"/><path d="M16 70V38a15 15 0 0 1 30 0v32z"/><path d="M31 40l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>`,
};
$$('[data-emblem]').forEach(el => { el.innerHTML = EMB[el.dataset.emblem] || ''; });
const ORN = `<svg viewBox="0 0 100 14"><path d="M2 7H38M62 7H98"/><path d="M50 1L56 7L50 13L44 7Z"/><circle cx="50" cy="7" r="1.4"/><path d="M38 7q6-6 6 0M62 7q-6-6-6 0"/></svg>`;

/* ------------------------------------------------------------------ split text */
function split(el) {
  let i = 0;
  const walk = (node, wrapTag) => {
    const out = [];
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { out.push(' '); return; }
          const inner = wrapTag ? `<${wrapTag}>${tok}</${wrapTag}>` : tok;
          out.push(`<span class="w"><span style="--i:${i++}">${inner}</span></span>`);
        });
      } else if (n.nodeName === 'BR') out.push('<br>');
      else out.push(walk(n, n.nodeName.toLowerCase()));
    });
    return out.join('');
  };
  el.innerHTML = walk(el, null);
}
$$('[data-split]').forEach(split);

/* ------------------------------------------------------------------ ring logo */
const ring = $('#ring');
const RING_TXT = 'NGUYỄN DUY MINH ✦ '.split('');
const ringR = RING_TXT.length * 12.4 / (2 * Math.PI);
const ringCh = RING_TXT.map((c, i) => {
  const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
  s.style.transform = `rotateY(${i * 360 / RING_TXT.length}deg) translateZ(${ringR}px)`;
  ring.appendChild(s); return s;
});

/* ------------------------------------------------------------------ dome text */
$('#domeText').textContent = 'GRAPHIC DESIGNER ✦ 3D ARTIST ✦ TAROT READER ✦ HÀ NỘI ✦ '.repeat(3);
$('#domeText').setAttribute('textLength', String(2 * Math.PI * 420 - 6));
$('#domeText').setAttribute('lengthAdjust', 'spacing');

/* ------------------------------------------------------------------ crafts (eye) */
const CRAFT_TXT = {
  '3d': 'Nhân vật, đạo cụ và những thước phim hoạt hình: từ khối thô trong ZBrush tới khung hình trong Unreal.',
  branding: 'Logo, nhận diện và ấn phẩm cho rượu vang, game cờ, sashimi, DJ, cửa hàng mô hình…',
  gift: 'Hộp quà cho ngân hàng và doanh nghiệp: từ ý tưởng tới tận xưởng sản xuất 7000 hộp quà Tết.',
  art: 'Sách giáo khoa song ngữ và những bức tranh tự do theo lối cổ điển tả thực.',
  film: 'Thử sức đạo diễn và sản xuất với phim kinh dị ngắn “Trọ”.',
};
const cnt = id => P.filter(p => p.cat === id).length;
const CAT_IDX = Object.fromEntries(D.cats.map((c, i) => [c.id, i]));
// a category's works, featured ones first
const inCat = id => { const ps = P.filter(p => p.cat === id); return [...ps.filter(p => p.featured), ...ps.filter(p => !p.featured)]; };
const FD = '#cat-';   // folder route: #cat-<id>
const pos = p => p.pos || '50% 50%';
const pupil = $('#pupil'), irisSteps = $('#irisSteps'), craftNums = $('#craftNums'), craftDots = $('#craftDots');
const eyeNav = $('#eyeNav'), eyePeek = $('#eyePeek');
D.cats.forEach((c, i) => {
  pupil.appendChild(html(`<img src="img/cat/${c.id}.webp" alt="${c.name}">`));
  irisSteps.appendChild(html(`<div class="iris-step"><h3>${italicLast(c.name)}<small>${roman(i + 1)} · ${cnt(c.id)} tác phẩm</small></h3><p>${CRAFT_TXT[c.id]}</p><a class="link-u iris-open" href="${FD}${c.id}">Mở thư mục ${c.name}</a></div>`));
  craftNums.appendChild(html(`<li data-i="${i}" data-cursor="Xem"><b>${roman(i + 1)}</b><span>${c.name}</span><sup>${cnt(c.id)}</sup></li>`));
  craftDots.appendChild(html(`<li data-i="${i}" aria-label="${c.name}">${roman(i + 1)}</li>`));
  const picks = inCat(c.id).slice(0, 3);
  eyePeek.appendChild(html(`<div class="peek" data-i="${i}">
    <span class="pk-k">Tác phẩm tiêu biểu</span>
    <div class="pk-imgs">${picks.map((p, j) => `<a href="#w-${p.slug}" style="--j:${j}" title="${p.title}" data-cursor="Xem"><img src="${p.thumb}" alt="${p.title}" loading="lazy" style="object-position:${pos(p)}"></a>`).join('')}</div>
    <span class="pk-names">${picks.map(p => p.title).join(' · ')}</span>
    <a class="pk-open" href="${FD}${c.id}" data-cursor="Mở">Mở thư mục <b>${cnt(c.id)}</b> →</a>
  </div>`));
});

/* ------------------------------------------------------------------ toolkit medallions + polyhedra */
const PHI = (1 + Math.sqrt(5)) / 2;
const signs = v => { let out = [[]]; v.forEach(x => { out = out.flatMap(o => x === 0 ? [[...o, 0]] : [[...o, x], [...o, -x]]); }); return out; };
const cyc = ([x, y, z]) => [[x, y, z], [z, x, y], [y, z, x]];
const uniq = pts => { const m = new Map(); pts.forEach(p => m.set(p.map(v => v.toFixed(4)).join(','), p)); return [...m.values()]; };
const edgesOf = (pts, base = 0) => {
  let md = Infinity; const e = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) md = Math.min(md, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]));
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]) < md * 1.01) e.push([i + base, j + base]);
  return e;
};
const solid = (groups) => { const v = [], e = []; groups.forEach(g => { e.push(...edgesOf(g, v.length)); v.push(...g); }); const r = Math.max(...v.map(p => Math.hypot(...p))); return { v: v.map(p => p.map(x => x / r)), e }; };
const tetA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
const SOLIDS = [
  solid([signs([1, 1, 1])]),                                                         // cube
  solid([uniq(cyc([1, 0, 0]).flatMap(signs))]),                                        // octahedron
  solid([uniq(cyc([0, 1, PHI]).flatMap(signs))]),                                      // icosahedron
  solid([uniq([...signs([1, 1, 1]), ...cyc([0, 1 / PHI, PHI]).flatMap(signs)])]),      // dodecahedron
  solid([uniq(cyc([1, 1, 0]).flatMap(signs))]),                                        // cuboctahedron
  solid([uniq(cyc([1, 1, 1 + Math.SQRT2]).flatMap(signs))]),                           // rhombicuboctahedron
  solid([tetA, tetA.map(p => p.map(x => -x))]),                                        // stella octangula
];
// [tool, what it is used for, a work shown in the medallion]
// Only Adepta Sororitas is credited to a tool in the CV ("Render by Unreal"); the other pairings
// match the kind of work and are easy to change here.
const TOOLS = [
  ['3ds <i>Max</i>', 'dựng hình hard surface & đạo cụ', 'hard-surface'],
  ['Autodesk <i>Maya</i>', 'dựng hình & làm chuyển động', 'christmas-store-toy'],
  ['<i>ZBrush</i>', 'điêu khắc chi tiết, nếp áo & giáp trụ', 'grand-inquisitor'],
  ['<i>Substance</i>', 'vẽ texture & chất liệu', 'samurai'],
  ['<i>Marmoset</i>', 'ánh sáng, render & trình bày', 'skull'],
  ['Unreal <i>Engine</i>', 'dựng cảnh & render thời gian thực', 'adepta-sororitas'],
  ['Adobe <i>Photoshop</i>', 'hậu kỳ, minh hoạ & ấn phẩm', 'free-style'],
];
const toolTrack = $('#toolTrack');
const POLY = cls => `<svg class="poly ${cls}" viewBox="-1.25 -1.25 2.5 2.5" aria-hidden="true"><path vector-effect="non-scaling-stroke"/></svg>`;
const medals = TOOLS.map(([name, sub, slug], i) => {
  const top = name.replace(/<i>(.*?)<\/i>/g, '<tspan class="i">$1</tspan>');
  const p = bySlug[slug];
  const el = html(`<a class="medal" href="#w-${p.slug}" data-cursor="Xem">
    <div class="medal-bg"></div>
    <svg class="txt" viewBox="0 0 600 600" aria-hidden="true">
      <defs><path id="mt${i}" d="M68 300A232 232 0 0 1 532 300"/><path id="mb${i}" d="M38 300A262 262 0 0 0 562 300"/></defs>
      <circle cx="300" cy="300" r="281" class="ring-ticks"/>
      <text class="t-top"><textPath href="#mt${i}" startOffset="50%" text-anchor="middle">${top}</textPath></text>
      <text class="t-bot"><textPath href="#mb${i}" startOffset="50%" text-anchor="middle">${sub}</textPath></text>
    </svg>
    ${POLY('back')}
    <div class="m-img"><img src="${p.thumb}" alt="${p.title}" loading="lazy" style="object-position:${pos(p)}"></div>
    ${POLY('front')}
    <span class="m-cap"><b>${roman(i + 1)}</b><span>${italicLast(p.title)}</span><i>→</i></span>
  </a>`);
  toolTrack.appendChild(el);
  return { el, solid: SOLIDS[i % SOLIDS.length], back: $('.poly.back path', el), front: $('.poly.front path', el), seed: i * 1.7 };
});
function drawSolid(m, t) {
  const ax = t * .23 + m.seed, ay = t * .31 + m.seed * .6, az = .35;
  const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
  const pr = m.solid.v.map(([x, y, z]) => {
    let y1 = y * ca - z * sa, z1 = y * sa + z * ca;          // X
    let x2 = x * cb + z1 * sb, z2 = -x * sb + z1 * cb;      // Y
    let x3 = x2 * cz - y1 * sz, y3 = x2 * sz + y1 * cz;     // Z
    const f = 3.4 / (3.4 - z2);
    return [x3 * f, y3 * f, z2];
  });
  let fr = '', bk = '';
  m.solid.e.forEach(([a, b]) => {
    const A = pr[a], B = pr[b], seg = `M${A[0].toFixed(3)} ${A[1].toFixed(3)}L${B[0].toFixed(3)} ${B[1].toFixed(3)}`;
    if (A[2] + B[2] > -0.05) fr += seg; else bk += seg;
  });
  m.front.setAttribute('d', fr); m.back.setAttribute('d', bk);
}

/* ------------------------------------------------------------------ deck */
const deck = $('#deck'), deckIndex = $('#deckIndex');
// cards show the product shot (the brand logo stays on the project page)
const cardHTML = (p, cls = 'card') => `<article class="${cls}" data-slug="${p.slug}" data-cursor="Xem">
    <div class="card-face">
      <span class="card-orn t">${ORN}</span>
      <div class="card-top"><span class="card-num">Arcana ${p.num}</span><span class="card-role">${CAT[p.cat].name}</span></div>
      <div class="card-win"><img src="${p.thumb}" alt="${p.title}" loading="lazy" style="object-position:${pos(p)}"></div>
      <h3 class="card-title">${italicLast(p.title)}</h3>
      <span class="card-orn b">${ORN}</span>
    </div><div class="shade"></div>${cls === 'mini' ? '<div class="glare"></div>' : ''}
  </article>`;
const XOFF = [-.55, .5, -.25, .62, -.6, .3, -.4, .55, -.5, .2, -.62, .45];
const deckInfo = $('#deckInfo'), glowL = $$('#deckGlow i');
const cards = FEATURED.map((p, i) => {
  const el = html(cardHTML(p));
  deck.appendChild(el);
  deckIndex.appendChild(html(`<li data-i="${i}"><span>${p.title}</span>${p.num}</li>`));
  deckInfo.appendChild(html(`<div class="di" data-i="${i}">
    <div class="di-k"><span class="kicker">Arcana ${p.num}</span><a class="kicker" href="${FD}${p.cat}">${CAT[p.cat].full}</a></div>
    <h3 class="display di-t">${italicLast(p.title)}</h3>
    <p class="di-d">${p.desc || ''}</p>
    <dl class="di-m"><div><dt>Vai trò</dt><dd>${p.role}</dd></div><div><dt>${p.note ? 'Cộng tác' : 'Thể loại'}</dt><dd>${p.note || p.tag}</dd></div></dl>
    <div class="di-b"><a class="btn sm" href="#w-${p.slug}" data-cursor="Xem">Xem tác phẩm</a><a class="link-u" href="${FD}${p.cat}" data-cursor="Mở">Thư mục ${CAT[p.cat].name}</a></div>
  </div>`));
  return { el, shade: $('.shade', el), p, x: XOFF[i % XOFF.length], rz: ((i * 37) % 11 - 5) * .9 };
});
deckIndex.appendChild(html(`<li class="all"><a href="#all-works">Tất cả ${P.length} tác phẩm →</a></li>`));
$('#allCount').textContent = P.length;
let glowI = 0;
function setDeck(i) {
  $$('li[data-i]', deckIndex).forEach((li, j) => li.classList.toggle('on', j === i));
  $$('.di', deckInfo).forEach((d, j) => d.classList.toggle('on', j === i));
  glowI = 1 - glowI;
  glowL[glowI].style.backgroundImage = `url("${FEATURED[i].thumb}")`;
  glowL[glowI].classList.add('on'); glowL[1 - glowI].classList.remove('on');
}

/* ------------------------------------------------------------------ folders (one per category) */
const folderRow = $('#folderRow');
D.cats.forEach((c, i) => {
  const ps = inCat(c.id), papers = ps.slice(0, 3), n = papers.length;
  folderRow.appendChild(html(`<a class="folder" href="${FD}${c.id}" data-cursor="Mở" data-reveal style="--d:${(i * .08).toFixed(2)}s">
    <div class="f-back"><span class="f-tab"><b>${roman(i + 1)}</b>${c.name}</span></div>
    <div class="f-papers">${papers.map((p, j) => `<figure style="--o:${j - (n - 1) / 2};z-index:${j === 1 ? 3 : 1}"><img src="${p.thumb}" alt="" loading="lazy" style="object-position:${pos(p)}"></figure>`).join('')}</div>
    <div class="f-front">
      <span class="f-count">${ps.length} tác phẩm</span>
      <h3 class="display f-title">${italicLast(c.full)}</h3>
      <span class="f-open">Mở thư mục <i>→</i></span>
    </div>
  </a>`));
});
const footFolders = $('#footFolders');
D.cats.slice().reverse().forEach(c => footFolders.prepend(html(`<a href="${FD}${c.id}">Thư mục ${c.name}</a>`)));

/* ------------------------------------------------------------------ marquee */
const MQ = ['Wineco', 'Việt <em>Úc</em>', 'Tanoshii <em>Figure</em>', 'Chipi', 'Sinso <em>St</em>', 'Arena <em>Multimedia</em>'];
const marquee = $('#marquee');
const mqSeg = MQ.map(t => `<span>${t}<i>✦</i></span>`).join('');
marquee.innerHTML = mqSeg + mqSeg + mqSeg;

/* ------------------------------------------------------------------ chronicle */
const CHRON = [
  ['2019', '<em>Sinso</em> St', 'Bước đầu vào nghề', 'Thiết kế ấn phẩm Marketing.'],
  ['2020', '<em>Arena</em> Multimedia', 'Học vấn · 2020 – 2023', 'Theo học 2D Graphic Design, Movie và 3D Modeling.'],
  ['2020', 'Nội Y <em>Chipi</em>', 'Công ty Cổ phần Nội Y Chipi · 2020 – 2021', 'Thiết kế ấn phẩm Marketing.'],
  ['2021', 'Việt <em>Úc</em>', 'Công ty Cổ phần Du học và Giáo dục Việt Úc · 2021 – 2022', 'Thiết kế bộ sách giáo khoa Tiếng Anh, ấn phẩm Marketing và duyệt các sản phẩm in ấn tại xưởng.'],
  ['2022', '<em>Wineco</em> Việt Nam', 'Công ty Cổ phần Wineco Việt Nam · 2022 – 2023', 'Thiết kế quà tặng ngân hàng, bao bì sản phẩm, ấn phẩm Marketing và duyệt các sản phẩm in ấn tại xưởng.'],
  ['2023', '<em>Tanoshii</em> Figure', 'Tanoshii Figure shop · 2023', 'Thiết kế ấn phẩm Marketing và video viral review sản phẩm.'],
  ['∞', 'Lá bài <em>tiếp theo</em>', 'Hiện tại', 'Graphic Design Product, hoạ sĩ phim hoạt hình và Tarot Reader. Câu chuyện tiếp theo có thể là của bạn.'],
];
const chronTable = $('#chronTable');
CHRON.forEach(([n, t, s, d]) => chronTable.appendChild(html(`<div class="chron-row" data-reveal>
  <div class="chron-num${n === '∞' ? ' inf' : ''}">${n}</div>
  <div class="chron-body"><h3>${t}<small>${s}</small></h3><p>${d}</p></div></div>`)));
const scr = $('#scramble');
const SCR = ['19', '20', '21', '22', '23', '97', '4', '12', '∞', '7', '1', '3'];
for (let i = 0; i < 6; i++) scr.appendChild(html(`<b>${SCR[i]}</b>`));
setInterval(() => { if (!inView.chronicle) return; const b = scr.children[Math.floor(Math.random() * 6)]; b.textContent = SCR[Math.floor(Math.random() * SCR.length)]; b.style.transform = `translateY(${(Math.random() * 2 - 1) * 6}px) rotate(${(Math.random() * 2 - 1) * 8}deg)`; }, 420);

const LB_SETS = {};
function galleryRow(id, list, caps) {
  const box = $('#' + id); LB_SETS[id] = list;
  list.forEach((src, i) => {
    const f = html(`<figure style="--ar:1" data-cursor="Phóng to"><img src="${src}" alt="${caps[i] || ''}" loading="lazy"></figure>`);
    const im = $('img', f);
    const setAr = () => f.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(3));
    im.complete && im.naturalWidth ? setAr() : im.addEventListener('load', setAr);
    f.addEventListener('click', () => openLB(list, i));
    box.appendChild(f);
  });
}
galleryRow('awards', D.extras.awards, ['Arena Honoring', 'Arena Honoring', 'Arena Honoring']);
galleryRow('hobbies', D.extras.hobbies, ['Tarot reading', 'Bộ bài Tarot', 'Tarot reading', 'Bắn cung', 'Guitar']);

/* tarot card back (contact) */
$('#tarotBack').innerHTML = (() => {
  let rays = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; rays += `M${62 + Math.cos(a) * 20} ${100 + Math.sin(a) * 20}L${62 + Math.cos(a) * (i % 2 ? 28 : 36)} ${100 + Math.sin(a) * (i % 2 ? 28 : 36)}`; }
  return `<svg viewBox="0 0 124 200"><defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2b2b"/><stop offset="1" stop-color="#171717"/></linearGradient></defs>
  <rect x="1" y="1" width="122" height="198" rx="7" fill="url(#tb)" stroke="rgba(220,216,208,.35)"/>
  <g fill="none" stroke="rgba(220,216,208,.5)" stroke-width=".7"><rect x="7" y="7" width="110" height="186" rx="4"/><rect x="11" y="11" width="102" height="178" rx="3" opacity=".5"/>
  <circle cx="62" cy="100" r="16"/><circle cx="62" cy="100" r="40" opacity=".6"/><circle cx="62" cy="100" r="46" stroke-dasharray="1 3"/><path d="${rays}"/>
  <path d="M62 30l3 10 10 3-10 3-3 10-3-10-10-3 10-3zM62 144l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/><path d="M57 96q2-2 4 0M63 96q2-2 4 0M58 105q4 3 8 0"/></g></svg>`;
})();

/* mountains (footer): two ridge lines from layered sine noise */
(() => {
  const ridge = (seed, base, amp, n = 160) => {
    let d = 'M0 200L0 ' + base;
    for (let i = 0; i <= n; i++) {
      const x = i / n * 1200;
      let y = 0, f = 1, a = 1;
      for (let o = 0; o < 5; o++) { y += Math.sin(x * .004 * f + seed * (o + 1) * 1.7) * a + Math.sin(x * .0071 * f - seed * 2.3 * (o + 1)) * a * .6; f *= 2.13; a *= .48; }
      d += `L${x.toFixed(1)} ${(base - y * amp).toFixed(1)}`;
    }
    return d + 'L1200 200Z';
  };
  $('.mountains').innerHTML = `<svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="${ridge(1.3, 95, 34)}" fill="rgba(14,14,14,.55)"/><path d="${ridge(4.1, 140, 26)}" fill="#0e0e0e"/></svg>`;
})();

/* ------------------------------------------------------------------ menu */
const MENU = [
  ['Trang <em>chủ</em>', 'top', 'img/cover.webp'], ['Giới <em>thiệu</em>', 'about', 'img/about/minh.webp'],
  ['Lĩnh <em>vực</em>', 'crafts', 'img/cat/contents.webp'], ['Tác <em>phẩm</em>', 'works', 'img/w/adepta-sororitas/thumb.webp'],
  ['Thư <em>mục</em>', 'folders', 'img/w/epoxy-vnpay/thumb.webp'],
  ['Biên <em>niên</em>', 'chronicle', 'img/about/hobbies-2.webp'], ['Liên <em>hệ</em>', 'contact', 'img/cat/film.webp'],
  ['Toàn bộ <em>bộ bài</em>', '#all-works', 'img/w/higanbana/thumb.webp'],
];
const menu = $('#menu'), menuImg = $('#menuImg');
MENU.forEach(([t, go, img], i) => {
  const a = html(`<a href="${go.startsWith('#') ? go : '#' + go}" ${go.startsWith('#') ? '' : `data-go="${go}"`}><b>${roman(i + 1)}</b><span>${t}</span></a>`);
  a.addEventListener('mouseenter', () => { menuImg.src = img; });
  $('#menuList').appendChild(a);
});
menuImg.src = MENU[0][2];

/* ------------------------------------------------------------------ archive */
const archGrid = $('#archGrid'), chips = $('#chips');
$('#archCount').textContent = P.length;
P.forEach(p => archGrid.appendChild(html(cardHTML(p, 'mini'))));
[['all', 'Tất cả', P.length], ...D.cats.map(c => [c.id, c.name, cnt(c.id)])].forEach(([id, name, n], i) => {
  const b = html(`<button class="chip${i ? '' : ' on'}" data-f="${id}">${name}<sup>${n}</sup></button>`);
  b.addEventListener('click', () => {
    $$('.chip', chips).forEach(c => c.classList.toggle('on', c === b));
    $$('.mini', archGrid).forEach(m => m.classList.toggle('hide', id !== 'all' && bySlug[m.dataset.slug].cat !== id));
  });
  chips.appendChild(b);
});
function tilt(m) {
  m.addEventListener('pointermove', e => {
    const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    m.style.transform = `rotateY(${(x - .5) * 16}deg) rotateX(${(.5 - y) * 14}deg) translateZ(10px)`;
    m.style.setProperty('--gx', x * 100 + '%'); m.style.setProperty('--gy', y * 100 + '%');
  });
  m.addEventListener('pointerleave', () => { m.style.transform = ''; });
}
$$('.mini', archGrid).forEach(tilt);

/* ------------------------------------------------------------------ folder page */
const folderIn = $('#folderIn');
function renderFolder(c) {
  const i = CAT_IDX[c.id], ps = inCat(c.id), next = D.cats[(i + 1) % D.cats.length];
  folderIn.innerHTML = `
    <nav class="fd-tabs p-in">${D.cats.map((k, j) => `<a href="${FD}${k.id}"${k.id === c.id ? ' class="on"' : ''}><b>${roman(j + 1)}</b>${k.name}<sup>${cnt(k.id)}</sup></a>`).join('')}<a class="all" href="#all-works">Tất cả<sup>${P.length}</sup></a></nav>
    <header class="fd-head">
      <div>
        <div class="p-kick p-in"><span class="kicker">Thư mục ${roman(i + 1)}</span><span class="kicker">${ps.length} tác phẩm</span></div>
        <h1 class="display fd-title" data-split>${italicLast(c.full)}</h1>
        <p class="fd-desc p-in">${CRAFT_TXT[c.id]}</p>
      </div>
      <figure class="fd-cover p-in"><img src="img/cat/${c.id}.webp" alt="${c.full}"></figure>
    </header>
    <div class="arch-grid fd-grid">${ps.map(p => cardHTML(p, 'mini')).join('')}</div>
    <a class="p-next" href="${FD}${next.id}" data-cursor="Mở">
      <span class="kicker">Thư mục tiếp theo · ${roman(CAT_IDX[next.id] + 1)}</span>
      <div class="p-next-img"><img src="img/cat/${next.id}.webp" alt="" loading="lazy"></div>
      <span class="display">${italicLast(next.full)}</span>
    </a>`;
  split($('.fd-title', folderIn));
  $$('.mini', folderIn).forEach(tilt);
  $('#folder').scrollTop = 0;
  requestAnimationFrame(() => {
    $('.fd-title', folderIn).classList.add('in');
    $$('.p-in', folderIn).forEach(el => fObs.observe(el));
  });
  document.title = `${c.full} — Nguyễn Duy Minh`;
}
const fObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); fObs.unobserve(e.target); } }), { root: $('#folder'), threshold: .05 });

/* ------------------------------------------------------------------ project page */
const projectIn = $('#projectIn');
function renderProject(p) {
  const c = CAT[p.cat], next = P[(p.i + 1) % P.length];
  const gal = p.images.filter(im => im.src !== p.cover);
  const all = [p.cover, ...gal.map(g => g.src)];
  const fourth = p.note ? ['Cộng tác', p.note] : p.year ? ['Năm', p.year] : ['Portfolio', '2019 – 2023'];
  projectIn.innerHTML = `
    <a class="p-back" href="${FD}${p.cat}">← Thư mục ${c.name}</a>
    <header class="p-head">
      <div>
        <div class="p-kick p-in"><span class="kicker">Arcana ${p.num}</span><span class="kicker">${c.name}</span></div>
        <h1 class="display p-title" data-split>${italicLast(p.title)}</h1>
      </div>
      <p class="p-desc p-in">${p.desc || ''}</p>
    </header>
    <dl class="p-meta p-in">
      <div><dt>Lĩnh vực</dt><dd>${c.full}</dd></div>
      <div><dt>Vai trò</dt><dd>${p.role}</dd></div>
      <div><dt>Thể loại</dt><dd>${p.tag}</dd></div>
      <div><dt>${fourth[0]}</dt><dd>${fourth[1]}</dd></div>
    </dl>
    <figure class="p-cover p-in" data-i="0" data-cursor="Phóng to"><img src="${p.cover}" alt="${p.title}"></figure>
    ${p.logo ? `<div class="p-logo p-in"><figure><img src="${p.logo}" alt="Logo ${p.title}"></figure><p>${p.title}: logo &amp; bảng màu nhận diện.</p></div>` : ''}
    <div class="p-gallery">${gal.map((g, i) => `<figure class="p-in" data-i="${i + 1}" data-cursor="Phóng to"><img src="${g.src}" width="${g.w}" height="${g.h}" alt="${p.title} ${i + 2}" loading="lazy"></figure>`).join('')}</div>
    <a class="p-next" href="#w-${next.slug}" data-cursor="Rút">
      <span class="kicker">Lá bài tiếp theo · Arcana ${next.num}</span>
      <div class="p-next-img"><img src="${next.thumb}" alt="" loading="lazy" style="object-position:${next.pos || '50% 50%'}"></div>
      <span class="display">${italicLast(next.title)}</span>
    </a>`;
  split($('.p-title', projectIn));
  $$('[data-i]', projectIn).forEach(f => f.addEventListener('click', () => openLB(all, +f.dataset.i)));
  const panel = $('#project');
  panel.scrollTop = 0;
  requestAnimationFrame(() => {
    $('.p-title', projectIn).classList.add('in');
    $$('.p-in', projectIn).forEach(el => pObs.observe(el));
  });
  document.title = `${p.title} — Nguyễn Duy Minh`;
}
const pObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); pObs.unobserve(e.target); } }), { root: $('#project'), threshold: .08 });

/* ------------------------------------------------------------------ lightbox */
const lb = $('#lightbox'), lbImg = $('#lbImg'); let lbList = [], lbI = 0;
function openLB(list, i) { lbList = list; lbI = i; showLB(); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.querySelector('.cursor').classList.remove('big'); }
function showLB() { lbImg.src = lbList[lbI]; $('#lbCount').textContent = `${lbI + 1} / ${lbList.length}`; }
function closeLB() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
$('#lbPrev').onclick = e => { e.stopPropagation(); lbI = (lbI - 1 + lbList.length) % lbList.length; showLB(); };
$('#lbNext').onclick = e => { e.stopPropagation(); lbI = (lbI + 1) % lbList.length; showLB(); };
$('#lbClose').onclick = closeLB; lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });

/* ------------------------------------------------------------------ router + navigation */
const menuBtn = $('#menuBtn'), btnT = $('.ui-btn-t', menuBtn);
const archive = $('#archive'), project = $('#project'), folderP = $('#folder');
const PANELS = [archive, project, folderP];
let menuOpen = false;
function setPanel(el, on) { el.classList.toggle('open', on); el.setAttribute('aria-hidden', on ? 'false' : 'true'); }
function showPanel(el) { PANELS.forEach(p => setPanel(p, p === el)); }
function toggleMenu(on) { menuOpen = on; setPanel(menu, on); updateLock(); updateBtn(); }
function panelOpen() { return PANELS.some(p => p.classList.contains('open')); }
function updateLock() { document.body.classList.toggle('lock', menuOpen || panelOpen()); }
function updateBtn() { btnT.textContent = menuOpen ? 'Đóng' : panelOpen() ? '← Quay lại' : 'Menu'; menuBtn.querySelector('.arr').style.display = menuOpen || panelOpen() ? 'none' : ''; }
// routes are plain #names (claude.ai artifacts only pass those): #all-works, #cat-<id>, #w-<slug>
const ARCH = '#all-works', WP = '#w-';
const isList = h => h === ARCH || h.startsWith(FD);
function clearHash() {
  try { history.pushState(null, '', location.pathname + location.search); } catch (e) { location.hash = '#home'; return; }
  lastHash = ''; backTo = ''; folderBack = '';
  route();
}
function route() {
  const h = location.hash;
  if (h.startsWith(WP) && bySlug[h.slice(WP.length)]) { renderProject(bySlug[h.slice(WP.length)]); showPanel(project); }
  else if (h.startsWith(FD) && CAT[h.slice(FD.length)]) { renderFolder(CAT[h.slice(FD.length)]); showPanel(folderP); }
  else if (h === ARCH) { showPanel(archive); document.title = 'Toàn bộ tác phẩm — Nguyễn Duy Minh'; }
  else { showPanel(null); document.title = 'Nguyễn Duy Minh — Graphic Design & 3D Portfolio'; }
  if (menuOpen) toggleMenu(false);
  closeLB(); updateLock(); updateBtn();
}
// where "← Quay lại" goes: a project returns to the list it was opened from, a folder to the archive
let lastHash = location.hash, backTo = '', folderBack = '';
addEventListener('hashchange', () => {
  const h = location.hash;
  if (h.startsWith(WP)) backTo = isList(lastHash) ? lastHash : lastHash.startsWith(WP) ? backTo : '';
  if (h.startsWith(FD)) folderBack = lastHash === ARCH ? ARCH : lastHash.startsWith(FD) ? folderBack : '';
  lastHash = h;
  route();
});
menuBtn.addEventListener('click', () => {
  if (menuOpen) return toggleMenu(false);
  if (project.classList.contains('open')) { if (backTo) location.hash = backTo; else clearHash(); return; }
  if (folderP.classList.contains('open')) { if (folderBack) location.hash = folderBack; else clearHash(); return; }
  if (archive.classList.contains('open')) { clearHash(); return; }
  toggleMenu(true);
});

function sectionTarget(id) {
  if (id === 'top') return 0;
  const el = document.getElementById(id); if (!el) return 0;
  return el.getBoundingClientRect().top + scrollY + (id === 'works' ? vh * .02 : 0);
}
function go(id) {
  const doScroll = () => window.scrollTo({ top: sectionTarget(id), behavior: reduce ? 'auto' : 'smooth' });
  if (menuOpen) toggleMenu(false);
  if (panelOpen()) { clearHash(); setTimeout(doScroll, 50); } else doScroll();
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); go(a.dataset.go); return; }
  const c = e.target.closest('.card, .mini');
  if (c) { location.hash = WP + c.dataset.slug; }
});
addEventListener('keydown', e => {
  if (lb.classList.contains('open')) {
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') $('#lbPrev').click();
    if (e.key === 'ArrowRight') $('#lbNext').click();
    return;
  }
  if (e.key === 'Escape') { if (menuOpen) toggleMenu(false); else if (panelOpen()) menuBtn.click(); }
});

/* ------------------------------------------------------------------ cursor */
const cursor = $('.cursor'), cDot = $('.cursor-dot'), cRing = $('.cursor-ring'), cT = $('.cursor-t');
if (fine) document.documentElement.classList.add('has-cursor');
addEventListener('pointermove', e => {
  document.documentElement.classList.add('moved');
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = e.clientX / vw * 2 - 1; mouse.ny = e.clientY / vh * 2 - 1;
  const t = e.target.closest && e.target.closest('[data-cursor]');
  cursor.classList.toggle('big', !!t); if (t) cT.textContent = t.dataset.cursor;
}, { passive: true });

/* ------------------------------------------------------------------ WebGL lit plaster */
const GL = (() => {
  const cv = $('#gl');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) { document.body.classList.add('no-gl'); return null; }
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform sampler2D tex;uniform vec2 res;uniform float dpr,scroll,time,light,spot;uniform vec2 mouse;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 f=gl_FragCoord.xy/dpr;
  vec2 uv=vec2(f.x,f.y+scroll*.32)/880.;
  float h=texture2D(tex,uv).r;
  float e=1.2/1024.;
  float hx=texture2D(tex,uv+vec2(e,0.)).r-texture2D(tex,uv-vec2(e,0.)).r;
  float hy=texture2D(tex,uv+vec2(0.,e)).r-texture2D(tex,uv-vec2(0.,e)).r;
  vec3 n=normalize(vec3(-hx*4.,-hy*4.,1.));
  vec2 q=vec2((f.x-res.x*.5)/res.y,f.y/res.y);
  vec3 L=normalize(vec3(mouse.x*.18,1.3+mouse.y*.05,.85)-vec3(q,0.));
  float diff=clamp(dot(n,L),0.,1.);
  vec2 d=vec2((q.x-mouse.x*.1)/(.78*spot),(q.y-1.04)/(1.08*(.6+.4*spot)));
  float s=exp(-dot(d,d)*1.9);
  float alb=mix(.5,1.,smoothstep(.15,.75,h));
  vec3 base=vec3(.112,.110,.106)*alb;
  vec3 col=base*(.62+light*5.4*s*diff);
  col+=vec3(.02,.019,.017)*light*s;
  vec2 u=f/res-.5;
  col*=1.-.45*dot(u,u)*1.6;
  col+=(hash(gl_FragCoord.xy+fract(time)*97.)-.5)*.016;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { document.body.classList.add('no-gl'); return null; }
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['tex', 'res', 'dpr', 'scroll', 'time', 'light', 'spot', 'mouse'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  img.src = window.PLASTER || 'img/plaster.webp';
  let dpr = 1;
  const resize = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); gl.viewport(0, 0, cv.width, cv.height); };
  resize();
  return {
    resize,
    draw(o) {
      gl.uniform1i(U.tex, 0); gl.uniform2f(U.res, vw, vh); gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.scroll, o.scroll); gl.uniform1f(U.time, o.time); gl.uniform1f(U.light, o.light); gl.uniform1f(U.spot, o.spot);
      gl.uniform2f(U.mouse, o.mx, o.my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
})();

/* ------------------------------------------------------------------ layout + scroll scenes */
const S = {};
['top', 'about', 'crafts', 'toolkit', 'works', 'folders', 'journey', 'chronicle', 'contact'].forEach(id => S[id] = document.getElementById(id));
const footer = $('.footer');
const lightEls = [...Object.values(S), footer];
const inView = {};
let L = {}, CH = 500;
function layout() {
  vw = innerWidth; vh = innerHeight;
  S.works.style.height = (FEATURED.length * 58 + 150) + 'vh';
  CH = Math.min(vh * .72, vw * 1.05, 720);
  document.documentElement.style.setProperty('--ch', CH + 'px');
  // toolkit: start off-screen right, end with the last medal centred
  const mw = medals[0].el.offsetWidth;
  toolTrack.style.paddingLeft = vw + 'px';
  toolTrack.style.paddingRight = Math.max(0, (vw - mw) / 2) + 'px';
  L = {};
  for (const [k, el] of Object.entries(S)) L[k] = { top: el.offsetTop, h: el.offsetHeight };
  L.trackW = toolTrack.scrollWidth;
  L.mw = mw; L.mgap = parseFloat(getComputedStyle(toolTrack).columnGap) || 0;
  L.lights = lightEls.map(el => ({ top: el.offsetTop, h: el.offsetHeight, v: +el.dataset.light }));
  L.mq = marquee.scrollWidth / 3;
  GL && GL.resize();
}
const prog = (k, y) => clamp((y - L[k].top) / Math.max(1, L[k].h - vh));
const vis = (k, y) => y + vh > L[k].top && y < L[k].top + L[k].h;

let sy = scrollY, ssy = scrollY, light = 0, lightT = 0, spot = 1, ringRY = 0, lastT = performance.now(), vel = 0;
let started = false, lightBoot = 0;
const eyePath = $('#eyePath'), iris = $('#iris'), irisRing = $('.iris-ring', iris);
const orb = $('.orb'), vitru = $('.vitruvian'), domeRot = $('.dome-rot');
const worksTitle = $('.works-title-wrap'), deckHint = $('.deck-hint'), deckGlow = $('#deckGlow');
const toolHead = $('.toolkit-head');
let craftStep = -1, deckOn = -1;

function frame(now) {
  const dt = Math.min(64, now - lastT) / 1000; lastT = now;
  sy = scrollY;
  const prevS = ssy;
  ssy += (sy - ssy) * (reduce ? 1 : Math.min(1, dt * 9));
  if (Math.abs(sy - ssy) < .1) ssy = sy;
  vel = lerp(vel, (ssy - prevS) / Math.max(dt, .001), .1);
  mouse.sx = lerp(mouse.sx, mouse.nx, .05); mouse.sy = lerp(mouse.sy, mouse.ny, .05);
  const y = ssy, t = now / 1000;

  /* ring logo */
  ringRY += dt * (22 + Math.min(260, Math.abs(vel) * .25));
  ring.style.setProperty('--ry', (-ringRY % 360) + 'deg');
  for (let i = 0; i < ringCh.length; i++) {
    const a = (i * 360 / ringCh.length - ringRY) * Math.PI / 180;
    ringCh[i].style.opacity = Math.cos(a) > 0 ? 1 : .32;
  }

  /* hero */
  if (y < vh * 1.2) {
    const p = clamp(y / vh);
    orb.style.transform = `translateY(${-p * vh * .12}px) scale(${1 + p * .16})`;
    orb.style.opacity = 1 - smooth(.15, .85, p);
    vitru.style.transform = `translate(-50%,-50%) rotate(${p * 14}deg) scale(${1 + p * .2})`;
  }
  /* about dome */
  if (vis('about', y)) domeRot.style.transform = `rotate(${(y - L.about.top) * .018 + t * .6}deg)`;

  /* crafts eye */
  inView.crafts = vis('crafts', y);
  if (inView.crafts) {
    const p = prog('crafts', y);
    const o = easeOut(smooth(0, .12, p)) * (1 - smooth(.95, 1, p) * .6);
    const y1 = .5 - .66 * o, y2 = .5 + .66 * o;
    eyePath.setAttribute('d', `M0,0.5 C0.24,${y1.toFixed(4)} 0.76,${y1.toFixed(4)} 1,0.5 C0.76,${y2.toFixed(4)} 0.24,${y2.toFixed(4)} 0,0.5Z`);
    iris.style.transform = `scale(${.55 + .45 * smooth(0, .14, p)}) translateY(${mouse.sy * -6}px) translateX(${mouse.sx * 10}px)`;
    iris.style.opacity = smooth(.02, .12, p);
    irisRing.style.transform = `rotate(${p * 120}deg)`;
    // side panels live on the sand: show them only while the eye is open
    const sideO = smooth(.55, 1, o);
    eyeNav.style.opacity = eyePeek.style.opacity = sideO;
    eyeNav.style.pointerEvents = eyePeek.style.pointerEvents = sideO > .5 ? '' : 'none';
    const st = Math.min(4, Math.max(0, Math.floor((p - .1) / .86 * 5)));
    if (st !== craftStep) {
      craftStep = st;
      [$$('img', pupil), $$('.iris-step', irisSteps), $$('li', craftNums), $$('li', craftDots), $$('.peek', eyePeek)]
        .forEach(list => list.forEach((el, i) => el.classList.toggle('on', i === st)));
    }
  }

  /* toolkit */
  inView.toolkit = vis('toolkit', y);
  if (inView.toolkit) {
    const p = prog('toolkit', y);
    const x = -p * (L.trackW - vw);
    toolTrack.style.transform = `translate3d(${x}px,-50%,0)`;
    toolHead.style.opacity = 1 - smooth(.04, .16, p);
    toolHead.style.transform = `translateY(${-smooth(.0, .2, p) * 40}px)`;
    medals.forEach((m, i) => {
      const cx = x + vw + i * (L.mw + L.mgap) + L.mw / 2;
      if (cx + L.mw / 2 < -50 || cx - L.mw / 2 > vw + 50) return;
      const dx = (cx - vw / 2) / vw;
      m.el.style.transform = `scale(${1 - Math.min(Math.abs(dx), 1) * .22}) rotate(${dx * -10}deg)`;
      drawSolid(m, t);
    });
  }

  /* works deck */
  inView.works = vis('works', y);
  if (inView.works) {
    const p = prog('works', y), N = cards.length;
    const c = p * (N + .9) - .35;
    const chh = CH, cw = CH * .62;
    const tO = 1 - smooth(-.25, .45, c);
    worksTitle.style.opacity = tO;
    worksTitle.style.visibility = tO < .02 ? 'hidden' : '';
    worksTitle.style.transform = `scale(${1 - .06 * smooth(-.2, 1, c)})`;
    deckHint.style.opacity = 1 - smooth(.2, .8, c);
    deckInfo.style.opacity = smooth(.3, .85, c);
    deckGlow.style.opacity = smooth(.1, .8, c);
    cards.forEach((cd, i) => {
      const a = c - i;
      if (a < -.02) { cd.el.classList.remove('vis'); return; }
      const tA = clamp(a), e = easeOut(tA), k = Math.max(0, a - 1);
      if (k > 4.6) { cd.el.classList.remove('vis'); return; }
      cd.el.classList.add('vis');
      const x = cd.x * cw * .55 - k * cw * .07 * Math.sign(cd.x || 1);
      const yy = (1 - e) * vh * 1.05 - k * chh * .075;
      const z = -k * 150;
      const rx = (1 - e) * 42, rz = cd.rz * (1 + (1 - e) * 2.5) - k * .6 * Math.sign(cd.rz || 1);
      cd.el.style.transform = `translate3d(${x}px,${yy}px,${z}px) rotateX(${rx}deg) rotateZ(${rz}deg)`;
      cd.shade.style.opacity = Math.min(.78, k * .2);
      cd.el.style.opacity = 1 - smooth(3.6, 4.6, k);
      cd.el.style.pointerEvents = k < 1.2 ? 'auto' : 'none';
    });
    // a card counts as drawn once it is ~35% of the way in
    const on = clamp(Math.floor(c + .65) - 1, 0, N - 1);
    if (on !== deckOn) { deckOn = on; setDeck(on); }
  }

  /* journey marquee */
  inView.journey = vis('journey', y);
  if (inView.journey && L.mq) {
    const off = ((y - L.journey.top) * .55 + t * 30) % L.mq;
    marquee.style.transform = `translate3d(${-off}px,0,0)`;
  }
  inView.chronicle = vis('chronicle', y);

  /* sand-coloured UI over the chronicle */
  const cr = { top: L.chronicle.top - y - 88, bottom: L.chronicle.top + L.chronicle.h - y + 88 };
  document.body.classList.toggle('sand-top', cr.top < 48 && cr.bottom > 48);
  document.body.classList.toggle('sand-bot', cr.top < vh - 48 && cr.bottom > vh - 48);
  if (fine) cursor.classList.toggle('sand', mouse.y > cr.top && mouse.y < cr.bottom && !panelOpen() && !menuOpen);

  /* light per section */
  const mid = y + vh * .5;
  for (const s of L.lights) { if (mid >= s.top && mid < s.top + s.h) { lightT = s.v; break; } }
  light = lerp(light, lightT, .04);
  spot = lerp(spot, inView.works ? .82 : 1, .04);
  if (started) lightBoot = Math.min(1, lightBoot + dt * .55);

  /* cursor */
  if (fine) {
    cDot.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
    cursor._x = lerp(cursor._x || 0, mouse.x, .18); cursor._y = lerp(cursor._y || 0, mouse.y, .18);
    cRing.style.transform = `translate(${cursor._x}px,${cursor._y}px)`;
  }

  GL && GL.draw({ scroll: y, time: t, light: light * easeOut(lightBoot), spot, mx: mouse.sx, my: -mouse.sy });
  requestAnimationFrame(frame);
}

/* craft / deck index clicks */
const toCraft = i => window.scrollTo({ top: L.crafts.top + (L.crafts.h - vh) * (.1 + (i + .5) / 5 * .86), behavior: reduce ? 'auto' : 'smooth' });
[craftNums, craftDots].forEach(el => el.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) toCraft(+li.dataset.i); }));
deckIndex.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (!li) return; const i = +li.dataset.i, N = cards.length; window.scrollTo({ top: L.works.top + (L.works.h - vh) * ((i + 1.05 + .35) / (N + .9)), behavior: reduce ? 'auto' : 'smooth' }); });

/* ------------------------------------------------------------------ reveal */
const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.facts > div').forEach((d, i) => d.style.setProperty('--d', i * .08 + 's'));

/* ------------------------------------------------------------------ boot */
addEventListener('resize', () => { layout(); });
function preload() {
  const list = ['img/about/minh.webp', ...FEATURED.slice(0, 4).map(p => p.thumb), ...D.cats.map(c => `img/cat/${c.id}.webp`)];
  let done = 0; const total = list.length + 1;
  const num = $('#loaderNum'); let shown = 0;
  const tick = () => { const target = Math.round(done / total * 100); if (shown < target) { shown += Math.max(1, Math.round((target - shown) * .12)); num.textContent = shown; } if (shown < 100) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const one = src => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { done++; r(); }; im.src = src; });
  const fonts = (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { done++; });
  const minT = new Promise(r => setTimeout(r, reduce ? 0 : 1400));
  const maxT = new Promise(r => setTimeout(r, 6000));
  return Promise.race([Promise.all([...list.map(one), fonts, minT]), maxT]).then(() => { done = total; return new Promise(r => setTimeout(r, reduce ? 0 : 500)); });
}
layout();
requestAnimationFrame(frame);
route();
preload().then(() => {
  layout();
  document.body.classList.remove('is-loading');
  document.body.classList.add('ready');
  $('#loader').classList.add('out');
  started = true;
  setTimeout(() => {
    $('.hero-title').classList.add('in');
    $$('[data-split], [data-reveal]').forEach(el => { if (!el.closest('.hero')) obs.observe(el); });
  }, reduce ? 0 : 350);
});
document.body.classList.add('is-loading');
addEventListener('load', layout);
})();
