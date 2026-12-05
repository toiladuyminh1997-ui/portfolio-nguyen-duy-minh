/* Bảo tàng Duy Minh — phòng trưng bày WebGL (three.js r158, UMD) + các trang dự án.
   Dữ liệu: js/data.js (sinh từ _tools/build_assets.py). */
{
'use strict';
const D = window.MUSEUM;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMQ = matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)');
const COARSE = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const e2 = t => 1 - (1 - t) ** 2, e3 = t => 1 - (1 - t) ** 3, e4 = t => 1 - (1 - t) ** 4;
const eio = t => t < .5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
const DISP = '"Cormorant Garamond", Georgia, serif', TEXT = '"EB Garamond", Georgia, serif';
const ARTIST = D.about.name;

/* ---------- phong cách từng phòng ---------- */
const STY = {
  sanh:     { wall: '#e6dcc8', pat: 'ashlar',  dado: '#d8cbb1', dadoLine: '#a99671', stucco: '#efe7d8', pil: '#eee6d6', gild: false, vault: 'coffer', vaultTone: '#ece3d1', floor: 'marble', frame: 'neo',
              pool: .1, page: { '--pbg': '#e9e0cd', '--pink': '#2b2119', '--pmute': '#6b5a45', '--pacc': '#8f6a28' } },
  branding: { wall: '#7d1f26', pat: 'damask',  dado: '#3d2318', dadoLine: '#b08a45', stucco: '#e7dcc4', pil: '#4b2c24', gild: true, vault: 'coffer', vaultTone: '#e2d3b5', rug: ['#55151a', '#c79d4e', '#2e0d10'], frame: 'baroque',
              pool: .26, page: { '--pbg': '#5d171c', '--pink': '#f7ecdc', '--pmute': '#e3c9b2', '--pacc': '#e6c070' } },
  'in-an':  { wall: '#6b8796', pat: 'stripe',  dado: '#ebe5d9', dadoLine: '#bdb39f', stucco: '#f3eee4', pil: '#f0ebe0', gild: false, vault: 'coffer', vaultTone: '#efe9dd', rug: ['#2c4553', '#e7dcc6', '#1d303b'], frame: 'neo',
              pool: .18, page: { '--pbg': '#4e6876', '--pink': '#f7f2e8', '--pmute': '#d6e0e3', '--pacc': '#f1d9a1' } },
  social:   { wall: '#9cbba4', pat: 'boiserie', dado: '#f1ebdc', dadoLine: '#cfae62', stucco: '#f5efe2', pil: '#f3ecdd', gild: true, vault: 'sky', vaultTone: '#f4ecdc', rug: ['#eadbc4', '#b78f8a', '#8fae98'], frame: 'rococo',
              pool: .1, page: { '--pbg': '#a7c3ad', '--pink': '#1c2a22', '--pmute': '#3c5144', '--pacc': '#6f4f14' } },
  art:      { wall: '#264339', pat: 'silk',    dado: '#2c1e15', dadoLine: '#94703c', stucco: '#d5c6a6', pil: '#35281e', gild: true, vault: 'coffer', vaultTone: '#cdbd9c', rug: ['#3d1916', '#aa853f', '#22100d'], frame: 'romantic', salon: true,
              pool: .3, page: { '--pbg': '#1e352e', '--pink': '#f2ebdc', '--pmute': '#bfcabf', '--pacc': '#d9b76b' } },
  decor:    { wall: '#d3a3a0', pat: 'trellis', dado: '#f3ebdf', dadoLine: '#d3b46c', stucco: '#f6efe3', pil: '#f4eee2', gild: true, vault: 'sky', vaultTone: '#f6eee2', rug: ['#efe1cd', '#93ad99', '#c89590'], frame: 'rococo',
              pool: .1, page: { '--pbg': '#d6aaa6', '--pink': '#2d1a19', '--pmute': '#5c3c3a', '--pacc': '#764f17' } },
  '3d':     { wall: '#1f2e4b', pat: 'damask',  dado: '#17140f', dadoLine: '#b08a45', stucco: '#ddd0b3', pil: '#28231d', gild: true, vault: 'coffer', vaultTone: '#d7c8a7', rug: ['#18223c', '#c39a4a', '#0e1426'], frame: 'black',
              pool: .28, page: { '--pbg': '#18243b', '--pink': '#f2ebda', '--pmute': '#c4cbda', '--pacc': '#e1bf74' } },
};

/* mặt cắt khung tranh: [khoảng cách từ mép tranh ra ngoài, độ nổi khỏi tường, vật liệu 0 = vàng, 1 = phụ] */
const FR = {
  baroque:  { fb: .25, sec: null, pts: [[0, .012], [0, .03], [.008, .05], [.02, .058], [.03, .05], [.04, .052], [.05, .066], [.06, .06], [.072, .05], [.092, .064], [.115, .09], [.14, .106], [.162, .1], [.178, .086], [.19, .08], [.2, .09], [.212, .093], [.224, .082], [.236, .06], [.25, .032], [.25, 0]] },
  neo:      { fb: .17, sec: null, pts: [[0, .01], [0, .03], [.01, .042], [.02, .036], [.032, .042], [.06, .05], [.1, .056], [.128, .052], [.138, .06], [.15, .062], [.16, .052], [.17, .03], [.17, 0]] },
  rococo:   { fb: .19, sec: '#f2ece0', pts: [[0, .012, 0], [0, .03, 0], [.012, .046, 0], [.024, .04, 1], [.05, .03, 1], [.08, .036, 1], [.1, .05, 0], [.12, .07, 0], [.14, .08, 0], [.158, .074, 0], [.17, .06, 1], [.18, .046, 1], [.19, .02, 1], [.19, 0, 1]] },
  romantic: { fb: .21, sec: '#3a2416', pts: [[0, .012, 0], [0, .03, 0], [.012, .044, 0], [.03, .04, 0], [.038, .05, 1], [.07, .066, 1], [.11, .08, 1], [.15, .082, 1], [.18, .07, 1], [.196, .05, 1], [.21, .02, 1], [.21, 0, 1]] },
  black:    { fb: .21, sec: '#151210', pts: [[0, .012, 0], [0, .03, 0], [.012, .048, 0], [.026, .042, 1], [.06, .05, 1], [.12, .062, 1], [.15, .06, 0], [.163, .072, 0], [.176, .064, 1], [.2, .04, 1], [.21, .02, 1], [.21, 0, 1]] },
};
const P_ARCH = [[0, 0, 0], [0, .07, 0], [.025, .1, 0], [.06, .11, 0], [.15, .095, 0], [.18, .12, 1], [.205, .13, 1], [.23, .115, 0], [.29, .07, 0], [.32, .03, 0], [.32, 0, 0]];
const P_CORN = [[0, .5, 0], [.035, .5, 0], [.05, .46, 1], [.07, .44, 0], [.09, .4, 0], [.13, .36, 0], [.17, .3, 0], [.2, .22, 0], [.24, .16, 0], [.26, .14, 1], [.28, .12, 0], [.32, .1, 0], [.35, .085, 0], [.38, .06, 0], [.42, .045, 0], [.46, .02, 0], [.48, 0, 0]];

/* ---------- dữ liệu & bố cục ---------- */
const ROOMS = D.rooms.map((r, i) => ({ ...r, i, st: STY[r.id], projects: D.projects.filter(p => p.room === r.id) }));
const RBY = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const PROJ = Object.fromEntries(D.projects.map(p => [p.id, p]));
const imgL = f => `img/l/${f}.webp`, imgW = f => `img/w/${f}.jpg`;
const coverOf = p => p.hang[0];
const roomLabel = r => r.no ? `Phòng ${r.no} · ${r.name}` : r.name;
const aspOf = (p, f) => { const m = p.imgs.find(x => x[0] === f); return m ? m[1] / m[2] : 1; };

const W = 9, R = W / 2, H = 6, B = 4.8, M = 1.3, T = .7, DW = 3.6, DH = 3.9, HT = H + R, EYE = 1.68;
const PIECES = [];
{
  let z = 0;
  for (const r of ROOMS) {
    const list = [];
    if (r.id === 'sanh') {
      const pa = D.about.portrait[1] / D.about.portrait[2];
      list.push({ kind: 'portrait', f: D.about.portrait[0], a: pa, side: 0, x: -3.25, w: 1.42, h: 1.84, cy: 2.5 });
      list.push({ kind: 'directory', a: 900 / 1120, side: 0, x: 3.25, w: 1.62, h: 2.02, cy: 2.5 });
    } else r.projects.forEach(p => p.hang.forEach(f => list.push({ kind: 'art', p, f, a: aspOf(p, f) })));
    const sided = list.filter(pc => pc.side !== 0);
    const perSide = Math.ceil(sided.length / 2);
    const nb = Math.max(1, r.st.salon ? Math.ceil(perSide / 2) : perSide);
    r.L = nb * B + 2 * M; r.nb = nb; r.z0 = z; r.z1 = z - r.L;
    sided.forEach((pc, k) => {
      pc.side = k % 2 === 0 ? -1 : 1;
      const j = Math.floor(k / 2);
      pc.bay = r.st.salon ? Math.floor(j / 2) : j;
      pc.tier = r.st.salon ? j % 2 : 0;
      pc.z = r.z0 - M - (pc.bay + .5) * B;
    });
    list.forEach(pc => { pc.room = r; if (pc.side === 0) pc.z = r.z1; PIECES.push(pc); });
    r.pieces = list;
    z = r.z1 - T;
  }
  const last = ROOMS[ROOMS.length - 1];
  const thanks = { kind: 'thanks', a: 1200 / 760, side: 0, x: 0, w: 2.6, h: 2.6 * 760 / 1200, cy: 2.55, room: last, z: last.z1 };
  last.pieces.push(thanks); PIECES.push(thanks);
}
const Z_MAX = -1.0, Z_MIN = ROOMS[ROOMS.length - 1].z1 + 4.2, TOTAL = -ROOMS[ROOMS.length - 1].z1;
/* thứ tự xem tranh cho nút ‹ ›: đi dọc bảo tàng, cùng một khoang thì tường trái trước */
const ORDER = PIECES.slice().sort((a, b) => (b.z - a.z) || ((a.side ? a.side * R : a.x) - (b.side ? b.side * R : b.x)));
const roomAt = z => ROOMS.find(r => z <= r.z0 + .01 && z > r.z1 - T) || ROOMS[ROOMS.length - 1];

for (const pc of PIECES) {
  if (pc.kind !== 'art') continue;
  const st = pc.room.st, fr = FR[st.frame];
  let maxW = 2.5, maxH = 2.4, cy = 2.55, s = 1;
  if (st.salon) { s = .82; if (pc.tier === 0) { maxW = 2.3; maxH = 1.95; cy = 2.1; } else { maxW = 2.05; maxH = 1.55; cy = 4.3; } }
  let w = maxW, h = w / pc.a; if (h > maxH) { h = maxH; w = h * pc.a; }
  Object.assign(pc, { w, h, cy, fs: s, fb: fr.fb * s });
}
{
  const bw = {}, key = pc => pc.room.id + pc.side + ':' + pc.bay;
  for (const pc of PIECES) if (pc.kind === 'art') bw[key(pc)] = Math.max(bw[key(pc)] || 0, pc.w / 2 + pc.fb);
  for (const pc of PIECES) if (pc.kind === 'art') pc.lx = bw[key(pc)] + .38;
}
PIECES.forEach(pc => { if (pc.kind !== 'art') { pc.fs = 1; pc.fb = FR[pc.kind === 'directory' ? 'black' : pc.kind === 'thanks' ? 'baroque' : 'neo'].fb; } });

/* ---------- giao diện DOM ---------- */
const body = document.body;
const OVS = { page: $('#page'), list: $('#list'), about: $('#about') };
const lb = $('.lb'), pill = $('.pill'), help = $('#help');
let ovOpen = null, curProject = null, hashLock = false;
let world = null; // gán khi WebGL chạy được

$('.rooms').innerHTML = ROOMS.map(r => `<button type="button" data-room="${r.i}">${esc(r.short)}</button>`).join('');
$('.plan-t').innerHTML = ROOMS.map(r =>
  `<button class="pr" type="button" data-room="${r.i}" style="flex:${r.L.toFixed(2)} 1 0;--c:${r.st.wall}" aria-label="Đi tới ${esc(r.no ? 'phòng ' + r.no + ' ' + r.name : r.name)}"><i class="sw"></i><span>${esc(r.short)}</span></button>`).join('') + '<i class="pin"></i>';
if (SMQ.matches) $$('.pr span').forEach((s, i) => { s.textContent = ROOMS[i].no || 'Sảnh'; });

const cardHTML = p => `<button class="card" type="button" data-open="${esc(p.id)}"><span class="mini"><img src="${imgW(coverOf(p))}" alt="" loading="lazy" decoding="async"></span><b>${esc(p.title)}</b><i>${esc(p.kind)}</i></button>`;

function buildList() {
  const n = D.projects.length;
  OVS.list.innerHTML = `<div class="lhead"><p class="crumb">Danh mục tác phẩm · 2019 – 2023</p><h2>${D.nRooms} phòng, ${n} dự án</h2><p>${esc(ROOMS[0].text)}</p></div>` +
    ROOMS.filter(r => r.projects.length).map(r => {
      const pg = r.st.page;
      return `<section class="lroom" id="dm-${esc(r.id)}" style="--rbg:${pg['--pbg']};--rink:${pg['--pink']};--rmute:${pg['--pmute']};--racc:${pg['--pacc']}"><div class="wrap">
        <div class="lroom-h"><span class="no">${esc(r.no)}</span><div><span class="style">${esc(r.style)}</span><h3>${esc(r.name)}</h3></div>
        <button class="walk" type="button" data-room="${r.i}">Dạo phòng này →</button><p>${esc(r.text)}</p></div>
        <div class="lgrid">${r.projects.map(cardHTML).join('')}</div></div></section>`;
    }).join('');
}
function buildAbout() {
  const a = D.about;
  const tl = list => `<ul class="tl">${list.map(x => `<li><span class="y">${esc(x.y)}</span><div><b>${esc(x.t)}</b><span>${esc(x.d)}</span></div></li>`).join('')}</ul>`;
  const ph = (list, name) => `<div class="photos">${list.map((im, i) => `<button type="button" data-alb="${name}:${i}"><img src="${imgL(im[0])}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>`;
  OVS.about.innerHTML = `<div class="wrap">
    <div class="ab-top">
      <span class="oval"><img src="${imgL(a.portrait[0])}" alt="Chân dung ${esc(a.name)}"></span>
      <div><p class="crumb">Sảnh chính · Chân dung tác giả</p><h2>${esc(a.name)}</h2><p class="kind">${esc(a.role)} · ${esc(a.city)} · ${esc(a.years)}</p>
        <p class="desc">${esc(a.bio)}</p>
        <dl class="contact"><dt>Email</dt><dd><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></dd><dt>Điện thoại</dt><dd><a href="tel:${esc(a.phone.replace(/\s/g, ''))}">${esc(a.phone)}</a></dd><dt>Instagram</dt><dd><a href="https://www.instagram.com/${esc(a.instagram)}/" target="_blank" rel="noopener">@${esc(a.instagram)}</a></dd><dt>Nơi ở</dt><dd>${esc(a.city)}</dd></dl>
        <div class="acts"><button class="btn solid" type="button" data-go="list">Xem danh mục tác phẩm</button><button class="btn" type="button" data-go="close">Về phòng trưng bày</button></div>
      </div>
    </div>
    <div class="cols">
      <div><h3 class="sec">Công việc</h3>${tl(a.work)}</div>
      <div><h3 class="sec">Học vấn</h3>${tl(a.edu)}<h3 class="sec">Công cụ</h3><div class="tools">${a.tools.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
    </div>
    <h3 class="sec">Giải thưởng</h3>${ph(a.awards, 'awards')}
    <h3 class="sec">Sở thích &amp; kỹ năng khác</h3>${ph(a.life, 'life')}
  </div>`;
}
function renderProject(p) {
  const r = RBY[p.room], list = r.projects, k = list.indexOf(p);
  const prev = list[(k - 1 + list.length) % list.length], next = list[(k + 1) % list.length];
  const cov = p.imgs.find(x => x[0] === coverOf(p));
  const meta = [['Tác giả', ARTIST], ['Phòng', `${roomLabel(r)} · ${r.style}`], ['Hạng mục', p.kind], p.year && ['Năm', p.year], ['Hồ sơ', `${p.imgs.length} bản vẽ`]].filter(Boolean);
  return `<article class="wrap pg">
    <div class="pg-top">
      <figure class="pg-fig"><span class="gilt"><span class="slip"><img class="pg-img" src="${imgL(cov[0])}" width="${cov[1]}" height="${cov[2]}" alt="${esc(p.title)}"></span></span></figure>
      <div class="pg-info">
        <p class="crumb">${esc(roomLabel(r))}</p>
        <h2>${esc(p.title)}</h2>
        <p class="kind">${esc(p.kind)}</p>
        ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ''}
        <dl class="meta">${meta.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
        <div class="acts"><button class="btn solid" type="button" data-act="sheets">Xem hồ sơ dự án</button>${/^https?:\/\//.test(p.link || '') ? `<a class="btn" href="${esc(p.link)}" target="_blank" rel="noopener">Xem dự án đầy đủ ↗</a>` : ''}<button class="btn" type="button" data-go="close">Về phòng trưng bày</button></div>
        ${list.length > 1 ? `<div class="pn"><button type="button" data-open="${esc(prev.id)}">← ${esc(prev.title)}</button><button type="button" data-open="${esc(next.id)}">${esc(next.title)} →</button></div>` : ''}
      </div>
    </div>
    <h3 class="sec" id="hs">Hồ sơ dự án</h3>
    <p class="sub">${p.imgs.length} bản vẽ trích từ hồ sơ portfolio. Nhấn vào ảnh để xem lớn.</p>
    <div class="sheets">${p.imgs.map((im, i) => `<button class="sheet${/_logo$/.test(im[0]) ? ' logo-sheet' : ''}" type="button" data-lb="${i}"><img src="${imgL(im[0])}" width="${im[1]}" height="${im[2]}" alt="${esc(p.title)}, bản vẽ ${i + 1}" loading="lazy" decoding="async"></button>`).join('')}</div>
    ${list.length > 1 ? `<h3 class="sec">Cũng trong ${esc(roomLabel(r))}</h3><div class="more">${list.filter(q => q !== p).map(cardHTML).join('')}</div>` : ''}
  </article>`;
}

function setBodyVars(v) { for (const k in v) body.style.setProperty(k, v[k]); }
function navPressed() { $$('.nav-r [data-go]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.go === ovOpen))); }
function openOv(name, vars) {
  for (const k in OVS) if (k !== name && !OVS[k].hidden) { OVS[k].classList.remove('on'); OVS[k].hidden = true; }
  setBodyVars(vars);
  const el = OVS[name];
  el.hidden = false; el.scrollTop = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  body.classList.add('over'); ovOpen = name; navPressed();
  world?.pauseSoon();
  hidePill();
}
function closeOverlays(fromHash) {
  if (!ovOpen) return;
  const was = ovOpen;
  world?.resume();
  for (const k in OVS) {
    const el = OVS[k]; if (el.hidden) continue;
    el.classList.remove('on');
    setTimeout(() => { if (!el.classList.contains('on')) el.hidden = true; }, RM ? 0 : 320);
  }
  body.classList.remove('over'); ovOpen = null; navPressed();
  if (!fromHash) setHash('');
  if (was === 'page' && curProject) world?.returnTo(curProject);
}
function setHash(h) {
  if (location.hash.slice(1) === h) return;
  hashLock = true;
  location.hash = h;
}
function openList(roomId) {
  if (!OVS.list.firstChild) buildList();
  openOv('list', { '--pbg': '#15100c', '--pink': '#f5ecdd', '--pmute': '#cdbda6', '--pacc': '#dcb872' });
  setHash('danh-muc');
  if (roomId) requestAnimationFrame(() => { const s = $('#dm-' + roomId); if (s) OVS.list.scrollTop = s.offsetTop - 60; });
}
function openAbout() {
  if (!OVS.about.firstChild) buildAbout();
  openOv('about', STY.sanh.page);
  setHash('ve-toi');
}
function openProject(id, from) {
  const p = PROJ[id]; if (!p) return;
  curProject = p;
  OVS.page.innerHTML = renderProject(p);
  openOv('page', RBY[p.room].st.page);
  setHash(p.id);
  const img = $('.pg-img', OVS.page), info = $('.pg-info', OVS.page);
  if (from && !RM) {
    img.style.visibility = 'hidden';
    info.style.opacity = '0';
    requestAnimationFrame(() => {
      const to = img.getBoundingClientRect();
      flyer(from, to, imgW(coverOf(p)), () => { img.style.visibility = ''; });
      info.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 560, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })
        .onfinish = () => { info.style.opacity = ''; };
      info.style.opacity = '';
    });
  }
}
function flyer(a, b, src, done) {
  const f = document.createElement('div');
  f.className = 'flyer';
  Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', backgroundImage: `url("${src}")` });
  body.appendChild(f);
  const sx = b.width / a.width, sy = b.height / a.height;
  const an = f.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${sx},${sy})` }],
    { duration: 600, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'forwards' });
  an.onfinish = () => { done(); f.remove(); };
}

/* lightbox: thanh cuộn ngang gốc + nút trước/sau */
let lbList = [], lbTitle = '';
function openLB(list, i, title) {
  lbList = list; lbTitle = title;
  lb.innerHTML = `<div class="lb-s" tabindex="0">${list.map((im, k) => `<figure><img src="${imgL(im[0])}" alt="${esc(title)}, ảnh ${k + 1}" ${Math.abs(k - i) > 1 ? 'loading="lazy"' : ''} decoding="async"></figure>`).join('')}</div>
    <div class="lb-bar"><button type="button" data-lbn="-1">← Trước</button><span class="lb-c"></span><button type="button" data-lbn="1">Sau →</button><button type="button" data-lbx>Đóng</button></div>`;
  lb.hidden = false;
  const s = $('.lb-s', lb);
  s.scrollLeft = i * s.clientWidth;
  const upd = () => { $('.lb-c', lb).textContent = `${Math.round(s.scrollLeft / s.clientWidth) + 1} / ${list.length}`; };
  s.addEventListener('scroll', upd, { passive: true }); upd();
  s.focus({ preventScroll: true });
}
function lbStep(d) { const s = $('.lb-s', lb); if (!s) return; const i = clamp(Math.round(s.scrollLeft / s.clientWidth) + d, 0, lbList.length - 1); s.scrollTo({ left: i * s.clientWidth, behavior: RM ? 'auto' : 'smooth' }); }
function closeLB() { lb.hidden = true; lb.innerHTML = ''; }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-lb],[data-alb],[data-act],[data-room],[data-go],[data-step],[data-lbn],[data-lbx],[data-tour],[data-zoom],[data-help]');
  if (!t) return;
  const ds = t.dataset;
  if (ds.open !== undefined) {
    const p = PROJ[ds.open]; if (!p) return;
    const im = t.querySelector('img');
    const from = im ? im.getBoundingClientRect() : null;
    if (ovOpen === 'page') OVS.page.scrollTo({ top: 0 });
    openProject(p.id, from && from.width ? from : null);
  } else if (ds.lb !== undefined) openLB(curProject.imgs, +ds.lb, curProject.title);
  else if (ds.alb !== undefined) { const [k, i] = ds.alb.split(':'); openLB(D.about[k], +i, ARTIST); }
  else if (ds.act === 'sheets') $('#hs', OVS.page)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  else if (ds.room !== undefined) { const r = ROOMS[+ds.room]; closeOverlays(); world ? world.travelTo(r) : openList(r.id); }
  else if (ds.go === 'list') ovOpen === 'list' ? closeOverlays() : openList();
  else if (ds.go === 'about') ovOpen === 'about' ? closeOverlays() : openAbout();
  else if (ds.go === 'close') closeOverlays();
  else if (ds.go === 'sanh') { closeOverlays(); world?.travelTo(ROOMS[0]); }
  else if (ds.step !== undefined) world?.step(+ds.step);
  else if (ds.tour === 'start') world?.tour();
  else if (ds.tour === 'open') world?.open();
  else if (ds.tour === 'close') world?.leave();
  else if (ds.zoom !== undefined) world?.zoom(+ds.zoom);
  else if (ds.help === 'open') showHelp();
  else if (ds.help === 'tour') { hideHelp(); world?.tour(); }
  else if (ds.help === 'walk') hideHelp();
  else if (ds.lbn !== undefined) lbStep(+ds.lbn);
  else if (ds.lbx !== undefined) closeLB();
});
$('#golist').addEventListener('click', () => { const r = world ? world.room() : ROOMS[0]; openList(r.i ? r.id : null); });
addEventListener('keydown', e => {
  if (!lb.hidden) {
    if (e.key === 'Escape') closeLB(); else if (e.key === 'ArrowRight') lbStep(1); else if (e.key === 'ArrowLeft') lbStep(-1); else return;
    e.preventDefault(); return;
  }
  if (ovOpen) { if (e.key === 'Escape') { e.preventDefault(); closeOverlays(); } return; }
  if (!help.hidden) { if (e.key === 'Escape') { e.preventDefault(); hideHelp(); } return; }
  if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ')) return;
  world?.key(e);
});
addEventListener('keyup', e => world?.keyUp(e));
addEventListener('blur', () => world?.keyUp(null));
function route() {
  if (hashLock) { hashLock = false; return; }
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { closeOverlays(true); return; }
  if (PROJ[h]) openProject(h);
  else if (h === 'danh-muc') openList();
  else if (h === 've-toi') openAbout();
  else if (h.startsWith('phong-') && RBY[h.slice(6)]) { closeOverlays(true); world?.travelTo(RBY[h.slice(6)]); }
  else if (h.startsWith('tranh-') && PROJ[h.slice(6)]) { closeOverlays(true); world?.returnTo(PROJ[h.slice(6)]); }
}
addEventListener('hashchange', route);

/* pill gần con trỏ */
function showPill(text, x, y, centre) {
  pill.textContent = text;
  const w = pill.offsetWidth, h = pill.offsetHeight;
  const px = centre ? x - w / 2 : x + 16, py = centre ? y - h / 2 : y + 18;
  pill.style.transform = `translate(${clamp(px, 8, innerWidth - w - 8)}px,${clamp(py, 70, innerHeight - h - 8)}px)`;
  pill.classList.add('on');
}
function hidePill() { pill.classList.remove('on'); }

/* chữ đổi theo phòng: mỗi dòng trượt lên trong mặt nạ */
function swapText(el, text, i, onSet) {
  if (el.textContent === text) { onSet?.(); return; }
  if (RM || !el.animate) { el.textContent = text; onSet?.(); return; }
  const out = el.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 240, delay: i * 40, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  out.onfinish = () => {
    el.textContent = text; onSet?.();
    out.cancel();
    el.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 760, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  };
}
const CAP = { kick: $('#kick'), name: $('#rname'), text: $('#rtext'), h1: $('#h1'), h2: $('#h2') };
function showRoomCaption(r) {
  const first = r.i === 0;
  swapText(CAP.kick, first ? 'Bảo tàng tác phẩm · 2019 – 2023' : `Phòng ${r.no} · ${r.style}`, 0);
  const name = first ? ARTIST : r.name;
  swapText(CAP.name, name, 1, () => $('.cap h1').classList.toggle('long', name.length > 11));
  swapText(CAP.text, first ? `Graphic designer tại Hà Nội. ${D.nRooms} phòng trưng bày nối tiếp nhau, mỗi bức tranh mở ra một dự án.` : r.text, 2);
  $$('.rooms button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.room === r.i)));
  $$('.pr').forEach(b => b.setAttribute('aria-current', String(+b.dataset.room === r.i)));
}
function setHint() {
  CAP.h1.textContent = COARSE ? 'Vuốt lên để đi, vuốt ngang để nhìn quanh' : 'Cuộn chuột để đi, kéo chuột để nhìn quanh';
  CAP.h2.textContent = COARSE ? 'Chạm vào tranh để xem gần' : 'Nhấn vào tranh để xem gần';
  $('#th').textContent = COARSE ? 'Chụm hai ngón để phóng to · vuốt để xoay quanh' : 'Cuộn để phóng to · kéo để xoay quanh · Esc để quay lại';
}

/* bảng hướng dẫn: tự hiện ở lần ghé đầu tiên, mở lại bằng nút "?" */
const HELP_KEY = 'bt-huong-dan';
$('.help-l').innerHTML = (COARSE ? [
  ['Vuốt lên / xuống', 'để đi dọc các phòng; vuốt ngang để nhìn quanh.'],
  ['Chạm vào một bức tranh', 'để đứng ngay trước nó.'],
  ['Chụm hai ngón', 'để phóng to chi tiết; nút ‹ › để sang bức khác.'],
  ['Xem dự án →', 'mở toàn bộ hồ sơ của bức tranh.'],
] : [
  ['Cuộn chuột', '(hoặc phím ↑ ↓) để đi dọc các phòng.'],
  ['Kéo chuột', 'để nhìn quanh.'],
  ['Nhấn vào một bức tranh', 'để đứng ngay trước nó: cuộn để phóng to, ‹ › hoặc ← → để sang bức khác.'],
  ['Xem dự án →', '(hoặc nhấn lần nữa vào tranh) để mở hồ sơ dự án.'],
]).map(([b, t]) => `<li><b>${b}</b> ${t}</li>`).join('');
let helpFrom = null;
function showHelp(auto) {
  if (auto) { try { if (localStorage.getItem(HELP_KEY)) return; } catch (_) {} if (ovOpen || location.hash.length > 1) return; }
  helpFrom = document.activeElement;
  help.hidden = false; hidePill();
  requestAnimationFrame(() => requestAnimationFrame(() => help.classList.add('on')));
  $('.help-a .solid').focus({ preventScroll: true });
}
function hideHelp() {
  if (help.hidden) return;
  try { localStorage.setItem(HELP_KEY, '1'); } catch (_) {}
  help.classList.remove('on');
  setTimeout(() => { if (!help.classList.contains('on')) help.hidden = true; }, RM ? 0 : 260);
  if (helpFrom && helpFrom.focus && helpFrom !== body) helpFrom.focus({ preventScroll: true });
}
help.addEventListener('click', e => { if (e.target === help) hideHelp(); });

/* ======================= THẾ GIỚI 3D ======================= */
function startWorld() {
  const THREE = window.THREE;
  if (!THREE) throw new Error('three.js không tải được');
  const host = $('#gallery');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, SMQ.matches ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.prepend(renderer.domElement);
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#140e0a');
  scene.fog = new THREE.Fog('#160f0b', 15, 62);
  const camera = new THREE.PerspectiveCamera(56, 1, .05, 66);
  camera.rotation.order = 'YXZ';

  /* ánh sáng môi trường cho vật liệu kim loại (khung mạ vàng, phào chỉ) */
  {
    const es = new THREE.Scene();
    const [c, g] = cv(32, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#fff6e4'); gr.addColorStop(.2, '#d2ac80'); gr.addColorStop(.5, '#6e5238'); gr.addColorStop(.78, '#3a291c'); gr.addColorStop(1, '#1a120c');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.4, 4.6), side: THREE.DoubleSide }));
    sky.rotation.x = Math.PI / 2; sky.position.y = 9; es.add(sky);
    for (const x of [-10, 10]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.1), side: THREE.DoubleSide }));
      m.position.set(x, 3.5, 0); m.rotation.y = Math.PI / 2; es.add(m);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(es, .035).texture;
    pm.dispose();
  }
  scene.add(new THREE.HemisphereLight('#fff1dc', '#3b2a1d', 2.2));
  const sun = new THREE.DirectionalLight('#fff4e2', 2.4); sun.position.set(.2, 1, .35); scene.add(sun);

  const GOLD = new THREE.MeshStandardMaterial({ color: '#d1a956', metalness: 1, roughness: .3, envMapIntensity: 1.25 });
  const GOLD_D = new THREE.MeshStandardMaterial({ color: '#b48a3e', metalness: 1, roughness: .42, envMapIntensity: 1.1 });
  const matCache = {};
  const dielectric = col => matCache[col] || (matCache[col] = new THREE.MeshStandardMaterial({ color: col, metalness: 0, roughness: .62, envMapIntensity: 1.1 }));

  /* ---------- tiện ích canvas ---------- */
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  let seed = 20231204;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rgbOf = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const shade = (h, f) => { const c = rgbOf(h).map(v => Math.round(clamp(f >= 1 ? v + (255 - v) * (f - 1) : v * f, 0, 255))); return `rgb(${c})`; };
  const rgba = (h, a) => `rgba(${rgbOf(h)},${a})`;
  const isDark = h => { const [r, g, b] = rgbOf(h); return r * .3 + g * .59 + b * .11 < 120; };
  function tex(c, o = {}) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    if (o.rs) t.wrapS = THREE.RepeatWrapping;
    if (o.rt) t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  function fitFont(g, style, size, fam, txt, maxW, min = 14) {
    let s = size; g.font = `${style} ${s}px ${fam}`;
    while (s > min && g.measureText(txt).width > maxW) { s -= 2; g.font = `${style} ${s}px ${fam}`; }
    return s;
  }
  /* toạ độ mét, trục y hướng lên: gọi trước khi vẽ */
  const metric = (g, ppm, hPx, ox = 0) => g.setTransform(ppm, 0, 0, -ppm, ox * ppm, hPx);

  /* hoa văn damask (vẽ quanh tâm, cao ~1 đơn vị) */
  function damask(g, cx, cy, s, fill, cut) {
    g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = fill;
    for (const m of [1, -1]) {
      g.save(); g.scale(m, 1);
      g.beginPath(); g.moveTo(0, .5); g.bezierCurveTo(.17, .42, .27, .25, .12, .12); g.bezierCurveTo(.31, .15, .35, -.07, .18, -.14); g.bezierCurveTo(.31, -.29, .16, -.46, 0, -.5); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(.23, .33, .045, .11, .6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(.26, -.31, .04, .1, -.6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(.34, .02, .03, .07, 0, 0, 7); g.fill();
      g.restore();
    }
    if (cut) {
      g.fillStyle = cut;
      g.beginPath(); g.ellipse(0, 0, .055, .19, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(0, .31, .035, .07, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(0, -.31, .035, .07, 0, 0, 7); g.fill();
    }
    g.restore();
  }
  /* mặt tường giữa phào chân & phào trần */
  function field(g, st, x0, x1, y0, y1) {
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    g.fillStyle = st.wall; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const lo = shade(st.wall, isDark(st.wall) ? 1.1 : .93), hi = shade(st.wall, isDark(st.wall) ? 1.2 : 1.06);
    if (st.pat === 'damask') {
      for (let x = Math.floor(x0 / .8) * .8; x <= x1 + .8; x += .8)
        for (let y = y0 - .55, r = 0; y <= y1 + 1.1; y += 1.1, r++) { damask(g, x + .4, y + .55, .52, hi, st.wall); damask(g, x, y, .26, lo, null); }
    } else if (st.pat === 'stripe') {
      for (let x = Math.floor(x0 / .4) * .4; x <= x1; x += .4) {
        g.fillStyle = shade(st.wall, 1.07); g.fillRect(x, y0, .2, y1 - y0);
        g.fillStyle = shade(st.wall, .86); g.fillRect(x + .2, y0, .012, y1 - y0); g.fillRect(x + .386, y0, .012, y1 - y0);
        g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + .29, y0, .02, y1 - y0);
      }
    } else if (st.pat === 'trellis') {
      g.strokeStyle = shade(st.wall, 1.12); g.lineWidth = .014;
      for (let k = -20; k < 30; k++) {
        g.beginPath(); g.moveTo(x0 + k * .6 - 8, y0 - 8 * 1.2); g.lineTo(x0 + k * .6 + 8, y0 + 8 * 1.2); g.stroke();
        g.beginPath(); g.moveTo(x0 + k * .6 + 8, y0 - 8 * 1.2); g.lineTo(x0 + k * .6 - 8, y0 + 8 * 1.2); g.stroke();
      }
      g.fillStyle = shade(st.wall, 1.25);
      for (let x = Math.floor(x0 / .6) * .6; x <= x1 + .6; x += .6) for (let y = y0; y <= y1 + .72; y += .72) { g.beginPath(); g.arc(x, y, .028, 0, 7); g.fill(); g.beginPath(); g.arc(x + .3, y + .36, .028, 0, 7); g.fill(); }
    } else if (st.pat === 'silk') {
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.02 + rnd() * .035})`; g.fillRect(x0 + rnd() * (x1 - x0), y0, .01 + rnd() * .05, y1 - y0); }
    } else if (st.pat === 'ashlar') {
      for (let y = y0, row = 0; y < y1; y += .62, row++) {
        for (let x = Math.floor(x0 / 1.2) * 1.2 - (row % 2) * .6; x < x1; x += 1.2) {
          g.fillStyle = shade(st.wall, .96 + rnd() * .07); g.fillRect(x + .008, y + .008, 1.184, .604);
        }
        g.fillStyle = shade(st.wall, .8); g.fillRect(x0, y, x1 - x0, .008);
        for (let x = Math.floor(x0 / 1.2) * 1.2 - (row % 2) * .6; x < x1; x += 1.2) g.fillRect(x, y, .008, .62);
      }
    }
    g.restore();
  }
  function bevelRect(g, x, y, w, h, base, line, b = .035) {
    g.fillStyle = base; g.fillRect(x, y, w, h);
    const side = (pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fill(); };
    side([[x, y + h], [x + w, y + h], [x + w - b, y + h - b], [x + b, y + h - b]], shade(base, 1.18));
    side([[x, y], [x + b, y + b], [x + b, y + h - b], [x, y + h]], shade(base, 1.06));
    side([[x + w, y], [x + w, y + h], [x + w - b, y + h - b], [x + w - b, y + b]], shade(base, .8));
    side([[x, y], [x + w, y], [x + w - b, y + b], [x + b, y + b]], shade(base, .68));
    if (line) { g.strokeStyle = line; g.lineWidth = .012; g.strokeRect(x + b + .03, y + b + .03, w - 2 * b - .06, h - 2 * b - .06); }
  }
  function dado(g, st, x0, x1, panels) {
    g.fillStyle = st.dado; g.fillRect(x0, 0, x1 - x0, 1.05);
    panels.forEach(([a, b]) => bevelRect(g, a, .3, b - a, .52, st.dado, st.dadoLine));
    g.fillStyle = shade(st.dado, .55); g.fillRect(x0, 0, x1 - x0, .2);
    g.fillStyle = shade(st.dado, .85); g.fillRect(x0, .2, x1 - x0, .03);
    g.fillStyle = shade(st.dado, .7); g.fillRect(x0, .94, x1 - x0, .015);
    g.fillStyle = shade(st.dado, 1.2); g.fillRect(x0, .955, x1 - x0, .045);
    g.fillStyle = shade(st.dado, 1.35); g.fillRect(x0, 1.0, x1 - x0, .02);
    g.fillStyle = shade(st.dado, .78); g.fillRect(x0, 1.02, x1 - x0, .03);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x0, 1.05, x1 - x0, .035);
  }
  function frieze(g, st, x0, x1) {
    const y = 5.28;
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x0, y - .04, x1 - x0, .04);
    g.fillStyle = st.stucco; g.fillRect(x0, y, x1 - x0, H - y);
    g.fillStyle = shade(st.stucco, .82); g.fillRect(x0, y, x1 - x0, .025);
    g.fillStyle = shade(st.stucco, 1.06); g.fillRect(x0, y + .025, x1 - x0, .02);
    const accent = st.gild ? '#b8903f' : shade(st.stucco, .78);
    g.strokeStyle = accent; g.fillStyle = accent; g.lineWidth = .016;
    if (st.frame === 'neo') { // chữ triện Hy Lạp
      for (let x = Math.floor(x0 / .4) * .4; x < x1; x += .4) {
        g.beginPath(); g.moveTo(x, y + .1); g.lineTo(x + .3, y + .1); g.lineTo(x + .3, y + .38); g.lineTo(x + .08, y + .38); g.lineTo(x + .08, y + .18); g.lineTo(x + .22, y + .18); g.lineTo(x + .22, y + .3); g.lineTo(x + .16, y + .3); g.stroke();
        g.beginPath(); g.moveTo(x + .3, y + .1); g.lineTo(x + .4, y + .1); g.stroke();
      }
    } else if (st.frame === 'rococo') { // dải hoa rủ
      for (let x = Math.floor(x0 / .6) * .6; x < x1; x += .6) {
        g.beginPath(); g.moveTo(x, y + .36); g.quadraticCurveTo(x + .3, y + .08, x + .6, y + .36); g.stroke();
        g.beginPath(); g.arc(x, y + .36, .035, 0, 7); g.fill();
      }
    } else { // trứng & tên
      for (let x = Math.floor(x0 / .16) * .16; x < x1; x += .16) {
        g.fillStyle = shade(st.stucco, .86); g.beginPath(); g.ellipse(x + .08, y + .24, .052, .085, 0, 0, 7); g.fill();
        g.fillStyle = accent; g.beginPath(); g.ellipse(x + .08, y + .25, .036, .066, 0, 0, 7); g.fill();
        g.fillRect(x - .004, y + .14, .008, .17);
      }
    }
  }
  /* ánh sáng nướng sẵn: tối dần lên trần và xuống sàn */
  function bakeVertical(g, x0, x1, top = H) {
    const gr = g.createLinearGradient(0, 0, 0, top);
    gr.addColorStop(0, 'rgba(10,6,3,.38)'); gr.addColorStop(.12, 'rgba(10,6,3,.12)'); gr.addColorStop(.38, 'rgba(10,6,3,0)');
    gr.addColorStop(.66, 'rgba(10,6,3,.06)'); gr.addColorStop(.86, 'rgba(10,6,3,.22)'); gr.addColorStop(1, 'rgba(10,6,3,.34)');
    g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, top);
  }

  /* tường một gian (4.8 m), lặp theo chiều dài phòng */
  const wallTexCache = {};
  function wallTex(st) {
    if (wallTexCache[st.wall]) return wallTexCache[st.wall];
    const ppm = 160, [c, g] = cv(Math.round(B * ppm), Math.round(H * ppm));
    metric(g, ppm, c.height);
    field(g, st, 0, B, 1.0, 5.3);
    if (st.pat === 'boiserie' || st.pat === 'trellis') { // khung panô trắng-vàng kiểu rococo
      const x = .55, y = 1.32, w = B - 1.1, h = 3.72, r = .22;
      g.strokeStyle = shade(st.stucco, 1.02); g.lineWidth = .06;
      g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arc(x + w, y, r, Math.PI, Math.PI / 2, true); g.lineTo(x + w, y + h - r); g.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
      g.lineTo(x + r, y + h); g.arc(x, y + h, r, 0, -Math.PI / 2, true); g.lineTo(x, y + r); g.arc(x, y, r, Math.PI / 2, 0, true); g.closePath(); g.stroke();
      g.strokeStyle = st.dadoLine; g.lineWidth = .014; g.stroke();
    }
    dado(g, st, 0, B, [[.42, B - .42]]);
    frieze(g, st, 0, B);
    bakeVertical(g, 0, B);
    const gx = g.createLinearGradient(0, 0, B, 0); // bóng cạnh trụ
    gx.addColorStop(0, 'rgba(10,6,3,.3)'); gx.addColorStop(.12, 'rgba(10,6,3,0)'); gx.addColorStop(.88, 'rgba(10,6,3,0)'); gx.addColorStop(1, 'rgba(10,6,3,.3)');
    g.fillStyle = gx; g.fillRect(0, 0, B, H);
    return (wallTexCache[st.wall] = tex(c, { rs: true }));
  }
  /* mặt vách ngăn (9 m × 10.5 m, gồm cả vòm bán nguyệt phía trên) */
  const partTexCache = {};
  function partTex(st, solid) {
    const key = st.wall + solid;
    if (partTexCache[key]) return partTexCache[key];
    const ppm = 72, [c, g] = cv(Math.round(W * ppm), Math.round(HT * ppm));
    metric(g, ppm, c.height, R);
    field(g, st, -R, R, 1.0, 5.3);
    dado(g, st, -R, R, solid ? [[-4.1, -1.9], [-1.5, 1.5], [1.9, 4.1]] : [[-4.1, -2.4], [2.4, 4.1]]);
    frieze(g, st, -R, R);
    bakeVertical(g, -R, R);
    // vòm bán nguyệt
    g.save(); g.beginPath(); g.arc(0, H, R, 0, Math.PI); g.closePath(); g.clip();
    if (st.vault === 'sky') skyPaint(g, -R, H, R, HT, true);
    else {
      g.fillStyle = st.vaultTone; g.fillRect(-R, H, W, R);
      for (let k = 0; k < 15; k++) { // tia quạt
        const a0 = k / 15 * Math.PI, a1 = (k + .5) / 15 * Math.PI;
        g.fillStyle = shade(st.vaultTone, .9);
        g.beginPath(); g.moveTo(0, H); g.arc(0, H, R, a0, a1); g.closePath(); g.fill();
      }
      g.fillStyle = shade(st.vaultTone, 1.04); g.beginPath(); g.arc(0, H, 1.25, 0, Math.PI); g.fill();
    }
    const rg = g.createRadialGradient(0, H, .5, 0, H, R);
    rg.addColorStop(0, 'rgba(10,6,3,0)'); rg.addColorStop(1, 'rgba(10,6,3,.32)');
    g.fillStyle = rg; g.fillRect(-R, H, W, R);
    g.restore();
    g.strokeStyle = st.gild ? '#b48a3c' : shade(st.stucco, .8); g.lineWidth = .1;
    g.beginPath(); g.arc(0, H, R - .08, 0, Math.PI); g.stroke();
    return (partTexCache[key] = tex(c));
  }
  function skyPaint(g, x0, y0, x1, y1, lunette) {
    const gr = lunette ? g.createLinearGradient(0, y0, 0, y1) : g.createLinearGradient(x0, 0, x1, 0);
    if (lunette) { gr.addColorStop(0, '#f3dccb'); gr.addColorStop(.45, '#c9dbe5'); gr.addColorStop(1, '#9fbfd8'); }
    else { gr.addColorStop(0, '#efd6c4'); gr.addColorStop(.22, '#bcd2e0'); gr.addColorStop(.5, '#a3c2da'); gr.addColorStop(.78, '#bcd2e0'); gr.addColorStop(1, '#efd6c4'); }
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < (lunette ? 26 : 60); i++) {
      const cx = x0 + rnd() * (x1 - x0), cy = y0 + rnd() * (y1 - y0), r = .25 + rnd() * .7;
      for (let k = 0; k < 5; k++) {
        const px = cx + (rnd() - .5) * r * 1.6, py = cy + (rnd() - .5) * r * .6, pr = r * (.5 + rnd() * .5);
        const cg = g.createRadialGradient(px, py, 0, px, py, pr);
        cg.addColorStop(0, 'rgba(255,250,244,.62)'); cg.addColorStop(1, 'rgba(255,250,244,0)');
        g.fillStyle = cg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      }
    }
  }
  /* trần vòm: u = cung (π·R), v = một gian */
  const vaultCache = {};
  function vaultTex(st) {
    if (vaultCache[st.wall]) return vaultCache[st.wall];
    const arc = Math.PI * R, sx = 768 / arc, sy = 384 / B, [c, g] = cv(768, 384);
    g.setTransform(sx, 0, 0, sy, 0, 0);
    const mid = arc / 2;
    if (st.vault === 'sky') {
      skyPaint(g, 0, 0, arc, B, false);
    } else {
      g.fillStyle = st.vaultTone; g.fillRect(0, 0, arc, B);
      const cof = (x, y, w, h) => {
        for (let k = 0; k < 3; k++) { g.fillStyle = shade(st.vaultTone, [.86, .8, .9][k]); const d = k * .1; g.fillRect(x + d, y + d, w - 2 * d, h - 2 * d); }
        g.fillStyle = shade(st.vaultTone, .7); g.fillRect(x, y + h - .05, w, .05);
        const rx = x + w / 2, ry = y + h / 2, rg = g.createRadialGradient(rx, ry, 0, rx, ry, .2);
        rg.addColorStop(0, st.gild ? '#f2d996' : shade(st.vaultTone, 1.1)); rg.addColorStop(1, st.gild ? '#9a7430' : shade(st.vaultTone, .78));
        g.fillStyle = rg; for (let p = 0; p < 8; p++) { g.beginPath(); g.ellipse(rx + Math.cos(p * Math.PI / 4) * .1, ry + Math.sin(p * Math.PI / 4) * .1, .09, .05, p * Math.PI / 4, 0, 7); g.fill(); }
      };
      for (const side of [0, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const x = side ? mid + 1.55 + i * 1.75 : mid - 1.55 - (i + 1) * 1.75;
        cof(x + .1, .3 + j * 1.5 + .1, 1.55, 1.3);
      }
    }
    // giếng trời ở đỉnh vòm
    const sw = 1.35;
    const sg = g.createLinearGradient(mid - sw, 0, mid + sw, 0);
    sg.addColorStop(0, '#e9dcc0'); sg.addColorStop(.5, '#fffaf0'); sg.addColorStop(1, '#e9dcc0');
    g.fillStyle = sg; g.fillRect(mid - sw, 0, sw * 2, B);
    g.fillStyle = 'rgba(60,45,30,.55)';
    for (let x = mid - sw; x <= mid + sw + .01; x += sw / 3) g.fillRect(x - .018, 0, .036, B);
    for (let y = 0; y <= B; y += .6) g.fillRect(mid - sw, y - .015, sw * 2, .03);
    g.fillStyle = st.gild ? '#a8823a' : shade(st.vaultTone, .72);
    g.fillRect(mid - sw - .1, 0, .1, B); g.fillRect(mid + sw, 0, .1, B);
    // vòm sườn ngang tại ranh giới gian
    g.fillStyle = shade(st.vaultTone, 1.04); g.fillRect(0, 0, arc, .2); g.fillRect(0, B - .1, arc, .1);
    g.fillStyle = st.gild ? '#b48a3c' : shade(st.vaultTone, .8); g.fillRect(0, .2, arc, .03); g.fillRect(0, B - .13, arc, .03);
    const sh = g.createLinearGradient(0, 0, arc, 0);
    sh.addColorStop(0, 'rgba(10,6,3,.5)'); sh.addColorStop(.3, 'rgba(10,6,3,.08)'); sh.addColorStop(.5, 'rgba(10,6,3,0)'); sh.addColorStop(.7, 'rgba(10,6,3,.08)'); sh.addColorStop(1, 'rgba(10,6,3,.5)');
    g.fillStyle = sh; g.fillRect(0, 0, arc, B);
    return (vaultCache[st.wall] = tex(c, { rs: false, rt: true }));
  }
  function pilTex(st) {
    const [c, g] = cv(128, 512);
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, shade(st.pil, .78)); gr.addColorStop(.25, shade(st.pil, 1.05)); gr.addColorStop(.7, st.pil); gr.addColorStop(1, shade(st.pil, .7));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
    if (st.pil === '#4b2c24' || st.pil === '#35281e' || st.pil === '#28231d') { // vân đá tối
      g.strokeStyle = 'rgba(255,235,210,.12)'; g.lineWidth = 1.2;
      for (let i = 0; i < 9; i++) { g.beginPath(); let x = rnd() * 128; g.moveTo(x, 0); for (let y = 0; y < 512; y += 40) { x += (rnd() - .5) * 30; g.lineTo(x, y); } g.stroke(); }
    } else {
      for (let k = 0; k < 5; k++) {
        const x = 18 + k * 23;
        g.fillStyle = shade(st.pil, .78); g.fillRect(x, 40, 6, 400);
        g.fillStyle = shade(st.pil, 1.12); g.fillRect(x + 6, 40, 3, 400);
      }
    }
    const v = g.createLinearGradient(0, 0, 0, 512);
    v.addColorStop(0, 'rgba(10,6,3,.25)'); v.addColorStop(.3, 'rgba(10,6,3,0)'); v.addColorStop(1, 'rgba(10,6,3,.3)');
    g.fillStyle = v; g.fillRect(0, 0, 128, 512);
    return tex(c);
  }
  function floorTex(kind) {
    const [c, g] = cv(512, 512);
    if (kind === 'marble') { // lát cờ đá 0.6 m
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const dark = (i + j) % 2; g.fillStyle = dark ? '#2c3430' : '#ebe4d6'; g.fillRect(i * 256, j * 256, 256, 256);
        g.strokeStyle = dark ? 'rgba(220,230,220,.12)' : 'rgba(110,95,75,.18)'; g.lineWidth = 1.4;
        for (let k = 0; k < 6; k++) { g.beginPath(); let x = i * 256 + rnd() * 256, y = j * 256; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd() - .5) * 60; y += 32; g.lineTo(x, y); } g.stroke(); }
      }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 512, 2); g.fillRect(0, 256, 512, 2); g.fillRect(0, 0, 2, 512); g.fillRect(256, 0, 2, 512);
    } else { // ván sàn gỗ chạy dọc phòng
      const n = 13, pw = 512 / n;
      for (let i = 0; i < n; i++) {
        let y = -rnd() * 300;
        while (y < 512) {
          const len = 150 + rnd() * 220, tone = 40 + rnd() * 22;
          g.fillStyle = `hsl(${24 + rnd() * 8},${38 + rnd() * 10}%,${tone * .62}%)`;
          for (const yy of [y, y + 512, y - 512]) g.fillRect(i * pw, yy, pw - 1.5, len - 1.5);
          y += len;
        }
      }
      g.globalAlpha = .08; for (let i = 0; i < 400; i++) { g.fillStyle = rnd() < .5 ? '#000' : '#fff'; g.fillRect(rnd() * 512, rnd() * 512, 1, 20 + rnd() * 60); } g.globalAlpha = 1;
    }
    return tex(c, { rs: true, rt: true });
  }
  function rugTex(st) {
    const [f, b, d] = st.rug, [c, g] = cv(256, 192); // 3 m × 2.25 m
    g.fillStyle = f; g.fillRect(0, 0, 256, 192);
    g.fillStyle = d; g.fillRect(0, 0, 30, 192); g.fillRect(226, 0, 30, 192);
    g.fillStyle = b; g.fillRect(30, 0, 4, 192); g.fillRect(222, 0, 4, 192); g.fillRect(8, 0, 2, 192); g.fillRect(246, 0, 2, 192);
    for (let y = 8; y < 192; y += 24) for (const x of [19, 237]) { g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 6, y); g.lineTo(x, y + 7); g.lineTo(x - 6, y); g.closePath(); g.fill(); }
    g.strokeStyle = b; g.lineWidth = 2.5; // huy chương giữa
    g.beginPath(); g.moveTo(128, 30); g.lineTo(190, 96); g.lineTo(128, 162); g.lineTo(66, 96); g.closePath(); g.stroke();
    g.fillStyle = rgba(b, .5); g.beginPath(); g.arc(128, 96, 16, 0, 7); g.fill();
    g.fillStyle = rgba(b, .35); for (const [x, y] of [[70, 20], [186, 20], [70, 172], [186, 172], [128, 0], [128, 192]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    return tex(c, { rt: true });
  }

  /* ---------- hình học ---------- */
  const PLANE = new THREE.PlaneGeometry(1, 1);
  function remapUV(geo, fn) {
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const [u, v] = fn(p.getX(i), p.getY(i), p.getZ(i), uv.getX(i), uv.getY(i)); uv.setXY(i, u, v); }
    uv.needsUpdate = true; return geo;
  }
  /* quét một mặt cắt dọc theo đường gấp khúc (khung tranh, phào cửa vòm, phào trần) */
  function sweep(path, closed, prof, sc = 1, nMat = 2) {
    const n = path.length, segs = closed ? n : n - 1;
    const sn = [];
    for (let i = 0; i < segs; i++) { const a = path[i], b = path[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; sn.push([dy / l, -dx / l]); }
    const mit = path.map((_, i) => {
      const n1 = closed ? sn[(i - 1 + segs) % segs] : sn[Math.max(0, i - 1)], n2 = closed ? sn[i % segs] : sn[Math.min(segs - 1, i)];
      const dd = 1 + n1[0] * n2[0] + n1[1] * n2[1];
      return [(n1[0] + n2[0]) / dd, (n1[1] + n2[1]) / dd];
    });
    const P = prof.map(p => [p[0] * sc, p[1] * sc, p[2] || 0]);
    const PN = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], td = b[0] - a[0], th = b[1] - a[1], l = Math.hypot(td, th) || 1; return [-th / l, td / l]; });
    const pos = [], nor = [], geo = new THREE.BufferGeometry();
    let start = 0;
    for (let m = 0; m < nMat; m++) {
      for (let s = 0; s < segs; s++) {
        const i = s, j = (s + 1) % n, nn = sn[s];
        for (let k = 0; k < P.length - 1; k++) {
          if (P[k][2] !== m) continue;
          const V = [[i, k], [j, k], [j, k + 1], [i, k + 1]].map(([vi, pk]) => ({
            p: [path[vi][0] + mit[vi][0] * P[pk][0], path[vi][1] + mit[vi][1] * P[pk][0], P[pk][1]],
            n: [nn[0] * PN[pk][0], nn[1] * PN[pk][0], PN[pk][1]],
          }));
          for (const tri of [[0, 1, 2], [0, 2, 3]]) {
            let [a, b, c] = tri.map(t => V[t]);
            const ux = b.p[0] - a.p[0], uy = b.p[1] - a.p[1], uz = b.p[2] - a.p[2], vx = c.p[0] - a.p[0], vy = c.p[1] - a.p[1], vz = c.p[2] - a.p[2];
            const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
            const avg = [a.n[0] + b.n[0] + c.n[0], a.n[1] + b.n[1] + c.n[1], a.n[2] + b.n[2] + c.n[2]];
            if (cx * avg[0] + cy * avg[1] + cz * avg[2] < 0) [b, c] = [c, b];
            for (const v of [a, b, c]) { pos.push(...v.p); nor.push(...v.n); }
          }
        }
      }
      const cnt = pos.length / 3 - start;
      if (cnt) geo.addGroup(start, cnt, m);
      start = pos.length / 3;
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return geo;
  }
  const rectPath = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const ovalPath = (w, h) => Array.from({ length: 72 }, (_, i) => [Math.cos(i / 72 * Math.PI * 2) * w / 2, Math.sin(i / 72 * Math.PI * 2) * h / 2]);
  const archPts = (dir) => { // từ chân trụ phải lên, qua vòm, xuống chân trụ trái
    const pts = [[DW / 2, 0], [DW / 2, DH]];
    for (let i = 1; i < 24; i++) { const a = i / 24 * Math.PI; pts.push([Math.cos(a) * DW / 2, DH + Math.sin(a) * DW / 2]); }
    pts.push([-DW / 2, DH], [-DW / 2, 0]);
    return dir < 0 ? pts.reverse() : pts;
  };

  /* ---------- tranh, khung, nhãn ---------- */
  const poolTex = (() => {
    const [c, g] = cv(256, 256), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256); return tex(c);
  })();
  const shadowTex = (() => {
    const [c, g] = cv(128, 128);
    g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 9; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(13, 13, 102, 102);
    return tex(c);
  })();
  const aoTex = (() => {
    const [c, g] = cv(128, 128); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 12], [0, 128, 0, 116], [0, 0, 12, 0], [128, 0, 116, 0]]) {
      const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
    const t = tex(c); t.colorSpace = THREE.NoColorSpace; return t;
  })();
  const ovalAlpha = (() => { const [c, g] = cv(256, 256); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(128, 128, 127, 127, 0, 0, 7); g.fill(); const t = tex(c); t.colorSpace = THREE.NoColorSpace; return t; })();
  const SHADOW_MAT = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: .38, depthWrite: false });
  const poolMats = {};
  const poolMat = st => poolMats[st.wall] || (poolMats[st.wall] = new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(1, .86, .66).multiplyScalar(st.pool), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));

  function labelCanvas(pc) {
    const p = pc.p, [c, g] = cv(512, 300);
    g.fillStyle = '#f3ede1'; g.fillRect(0, 0, 512, 300);
    g.strokeStyle = 'rgba(70,52,34,.28)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 509, 297);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#7a6347'; g.font = `italic 500 29px ${TEXT}`; g.fillText(ARTIST, 30, 56);
    g.fillStyle = '#1f160e'; fitFont(g, '600', 58, DISP, p.title, 452, 30); g.fillText(p.title, 30, 124);
    g.fillStyle = '#4a3a2b'; fitFont(g, '400', 28, TEXT, p.kind, 452, 18); g.fillText(p.kind, 30, 172);
    const r = pc.room;
    g.fillStyle = '#8c6a2e'; fitFont(g, '500', 24, TEXT, roomLabel(r), 452, 16); g.fillText(roomLabel(r) + (p.year ? ' · ' + p.year : ''), 30, 238);
    g.fillStyle = 'rgba(70,52,34,.5)'; g.fillRect(30, 260, 40, 2);
    return c;
  }
  function boardCanvas() {
    const [c, g] = cv(900, 1120);
    g.fillStyle = '#1d2722'; g.fillRect(0, 0, 900, 1120);
    g.strokeStyle = '#c9a453'; g.lineWidth = 3; g.strokeRect(34, 34, 832, 1052); g.lineWidth = 1.2; g.strokeRect(46, 46, 808, 1028);
    g.textAlign = 'center'; g.fillStyle = '#d9b86e'; g.font = `italic 500 46px ${TEXT}`; g.fillText('Bảo tàng tác phẩm', 450, 150);
    g.fillStyle = '#f4ead8'; fitFont(g, '600', 96, DISP, ARTIST, 760); g.fillText(ARTIST, 450, 250);
    g.fillStyle = '#c6bca8'; g.font = `400 32px ${TEXT}`; g.fillText(`${D.about.role} · ${D.about.city} · ${D.about.years}`, 450, 304);
    g.fillStyle = '#c9a453'; g.fillRect(250, 346, 400, 2);
    const rows = ROOMS.filter(r => r.no);
    rows.forEach((r, i) => {
      const y = 438 + i * 100;
      g.textAlign = 'right'; g.fillStyle = '#d9b86e'; g.font = `600 58px ${DISP}`; g.fillText(r.no, 190, y);
      g.textAlign = 'left'; g.fillStyle = '#f4ead8'; fitFont(g, '600', 58, DISP, r.name, 380); g.fillText(r.name, 222, y);
      g.textAlign = 'right'; g.fillStyle = '#b9b09d'; g.font = `italic 400 32px ${TEXT}`; g.fillText(r.style, 820, y);
      g.fillStyle = 'rgba(201,164,83,.28)'; g.fillRect(90, y + 30, 720, 1.5);
    });
    g.textAlign = 'center'; g.fillStyle = '#d9b86e'; g.font = `italic 400 32px ${TEXT}`; g.fillText('Nhấn để mở danh mục', 450, 1040);
    return c;
  }
  function thanksCanvas() {
    const a = D.about, [c, g] = cv(1200, 760);
    g.fillStyle = '#2a1216'; g.fillRect(0, 0, 1200, 760);
    g.strokeStyle = '#c9a453'; g.lineWidth = 3; g.strokeRect(30, 30, 1140, 700);
    g.textAlign = 'center'; g.fillStyle = '#d9b86e'; g.font = `italic 500 44px ${TEXT}`; g.fillText('Hết lối trưng bày', 600, 132);
    g.fillStyle = '#f6ecdc'; g.font = `600 128px ${DISP}`; g.fillText('Cảm ơn', 600, 270); g.font = `italic 500 62px ${DISP}`; g.fillText('đã ghé thăm bảo tàng', 600, 350);
    g.fillStyle = '#c9a453'; g.fillRect(450, 400, 300, 2);
    g.fillStyle = '#eadfca'; g.font = `400 40px ${TEXT}`;
    g.fillText(a.email, 600, 478); g.fillText(`${a.phone}  ·  Instagram @${a.instagram}`, 600, 540);
    g.fillStyle = '#d9b86e'; g.font = `italic 400 32px ${TEXT}`; g.fillText('Nhấn để xem thông tin liên hệ', 600, 650);
    return c;
  }
  function plaqueCanvas(top, name, st) {
    const [c, g] = cv(1024, 380);
    const fill = isDark(st.wall) ? shade(st.wall, .55) : shade(st.wall, .38);
    const path = (inset) => {
      const x0 = 70 + inset, x1 = 954 - inset, y0 = 40 + inset, y1 = 340 - inset, r = 46 - inset * .5;
      g.beginPath(); g.moveTo(x0 + r, y0); g.lineTo(x1 - r, y0); g.arc(x1, y0, r, Math.PI, Math.PI / 2, true); g.lineTo(x1, y1 - r); g.arc(x1, y1, r, -Math.PI / 2, Math.PI, true);
      g.lineTo(x0 + r, y1); g.arc(x0, y1, r, 0, -Math.PI / 2, true); g.lineTo(x0, y0 + r); g.arc(x0, y0, r, Math.PI / 2, 0, true); g.closePath();
    };
    const gd = g.createLinearGradient(0, 40, 0, 340); gd.addColorStop(0, '#f0d58e'); gd.addColorStop(.5, '#a77c2e'); gd.addColorStop(1, '#e2c070');
    path(0); g.fillStyle = gd; g.fill();
    path(14); g.fillStyle = fill; g.fill();
    path(24); g.strokeStyle = 'rgba(230,200,120,.7)'; g.lineWidth = 2; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#e6c57a'; g.font = `italic 500 46px ${TEXT}`; g.fillText(top, 512, 142);
    g.fillStyle = '#f6ecdc'; fitFont(g, '600', 118, DISP, name, 720); g.fillText(name, 512, 270);
    return c;
  }

  const pickables = [], blockers = []; // blockers: tường, sàn, vòm — chặn tia chọn tranh xuyên tường; sàn để nhấn đi tới
  const block = (m, floor) => { if (floor) m.userData.floor = true; blockers.push(m); return m; };
  const sec = col => dielectric(col);
  function framedPiece(pc) {
    const g = new THREE.Group();
    if (pc.side === 0) { g.position.set(pc.x, 0, pc.z); }
    else { g.position.set(pc.side * R, 0, pc.z); g.rotation.y = pc.side < 0 ? Math.PI / 2 : -Math.PI / 2; }
    const st = pc.room.st;
    const frKey = pc.kind === 'art' ? st.frame : pc.kind === 'directory' ? 'black' : pc.kind === 'thanks' ? 'baroque' : 'neo';
    const fr = FR[frKey];
    const pool = new THREE.Mesh(PLANE, poolMat(st)); pool.scale.set(pc.w + 2.4, pc.h + 2.6, 1); pool.position.set(0, pc.cy + .35, .004); g.add(pool);
    if (pc.kind !== 'portrait') {
      const sh = new THREE.Mesh(PLANE, SHADOW_MAT); sh.scale.set((pc.w + 2 * pc.fb) / .8 + .1, (pc.h + 2 * pc.fb) / .8 + .1, 1); sh.position.set(.05, pc.cy - .1, .006); g.add(sh);
    }
    const mat = new THREE.MeshBasicMaterial({ color: '#4a3e33', aoMap: aoTex, aoMapIntensity: .85 });
    if (pc.kind === 'portrait') { mat.alphaMap = ovalAlpha; mat.alphaTest = .5; }
    const pm = new THREE.Mesh(PLANE, mat); pm.scale.set(pc.w, pc.h, 1); pm.position.set(0, pc.cy, .014); g.add(pm);
    const path = pc.kind === 'portrait' ? ovalPath(pc.w - .02, pc.h - .02) : rectPath(pc.w - .02, pc.h - .02);
    const fm = new THREE.Mesh(sweep(path, true, fr.pts, pc.fs), [GOLD, fr.sec ? sec(fr.sec) : GOLD_D]);
    fm.position.set(0, pc.cy, 0); g.add(fm);
    // đèn rọi tranh bằng đồng
    const top = pc.cy + pc.h / 2 + pc.fb;
    if (pc.kind !== 'portrait' && (pc.tier === 0 || pc.tier === undefined)) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, Math.min(1.1, pc.w * .5), 14), GOLD_D);
      bar.rotation.z = Math.PI / 2; bar.position.set(0, top + .2, .3); g.add(bar);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .34, 8), GOLD_D);
      arm.rotation.x = Math.PI / 2; arm.position.set(0, top + .14, .16); g.add(arm);
    }
    pc.mat = mat; pc.mesh = pm; pc.group = g;
    pm.userData.pc = pc; fm.userData.pc = pc; pickables.push(pm, fm);
    if (pc.kind === 'art') {
      const lm = new THREE.MeshBasicMaterial({ color: '#efe8dc' });
      const lab = new THREE.Mesh(PLANE, lm); lab.scale.set(.36, .211, 1);
      lab.position.set(pc.lx, st.salon ? (pc.tier === 1 ? 1.6 : 1.32) : clamp(pc.cy - pc.h / 2 + .06, 1.3, 1.75), .012);
      g.add(lab); pc.labelMat = lm;
    } else if (pc.kind === 'directory') { setMap(mat, tex(boardCanvas())); pc.static = true; }
    else if (pc.kind === 'thanks') { setMap(mat, tex(thanksCanvas())); pc.static = true; }
    scene.add(g);
  }
  function setMap(mat, t) { mat.map = t; mat.color.set('#ffffff'); mat.needsUpdate = true; }

  /* ---------- dựng phòng ---------- */
  const floorParquet = floorTex('parquet'), floorMarble = floorTex('marble');
  function wallMesh(st, L, zc, side) {
    const geo = remapUV(new THREE.PlaneGeometry(L, H), (x, y) => [(x + L / 2 - M) / B, (y + H / 2) / H]);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: wallTex(st) }));
    m.position.set(side * R, H / 2, zc); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    return block(m);
  }
  function buildRoom(r) {
    const st = r.st, L = r.L, zc = (r.z0 + r.z1) / 2;
    for (const side of [-1, 1]) {
      scene.add(wallMesh(st, L, zc, side));
      // phào trần thật
      const cg = new THREE.Group(); cg.position.set(side * R, 0, zc); cg.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      cg.add(new THREE.Mesh(sweep([[-L / 2, H], [L / 2, H]], false, P_CORN), [dielectric(st.stucco), st.gild ? GOLD : dielectric(shade(st.stucco, .9))]));
      // trụ áp tường
      const ptx = pilTex(st), shaftMat = new THREE.MeshBasicMaterial({ map: ptx });
      const capMat = st.gild ? GOLD_D : dielectric(st.stucco);
      for (let k = 0; k <= r.nb; k++) {
        const x = -L / 2 + M + k * B;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(.56, H - .26 - .8, .14), shaftMat); shaft.position.set(x, .26 + (H - .26 - .8) / 2, .07); cg.add(shaft);
        const base = new THREE.Mesh(new THREE.BoxGeometry(.7, .26, .2), dielectric(shade(st.pil, .9))); base.position.set(x, .13, .1); cg.add(base);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(.72, .3, .22), capMat); cap.position.set(x, H - .8 + .15, .11); cg.add(cap);
      }
      scene.add(cg);
    }
    // vòm trần
    const vg = new THREE.CylinderGeometry(R, R, L, 56, 1, true, -Math.PI / 2, Math.PI); vg.rotateX(-Math.PI / 2);
    remapUV(vg, (x, y, z, u) => [u, (L / 2 - z - M) / B]);
    const vault = new THREE.Mesh(vg, new THREE.MeshBasicMaterial({ map: vaultTex(st), side: THREE.BackSide }));
    vault.position.set(0, H, zc); scene.add(block(vault));
    // sàn
    const fg = new THREE.PlaneGeometry(W, L, 12, 1); fg.rotateX(-Math.PI / 2);
    const tile = st.floor === 'marble' ? 1.2 : 1.8;
    remapUV(fg, (x, y, z) => [x / tile, z / tile]);
    const col = []; const fp = fg.attributes.position;
    for (let i = 0; i < fp.count; i++) { const k = .52 + .48 * (1 - (Math.abs(fp.getX(i)) / R) ** 2); col.push(k, k * .97, k * .93); }
    fg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const floor = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: st.floor === 'marble' ? floorMarble : floorParquet, vertexColors: true }));
    floor.position.set(0, 0, zc); scene.add(block(floor, true));
    if (st.rug) {
      const rl = L - 2.6, rg = new THREE.PlaneGeometry(3, rl); rg.rotateX(-Math.PI / 2);
      remapUV(rg, (x, y, z) => [(x + 1.5) / 3, z / 2.25]);
      const rug = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: rugTex(st) })); rug.position.set(0, .006, zc); scene.add(block(rug, true));
    }
    r.pieces.forEach(framedPiece);
  }
  function wallFace(st, z, facing, solid, plaque, noPil) {
    const s = new THREE.Shape();
    if (solid) { s.moveTo(-R, 0); s.lineTo(R, 0); }
    else { s.moveTo(-R, 0); s.lineTo(-DW / 2, 0); s.lineTo(-DW / 2, DH); s.absarc(0, DH, DW / 2, Math.PI, 0, true); s.lineTo(DW / 2, 0); s.lineTo(R, 0); }
    s.lineTo(R, H); s.absarc(0, H, R, 0, Math.PI, false); s.lineTo(-R, 0);
    const geo = remapUV(new THREE.ShapeGeometry(s, 28), (x, y) => [x / W + .5, y / HT]);
    const grp = new THREE.Group(); grp.position.set(0, 0, z); if (facing < 0) grp.rotation.y = Math.PI;
    grp.add(block(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: partTex(st, solid) }))));
    grp.add(new THREE.Mesh(sweep([[-R, H], [R, H]], false, P_CORN, .8), [dielectric(st.stucco), st.gild ? GOLD : dielectric(shade(st.stucco, .9))]));
    if (!solid) {
      grp.add(new THREE.Mesh(sweep(archPts(1), false, P_ARCH), [dielectric(shade(st.stucco, .97)), st.gild ? GOLD : dielectric(shade(st.stucco, .86))]));
      const shaftMat = new THREE.MeshBasicMaterial({ map: pilTex(st) });
      if (!noPil) for (const sx of [-1, 1]) {
        const x = sx * (DW / 2 + .95);
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(.56, H - .26 - .64, .14), shaftMat); shaft.position.set(x, .26 + (H - .26 - .64) / 2, .07); grp.add(shaft);
        const base = new THREE.Mesh(new THREE.BoxGeometry(.7, .26, .2), dielectric(shade(st.pil, .9))); base.position.set(x, .13, .1); grp.add(base);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(.72, .3, .22), st.gild ? GOLD_D : dielectric(st.stucco)); cap.position.set(x, H - .64 + .15, .11); grp.add(cap);
      }
    }
    if (plaque) {
      const pl = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: tex(plaqueCanvas(plaque[0], plaque[1], st)), transparent: true, alphaTest: .05 }));
      pl.scale.set(2.7, 2.7 * 380 / 1024, 1); pl.position.set(0, H + 1.05, .03); grp.add(pl);
    }
    scene.add(grp);
  }
  function buildPartitions() {
    ROOMS.forEach((r, i) => {
      const nx = ROOMS[i + 1];
      if (i === 0) wallFace(r.st, r.z0, -1, true, null);
      if (nx) {
        wallFace(r.st, r.z1, 1, false, [`Phòng ${nx.no}`, nx.name], r.pieces.some(pc => pc.side === 0));
        wallFace(nx.st, nx.z0, -1, false, [r.no ? `Trở lại phòng ${r.no}` : 'Trở lại', r.name]);
        // vách dày giữa hai phòng: lòng cửa + ngưỡng đá
        const pts = archPts(1), pos = [];
        for (let k = 0; k < pts.length - 1; k++) {
          const [a, b] = [pts[k], pts[k + 1]];
          pos.push(a[0], a[1], r.z1, b[0], b[1], r.z1, b[0], b[1], nx.z0, a[0], a[1], r.z1, b[0], b[1], nx.z0, a[0], a[1], nx.z0);
        }
        const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.computeVertexNormals();
        scene.add(block(new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: shade(r.st.stucco, .78), side: THREE.DoubleSide }))));
        const th = new THREE.Mesh(new THREE.BoxGeometry(DW, .03, T + .02), new THREE.MeshBasicMaterial({ color: '#cfc5b3' }));
        th.position.set(0, .015, r.z1 - T / 2); scene.add(block(th, true));
      } else wallFace(r.st, r.z1, 1, true, null);
    });
  }
  function buildUrns() {
    const r = ROOMS[0], marble = dielectric('#eee8dc');
    const prof = [[0, 0], [.2, 0], [.2, .05], [.12, .1], [.1, .2], [.16, .26], [.3, .42], [.34, .62], [.3, .8], [.22, .9], [.18, .98], [.24, 1.04], [.24, 1.08], [0, 1.08]].map(([x, y]) => new THREE.Vector2(x, y));
    const urnGeo = new THREE.LatheGeometry(prof, 40);
    for (const sx of [-1, 1]) {
      const z = (r.z0 + r.z1) / 2;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(.75, 1.05, .75), dielectric('#e4dccc')); ped.position.set(sx * 3.55, .525, z); scene.add(block(ped));
      const cap = new THREE.Mesh(new THREE.BoxGeometry(.85, .08, .85), dielectric('#efe8da')); cap.position.set(sx * 3.55, 1.09, z); scene.add(cap);
      const urn = new THREE.Mesh(urnGeo, marble); urn.position.set(sx * 3.55, 1.13, z); scene.add(urn);
    }
  }

  ROOMS.forEach(buildRoom);
  buildPartitions();
  buildUrns();

  /* ---------- tải ảnh tranh theo khoảng cách ---------- */
  const loader = new THREE.TextureLoader();
  let loading = 0;
  const FIRST = PIECES.filter(pc => !pc.static && Math.abs(pc.z - -1.6) < 34);
  let firstDone = 0;
  const bar = $('#loadbar'), msg = $('#loadmsg');
  function prep(pc, t) {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    if (pc.kind === 'portrait') { const ia = t.image.width / t.image.height, pa = pc.w / pc.h; if (pa < ia) { t.repeat.set(pa / ia, 1); t.offset.set((1 - pa / ia) / 2, 0); } }
  }
  function loaded(pc, t) {
    setMap(pc.mat, t); pc.state = 'loaded';
    if (pc.labelMat && !pc.labelTex) { pc.labelTex = tex(labelCanvas(pc)); setMap(pc.labelMat, pc.labelTex); }
  }
  function loadPiece(pc) {
    pc.state = 'loading'; loading++;
    loader.load(imgW(pc.f), t => {
      loading--;
      prep(pc, t);
      if (pc.state !== 'loading') { t.dispose(); return; }
      loaded(pc, t);
      if (FIRST.includes(pc)) progress();
    }, undefined, () => { loading--; pc.state = 'error'; if (FIRST.includes(pc)) progress(); });
  }
  /* bức đang ngắm dùng ảnh nét (img/l, 1500px) để zoom sát không bị nhoè; bức trước đó trả về ảnh treo tường */
  let hiPc = null;
  function sharpen(pc) {
    if (hiPc === pc || pc.static) return;
    const o = hiPc; hiPc = pc;
    if (o && o.hi) {
      o.hi = false;
      loader.load(imgW(o.f), t => { prep(o, t); if (o.state === 'loaded' && !o.hi) { o.mat.map?.dispose(); setMap(o.mat, t); } else t.dispose(); });
    }
    loader.load(imgL(pc.f), t => {
      if (hiPc !== pc || !pc.state || pc.state === 'error') { t.dispose(); return; }
      prep(pc, t);
      if (pc.state === 'loaded') pc.mat.map?.dispose();
      loaded(pc, t); pc.hi = true;
    });
  }
  function unloadPiece(pc) {
    if (pc === hiPc) { hiPc = null; pc.hi = false; }
    if (pc.state === 'loaded') {
      pc.mat.map?.dispose(); pc.mat.map = null; pc.mat.color.set('#4a3e33'); pc.mat.needsUpdate = true;
      if (pc.labelTex) { pc.labelTex.dispose(); pc.labelTex = null; pc.labelMat.map = null; pc.labelMat.needsUpdate = true; }
    }
    pc.state = null;
  }
  function stream() {
    const z = pose.z;
    const want = PIECES.filter(pc => !pc.static && !pc.state && Math.abs(pc.z - z) < 46).sort((a, b) => Math.abs(a.z - z) - Math.abs(b.z - z));
    for (const pc of want) { if (loading >= 4) break; loadPiece(pc); }
    for (const pc of PIECES) if (!pc.static && pc.state && pc.state !== 'error' && Math.abs(pc.z - z) > 80 && pc !== focused) unloadPiece(pc);
  }
  function progress() {
    firstDone++;
    bar.style.width = Math.round(firstDone / FIRST.length * 100) + '%';
    msg.textContent = `Đang treo tranh ${firstDone} / ${FIRST.length}`;
    if (firstDone >= FIRST.length) intro();
  }

  /* ---------- camera ----------
     DẠO PHÒNG: camera đi trên lối giữa phòng nên không lạc, không kẹt tường. Cuộn / ↑ ↓ để đi, kéo để nhìn quanh;
                khi đi tiếp thì tự nhìn thẳng lại. Nhấn sàn để tới chỗ đó. Điện thoại: vuốt dọc để đi, vuốt ngang để nhìn.
     XEM TRANH: nhấn tranh → đứng ngay trước tranh. Cuộn / chụm / nút − + để phóng to về phía con trỏ,
                kéo để xoay quanh tranh (đã phóng to thì kéo để dịch), ← → hoặc ‹ › đổi tranh, Esc / ✕ để ra.
     Cuộn xuống = lại gần, cuộn lên = lùi ra (thu nhỏ hết cỡ rồi cuộn tiếp thì rời bức tranh). */
  const pose = { x: 0, y: EYE, z: Z_MAX, yaw: 0, pitch: .03 };
  let mode = 'intro', glide = null, vblend = null, focused = null, lastPc = null, vg = null;
  let zT = -2, hold = 0, outAcc = 0, curRoom = null;
  const look = { yaw: 0, pitch: 0 };                            // hướng nhìn thêm khi dạo (0 = nhìn thẳng)
  const VT = { oy: 0, op: 0, d: 3, u: 0, v: 0 }, VC = { ...VT }; // xem tranh: đích và giá trị đang mượt
  let baseFov = 56;
  const eyeY = () => SMQ.matches ? 1.62 : EYE;
  const basePitch = () => SMQ.matches && innerHeight > innerWidth ? .06 : .03;
  const walkPose = z => ({ x: 0, y: eyeY(), z, yaw: 0, pitch: basePitch() });
  const wrapPi = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const tourEl = $('.tour');
  const zoomed = () => !!vg && VT.d < vg.d0 * .8;

  /* hình học một bức tranh: tâm, pháp tuyến (hướng vào phòng), hướng phải, khoảng đứng xem vừa khung */
  function geomOf(pc) {
    const n = pc.side === 0 ? V3(0, 0, 1) : V3(-pc.side, 0, 0);
    const c = V3(pc.side === 0 ? pc.x : pc.side * R, pc.cy, pc.z).addScaledVector(n, .02);
    const r = V3(n.z, 0, -n.x);
    const vf = baseFov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const fh = pc.h + 2 * pc.fb, fw = pc.w + 2 * pc.fb;
    const room = pc.side === 0 ? 8 : W - .5;
    const d0 = clamp(Math.max((fh * (SMQ.matches ? 1.7 : 1.42) / 2) / Math.tan(vf / 2), (fw * 1.16 / 2) / Math.tan(hf / 2)), 1.1, room);
    return { pc, n, c, r, d0, dMin: Math.max(.2, Math.min(pc.w, pc.h) * .08), dMax: Math.min(room, d0 * 1.45) };
  }
  // đẩy tranh lên một chút cho khỏi bị thanh điều khiển phía dưới che
  const liftFrac = () => clamp((((tourEl.offsetHeight || 120) + 26 - 66) / 2) / innerHeight, 0, .12);
  function viewPose(g, p) {
    const vf = baseFov * Math.PI / 180, lift = liftFrac() * 2 * p.d * Math.tan(vf / 2);
    const P = g.c.clone().addScaledVector(g.r, p.u).add(V3(0, p.v - lift, 0));
    const co = Math.cos(p.op);
    const dir = g.n.clone().multiplyScalar(Math.cos(p.oy) * co).addScaledVector(g.r, Math.sin(p.oy) * co).add(V3(0, Math.sin(p.op), 0));
    const cam = P.clone().addScaledVector(dir, p.d);
    const rm = g.pc.room;   // giữ camera trong phòng của bức tranh
    cam.x = clamp(cam.x, -R + .15, R - .15); cam.y = clamp(cam.y, .3, H + R - .4); cam.z = clamp(cam.z, rm.z1 + .25, rm.z0 - .25);
    const f = P.sub(cam);
    return { x: cam.x, y: cam.y, z: cam.z, yaw: Math.atan2(-f.x, -f.z), pitch: Math.atan2(f.y, Math.hypot(f.x, f.z)) };
  }
  function panLimit() {  // phóng to bao nhiêu thì được dịch bấy nhiêu
    const L = clamp(1 - VT.d / vg.d0, 0, 1) * 1.15;
    VT.u = clamp(VT.u, -vg.pc.w / 2 * L, vg.pc.w / 2 * L);
    VT.v = clamp(VT.v, -vg.pc.h / 2 * L, vg.pc.h / 2 * L);
  }
  function glideTo(to, dur, ease) {      // chuyển động có đích cố định, kết thúc ở chế độ dạo phòng
    const from = { ...pose };
    to = { ...to, yaw: from.yaw + wrapPi(to.yaw - from.yaw) };
    vblend = null;
    if (RM || dur <= 0) { Object.assign(pose, to); toWalk(); return; }
    glide = { from, to, t0: performance.now(), dur: dur * 1000, ease };
    mode = 'glide';
  }
  function toWalk() {    // vào chế độ dạo từ tư thế hiện tại
    glide = null; mode = 'walk';
    zT = clamp(pose.z, Z_MIN, Z_MAX);
    pose.yaw = wrapPi(pose.yaw); look.yaw = pose.yaw; look.pitch = pose.pitch - basePitch();
  }

  function focus(pc) {
    focused = pc; lastPc = pc; outAcc = 0; hold = 0; body.classList.add('focus');
    if (!pc.state && !pc.static) loadPiece(pc);
    if (!pc.static) sharpen(pc);
    vg = geomOf(pc);
    Object.assign(VT, { oy: 0, op: 0, d: vg.d0, u: 0, v: 0 }); Object.assign(VC, VT);
    glide = null; mode = 'view';
    const to = viewPose(vg, VC), dist = Math.hypot(to.x - pose.x, to.y - pose.y, to.z - pose.z);
    vblend = RM ? null : { from: { ...pose }, t0: performance.now(), dur: clamp(dist / 7, .75, 1.8) * 1000 };
    updateTour(pc); hidePill();
  }
  function clearFocus() { focused = null; vg = null; vblend = null; body.classList.remove('focus'); hidePill(); }
  function leave() {     // rời bức tranh: lùi về lối giữa, vẫn còn nhìn về phía bức tranh
    if (!focused) return;
    const pc = focused; clearFocus();
    const z = clamp(pc.side === 0 ? pc.z + 4.6 : pc.z, Z_MIN, Z_MAX);
    const yaw = pc.side === 0 ? 0 : (pc.side < 0 ? 1 : -1) * Math.PI / 2 * .7;
    glideTo({ ...walkPose(z), yaw, pitch: basePitch() + clamp(Math.atan2(pc.cy - eyeY(), pc.side === 0 ? 4.6 : R) * .6, -.25, .35) }, .85);
  }
  function travelTo(r) {
    clearFocus();
    const z = clamp(r.i === 0 ? -1.8 : r.z0 - .9, Z_MIN, Z_MAX);
    glideTo(walkPose(z), clamp(Math.abs(z - pose.z) / 16, .8, 3.2), 'eio');
  }
  function step(d) {     // ‹ ›: bức trước / sau theo lối đi
    if (mode === 'intro') return;
    let i;
    const ref = focused || (lastPc && Math.abs(pose.z - lastPc.z) < 5 ? lastPc : null);
    if (ref) i = ORDER.indexOf(ref) + d;
    else if (d > 0) i = ORDER.findIndex(pc => pc.z < pose.z - .4);
    else i = ORDER.map(pc => pc.z > pose.z + .4).lastIndexOf(true);
    if (i < 0 || i >= ORDER.length) return;
    focus(ORDER[i]);
  }
  function tour() {      // nút "Xem từng bức tranh": bức đầu tiên phía trước trong phòng này (ở sảnh: bức đầu của phòng I)
    if (mode === 'intro') return;
    const r = curRoom || ROOMS[0];
    const pc = r.i === 0 ? ORDER.find(x => x.kind === 'art') : ORDER.find(x => x.room === r && x.z < pose.z + .5) || ORDER.find(x => x.room === r);
    if (pc) focus(pc);
  }
  function returnTo(p) {
    if (focused && focused.p === p) return;
    const pc = lastPc && lastPc.p === p ? lastPc : PIECES.find(x => x.p === p); if (!pc) return;
    Object.assign(pose, walkPose(clamp(pc.z + 3.1, Z_MIN, Z_MAX))); toWalk();
    focus(pc);
  }
  // phóng to / thu nhỏ khi xem tranh; closer > 0 là lại gần. (cx, cy): điểm trên tranh giữ nguyên dưới con trỏ
  function zoomView(closer, cx, cy) {
    if (!vg || mode !== 'view') return;
    if (closer < 0 && VT.d >= vg.dMax - 1e-3) { outAcc += -closer; if (outAcc > 300) leave(); return; }
    outAcc = 0;
    const nd = clamp(VT.d * Math.exp(-closer * .0022), vg.dMin, vg.dMax);
    if (nd < VT.d && cx !== undefined) {
      const h = planeHit(cx, cy);
      if (h) { const t = 1 - nd / VT.d; VT.u += (h.u - VT.u) * t; VT.v += (h.v - VT.v) * t; }
    }
    VT.d = nd; panLimit();
    if (nd >= vg.d0) VT.u = VT.v = 0;
  }
  function walkTo(z) {
    if (mode === 'intro') return;
    if (mode === 'glide') toWalk();
    if (mode === 'walk') zT = clamp(z, Z_MIN, Z_MAX);
  }
  const walkBy = m => walkTo(zT - m);   // m > 0: đi sâu vào bảo tàng

  /* ---------- thanh điều khiển khi xem tranh ---------- */
  const NAMES = { portrait: 'Chân dung tác giả', directory: 'Danh mục tác phẩm', thanks: 'Lời cảm ơn' };
  function updateTour(pc) {
    const list = ORDER.filter(x => x.room === pc.room), all = ORDER.indexOf(pc);
    $('#tk').textContent = `${roomLabel(pc.room)} · ${list.indexOf(pc) + 1} / ${list.length}`;
    $('#tn').textContent = pc.kind === 'art' ? pc.p.title : NAMES[pc.kind];
    $('.t-open').textContent = pc.kind === 'art' ? 'Xem dự án →' : pc.kind === 'directory' ? 'Mở danh mục →' : 'Về tôi →';
    $$('.tour [data-step]').forEach(b => { b.disabled = +b.dataset.step < 0 ? all <= 0 : all >= ORDER.length - 1; });
  }

  /* ---------- đầu vào ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hitList = pickables.concat(blockers);
  function setRay(cx, cy) {
    const rc = renderer.domElement.getBoundingClientRect();
    ndc.set((cx - rc.left) / rc.width * 2 - 1, -(cy - rc.top) / rc.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function hitAt(cx, cy) {       // vật đầu tiên dưới con trỏ: tranh, sàn (kèm điểm chạm) hoặc tường
    setRay(cx, cy); ray.far = 70;
    const h = ray.intersectObjects(hitList, false)[0];
    if (!h) return {};
    return { pc: h.object.userData.pc || null, floor: h.object.userData.floor ? h.point : null };
  }
  function planeHit(cx, cy) {    // điểm dưới con trỏ trên mặt bức tranh đang xem, theo toạ độ (u, v) của tranh
    setRay(cx, cy);
    const o = ray.ray.origin, dv = ray.ray.direction, den = dv.dot(vg.n);
    if (Math.abs(den) < 1e-4) return null;
    const t = vg.c.clone().sub(o).dot(vg.n) / den;
    if (t <= 0) return null;
    const p = o.clone().addScaledVector(dv, t).sub(vg.c);
    return { u: clamp(p.dot(vg.r), -vg.pc.w / 2, vg.pc.w / 2), v: clamp(p.y, -vg.pc.h / 2, vg.pc.h / 2) };
  }
  function rectOf(pc) {
    pc.mesh.updateWorldMatrix(true, false);
    const rc = renderer.domElement.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) {
      const v = new THREE.Vector3(x, y, 0).applyMatrix4(pc.mesh.matrixWorld).project(camera);
      const sx = rc.left + (v.x + 1) / 2 * rc.width, sy = rc.top + (1 - v.y) / 2 * rc.height;
      x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
    }
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  }
  function activate(pc) {
    if (pc.kind === 'art') openProject(pc.p.id, rectOf(pc));
    else if (pc.kind === 'directory') openList();
    else openAbout();
  }
  function clickAt(cx, cy) {
    if (mode === 'intro') return;
    const h = hitAt(cx, cy);
    if (focused) {
      if (h.pc === focused) { if (!vblend && !zoomed()) activate(h.pc); }
      else if (h.pc) focus(h.pc);
      else leave();
    } else if (h.pc) focus(h.pc);
    else if (h.floor) walkTo(h.floor.z + .8);
  }
  const dom = renderer.domElement;
  let drag = null, pinch = null;
  const touches = new Map();
  const LOOK = COARSE ? .006 : .0042;
  host.addEventListener('pointerdown', e => {
    if (e.target !== dom) return;
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; drag = null; host.classList.remove('drag');
        return;
      }
    }
    if (e.button !== 0 || pinch) return;
    drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, touch: e.pointerType === 'touch' };
  });
  addEventListener('pointermove', e => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size >= 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (focused) zoomView(Math.log(d / Math.max(1, pinch.d)) / .0022, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); else walkBy((d - pinch.d) * .02);
      pinch.d = d;
      return;
    }
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) <= 6 || mode === 'intro') return;
        drag.moved = true; host.classList.add('drag'); hidePill();
        try { host.setPointerCapture(drag.id); } catch (_) {}
        if (mode === 'glide') toWalk();
        // điện thoại, khi dạo: vuốt dọc để đi, vuốt ngang để nhìn quanh
        drag.axis = drag.touch && mode === 'walk' ? (Math.abs(dy) > Math.abs(dx) ? 'walk' : 'look') : null;
        Object.assign(drag, { x: e.clientX, y: e.clientY, ly: e.clientY, yaw: look.yaw, pitch: look.pitch, oy: VT.oy, op: VT.op, u: VT.u, v: VT.v, pan: zoomed() });
        return;
      }
      if (mode === 'view' && vg) {
        if (drag.pan) {   // đã phóng to: kéo để dịch, tranh chạy theo tay
          const wpp = 2 * VC.d * Math.tan(baseFov * Math.PI / 360) / innerHeight;
          VT.u = drag.u - dx * wpp; VT.v = drag.v + dy * wpp; panLimit();
        } else {          // kéo để xoay quanh bức tranh
          VT.oy = clamp(drag.oy - dx * .0042, -.8, .8); VT.op = clamp(drag.op + dy * .0042, -.5, .5);
        }
      } else if (mode === 'walk') {
        if (drag.axis === 'walk') { walkBy((drag.ly - e.clientY) * .03); drag.ly = e.clientY; }
        else if (drag.axis === 'look') look.yaw = drag.yaw + dx * LOOK;
        else { look.yaw = drag.yaw + dx * LOOK; look.pitch = clamp(drag.pitch + dy * LOOK, -.45, .55); }
      }
    } else if (e.target === dom && e.pointerType === 'mouse') hoverAt(e.clientX, e.clientY);
  });
  const endDrag = e => {
    if (touches.delete(e.pointerId) && touches.size < 2) { if (pinch) { pinch = null; drag = null; return; } }
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved; drag = null; host.classList.remove('drag');
    const w = wrapPi(look.yaw); pose.yaw += w - look.yaw; look.yaw = w;
    if (!moved && e.type === 'pointerup') clickAt(e.clientX, e.clientY);
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  addEventListener('wheel', e => {
    if (ovOpen || !lb.hidden || !help.hidden || mode === 'intro') return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    const closer = clamp(e.ctrlKey ? -dy * 4 : dy, -240, 240);   // ctrlKey: chụm trên touchpad
    if (focused) zoomView(closer, e.clientX, e.clientY);
    else walkBy(closer * .014);
  }, { passive: false });
  let hoverQ = null;
  function hoverAt(x, y) {
    if (hoverQ) { hoverQ = [x, y]; return; }
    hoverQ = [x, y];
    requestAnimationFrame(() => {
      const [cx, cy] = hoverQ; hoverQ = null;
      if (ovOpen || mode === 'intro' || drag) return;
      const { pc } = hitAt(cx, cy);
      const hot = pc && !(pc === focused && (zoomed() || vblend));
      host.classList.toggle('hot', !!hot);
      if (!hot) { hidePill(); return; }
      if (pc === focused) showPill(pc.kind === 'art' ? 'Mở dự án →' : pc.kind === 'directory' ? 'Mở danh mục →' : 'Về tôi →', cx, cy, true);
      else showPill(pc.kind === 'art' ? pc.p.title : NAMES[pc.kind], cx, cy, false);
    });
  }
  host.addEventListener('pointerleave', () => { hidePill(); host.classList.remove('hot'); });
  /* bàn phím. Dạo: giữ ↑ ↓ (W S) để đi, ← → (A D) sang tranh. Xem tranh: ← → đổi tranh, ↑ ↓ + − phóng to / thu nhỏ, 0 về cỡ vừa, Enter mở, Esc ra */
  function key(e) {
    if (mode === 'intro' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, c = e.code;
    const fwd = k === 'ArrowUp' || c === 'KeyW', back = k === 'ArrowDown' || c === 'KeyS';
    if (k === 'ArrowRight' || c === 'KeyD' || k === 'PageDown') { if (!e.repeat) step(1); }
    else if (k === 'ArrowLeft' || c === 'KeyA' || k === 'PageUp') { if (!e.repeat) step(-1); }
    else if (focused && (fwd || k === '+' || k === '=')) zoomView(140, innerWidth / 2, innerHeight / 2);
    else if (focused && (back || k === '-' || k === '_')) zoomView(-140);
    else if (fwd || back) { if (mode === 'glide') toWalk(); hold = fwd ? 1 : -1; }
    else if (k === 'Escape') { if (focused) leave(); }
    else if (k === 'Enter' && focused) activate(focused);
    else if (k === '0' && focused) Object.assign(VT, { oy: 0, op: 0, d: vg.d0, u: 0, v: 0 });
    else return;
    e.preventDefault();
  }
  function keyUp(e) {
    if (!e) { hold = 0; return; }
    const k = e.key, c = e.code;
    if ((k === 'ArrowUp' || c === 'KeyW') && hold > 0) hold = 0;
    if ((k === 'ArrowDown' || c === 'KeyS') && hold < 0) hold = 0;
  }

  /* ---------- kích thước ---------- */
  let planPos = [];
  function resize() {
    const w = innerWidth, h = innerHeight;
    planPos = [];
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseFov = w >= h ? 56 : 68;
    camera.fov = baseFov;
    camera.updateProjectionMatrix();
    if (vg) {
      const k = VT.d / vg.d0, kc = VC.d / vg.d0;
      vg = geomOf(vg.pc);
      VT.d = clamp(k * vg.d0, vg.dMin, vg.dMax); VC.d = clamp(kc * vg.d0, vg.dMin, vg.dMax); panLimit();
    }
    $$('.pr span').forEach((s, i) => { const r = ROOMS[i]; s.textContent = SMQ.matches ? (r.no || 'Sảnh') : r.short; });
  }
  addEventListener('resize', resize); resize();

  /* ---------- mở màn ---------- */
  let introStarted = false;
  function intro() {
    if (introStarted) return; introStarted = true;
    bar.style.width = '100%';
    $('#veil').classList.add('gone');
    Object.assign(pose, { x: 0, y: EYE + .12, z: Z_MAX + .2, yaw: 0, pitch: .1 });
    glideTo(walkPose(-2.0), 1.6, 'expo');
    const lines = [...$$('.hint .ln>span'), ...$$('.cap .ln>span')];
    if (!RM) {
      lines.forEach((el, i) => el.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1000, delay: 250 + i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
      [...$$('.nav > *'), $('.cta'), $('.plan'), $('.arrows')].forEach((el, i) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: 250 + (lines.length + i) * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    }
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) route(); else setTimeout(() => showHelp(true), RM ? 300 : 1500);
  }
  setTimeout(intro, 6000);
  setHint();

  /* ---------- vòng lặp ---------- */
  let last = performance.now(), paused = false, pauseT = 0, streamT = 0;
  const pin = $('.pin');
  const lerpPose = (a, b, t, ty, tw) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, ty), z: lerp(a.z, b.z, t), pitch: lerp(a.pitch, b.pitch, ty), yaw: lerp(a.yaw, a.yaw + wrapPi(b.yaw - a.yaw), tw) });
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (paused) return;
    if (pauseT && now > pauseT) { paused = true; pauseT = 0; return; }
    if (mode === 'glide' && glide) {
      const t = clamp((now - glide.t0) / glide.dur, 0, 1);
      const ex = glide.ease === 'expo', io = glide.ease === 'eio';
      const tz = ex ? 1 - 2 ** (-10 * t) : io ? eio(t) : e4(t);
      Object.assign(pose, lerpPose(glide.from, glide.to, tz, ex ? tz : io ? eio(t) : e3(t), ex ? tz : io ? eio(t) : e2(t)));
      if (t >= 1) { Object.assign(pose, glide.to); toWalk(); }
    } else if (mode === 'walk') {
      if (hold) zT = clamp(zT - hold * 3.4 * dt, Z_MIN, Z_MAX);
      // đang đi thì từ từ nhìn thẳng lại theo lối đi
      if ((hold || Math.abs(zT - pose.z) > .08) && !(drag && drag.moved && drag.axis !== 'walk')) {
        const k = RM ? 1 : 1 - Math.exp(-dt / .5);
        look.yaw -= look.yaw * k; look.pitch -= look.pitch * k;
      }
      const kp = RM ? 1 : 1 - Math.exp(-dt / .22), kr = RM ? 1 : 1 - Math.exp(-dt / .085);
      pose.z += (zT - pose.z) * kp; pose.x -= pose.x * kp; pose.y += (eyeY() - pose.y) * kp;
      pose.yaw += (look.yaw - pose.yaw) * kr; pose.pitch += (basePitch() + look.pitch - pose.pitch) * kr;
    } else if (mode === 'view' && vg) {
      const k = RM ? 1 : 1 - Math.exp(-dt / .12);
      for (const n in VC) VC[n] += (VT[n] - VC[n]) * k;
      const to = viewPose(vg, VC);
      if (vblend) {
        const t = clamp((now - vblend.t0) / vblend.dur, 0, 1);
        Object.assign(pose, lerpPose(vblend.from, to, eio(t), eio(t), e2(t)));
        if (t >= 1) vblend = null;
      } else Object.assign(pose, to);
    }
    camera.position.set(pose.x, pose.y, pose.z);
    camera.rotation.set(pose.pitch, pose.yaw, 0);
    // phòng hiện tại + sơ đồ
    const r = roomAt(pose.z - 1.2 * Math.cos(pose.yaw));
    if (r !== curRoom) { curRoom = r; showRoomCaption(r); }
    if (!planPos.length) planPos = $$('.pr').map(b => [b.offsetLeft, b.offsetWidth]);
    const pr = roomAt(pose.z), pp = planPos[pr.i];
    if (pp) pin.style.left = (pp[0] + clamp((pr.z0 - pose.z) / pr.L, 0, 1) * pp[1]).toFixed(1) + 'px';
    if (now - streamT > 300) { streamT = now; stream(); }
    renderer.render(scene, camera);
  }
  stream();
  if (!FIRST.length) intro();
  requestAnimationFrame(frame);

  return {
    travelTo, step, key, keyUp, returnTo, tour, leave,
    zoom: d => { if (focused) zoomView(d * 260, innerWidth / 2, innerHeight / 2); },
    open: () => { if (focused) activate(focused); },
    room: () => curRoom || ROOMS[0],
    pauseSoon() { pauseT = performance.now() + 360; hold = 0; },
    resume() { paused = false; pauseT = 0; last = performance.now(); },
  };
}

/* khởi động: chờ font (để chữ trên nhãn/biển đúng dấu tiếng Việt) rồi dựng phòng */
const fontsReady = Promise.race([
  Promise.all([
    document.fonts.load(`600 60px ${DISP}`, 'Phòng Ấn Ộ'), document.fonts.load(`italic 500 40px ${DISP}`, 'Ấn'),
    document.fonts.load(`400 30px ${TEXT}`, 'Phòng Ấn Ộ'), document.fonts.load(`italic 500 30px ${TEXT}`, 'Ấn'), document.fonts.load(`500 30px ${TEXT}`, 'Ấn'),
  ]).catch(() => {}),
  new Promise(r => setTimeout(r, 3500)),
]);
fontsReady.then(() => {
  try { world = startWorld(); }
  catch (err) {
    console.error(err);
    $('#veil').classList.add('gone');
    const n = document.createElement('p'); n.className = 'nogl';
    n.textContent = 'Trình duyệt này không mở được phòng trưng bày 3D, nên bảo tàng hiển thị dưới dạng danh mục.';
    body.appendChild(n);
    openList();
  }
});
}
