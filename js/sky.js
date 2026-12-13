'use strict';

const sky = $('#sky'), ctx = sky.getContext('2d');
const h1 = $('h1');
let starCount = 0, meteors = [], dust = [], dissolve = -1;
const STARS = Array.from({ length: 320 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.4, 1.5), a: rand(.35, 1), sp: rand(.6, 2.2), ph: rand(0, 6.28), g: Math.random() < .18 }));
const nameFont = px => `italic 500 ${px}px "Cormorant Garamond","Times New Roman",serif`;

/* Hai thứ được vẽ sẵn một lần thành ảnh rồi chỉ việc dán lại mỗi khung hình, nhẹ hơn nhiều so với vẽ mới mỗi lần:
   nhãn tên (kèm quầng sáng) và dải đuôi sao băng */
const labels = new Map();
function labelSprite(fs) {
  const size = Math.max(12, Math.round(fs / 3) * 3), key = size + (pal.add ? 'n' : 'd');
  let sp = labels.get(key);
  if (!sp) {
    const q = canvasDpr(), pad = Math.ceil(size * .42), c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = nameFont(size);
    const w = Math.ceil(g.measureText(CONFIG.name).width) + pad * 2, h = Math.ceil(size * 1.5) + pad * 2;
    c.width = Math.round(w * q); c.height = Math.round(h * q); g.scale(q, q);
    g.font = nameFont(size); g.textBaseline = 'alphabetic';
    if (pal.add) { g.shadowColor = `rgba(${pal.accent},.9)`; g.shadowBlur = size * .34 * q; }
    g.fillStyle = `rgb(${pal.n1})`; g.fillText(CONFIG.name, pad, pad + size * 1.1);
    sp = { c, w, h, pad, base: pad + size * 1.1 }; labels.set(key, sp);
  }
  return sp;
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => labels.clear());   /* phông chữ tải xong thì vẽ lại nhãn cho đúng kiểu chữ */
let tailImg = null, tailKey = '';
function tailSprite() {
  const key = pal.add ? 'n' : 'd';
  if (tailKey !== key) {
    tailImg = document.createElement('canvas'); tailImg.width = 256; tailImg.height = 2; tailKey = key;
    const g = tailImg.getContext('2d'), lg = g.createLinearGradient(256, 0, 0, 0);
    lg.addColorStop(0, `rgba(${pal.head},1)`); lg.addColorStop(.25, `rgba(${pal.accent},.7)`); lg.addColorStop(1, `rgba(${pal.accent},0)`);
    g.fillStyle = lg; g.fillRect(0, 0, 256, 2);
  }
  return tailImg;
}

/* Trạng thái bầu trời:
   'gate' (vòng chạm giữ) → 'shower' (mưa sao băng) → 'fall' (một ngôi sao băng lao xuống)
   → 'rock' (thiên thạch nằm chờ chạm) → 'open' (bụi sao bay thành tên) → 'live' (trang chính) */
let phase = 'gate', pt = 0, acc = 0, ambientIn = 2, focus = 0, ember = 0;
const SHOWER_S = 3.6, FALL_S = 1.5, OPEN_S = 1.8;
const hero = { on: false, x0: 0, y0: 0, x1: 0, y1: 0, x: 0, y: 0, ang: 0, fs: 30 };   /* ngôi sao băng chính */
const crater = { t: -1, glow: 0 };                                                     /* sóng chấn động và vũng sáng nơi nó rơi */
const ring = { t: -1, x: 0, y: 0 };                                                    /* vòng sáng lan ra khi thiên thạch mở */
function setPhase(p) { phase = p; pt = 0; }
const rockAt = () => [W / 2, H * .76];                                                 /* chỗ thiên thạch nằm, khớp với .rock trong css/intro.css */
const rockSize = () => clamp(Math.min(W * .36, H * .25), 112, 192);

/* Cánh hoa hồng phấn rơi chậm, chỉ hiện khi trang chính đã mở */
const PETALS = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), s: rand(5, 10), v: rand(14, 32), sw: rand(.4, 1), ph: rand(0, 6.28), rot: rand(0, 6.28), rv: rand(-.9, .9), a: rand(.3, .65) }));
let petalShow = 0;

function spawnMeteor(kind) {
  const intro = kind === 'intro';
  const ang = clamp(Math.atan2(H, W), .42, .95) + rand(-.1, .1), sp = rand(520, 980) * (small ? .8 : 1);
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const tx = rand(.05, 1.1) * W, ty = rand(-.1, .95) * H;                 /* một điểm nó sẽ bay ngang qua */
  const back = Math.min((tx + 40) / dx, (ty + 40) / dy);                   /* lùi theo hướng bay tới khi ra ngoài màn hình */
  const fs = intro ? rand(small ? 13 : 16, small ? 27 : 42) : rand(11, small ? 14 : 17);
  meteors.push({
    x: tx - dx * back, y: ty - dy * back, vx: dx * sp, vy: dy * sp, ang,
    len: Math.max(rand(110, 280), fs * 5.2), w: rand(1, 2.3), fs, age: 0,
    label: intro ? !small || Math.random() < (lite ? .45 : .62) : kind === 'ambient' && Math.random() < .3,   /* điện thoại: không phải sao băng nào cũng mang tên, cho nhẹ máy */
    o: intro ? rand(.55, 1) : rand(.3, .6)
  });
}

/* Ngôi sao băng chính: bay cùng hướng với cả trận mưa, đích đến là chỗ thiên thạch sẽ nằm */
function startFall() {
  setPhase('fall');
  const [tx, ty] = rockAt(), ang = clamp(Math.atan2(H, W), .5, .95), dx = Math.cos(ang), dy = Math.sin(ang);
  const back = Math.min((tx + 80) / dx, (ty + 80) / dy);
  Object.assign(hero, { on: true, x0: tx - dx * back, y0: ty - dy * back, x1: tx, y1: ty, x: tx - dx * back, y: ty - dy * back, ang, fs: clamp(W * .055, 22, 46) });
}

/* Đo đúng vị trí chữ "Linh Linh" trên trang rồi lấy mẫu điểm ảnh: bụi sao bay vào xếp thành tên ngay tại chỗ tên thật sẽ hiện.
   from: điểm xuất phát của bụi sao (chỗ thiên thạch vừa mở) */
function buildDust(from) {
  const hb = h1.getBoundingClientRect(), fs = parseFloat(getComputedStyle(h1).fontSize);
  const x0 = Math.max(0, Math.floor(hb.left - fs * .3)), y0 = Math.max(0, Math.floor(hb.top - fs * .2));
  const cw = Math.min(W, Math.ceil(hb.right + fs * .3)) - x0, ch = Math.min(H, Math.ceil(hb.bottom + fs * .2)) - y0;
  if (cw < 10 || ch < 10) return;
  const off = document.createElement('canvas'); off.width = cw; off.height = ch;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.textBaseline = 'alphabetic'; o.textAlign = 'left';
  $$('span', h1).forEach((sp, k) => {
    const cs = getComputedStyle(sp);
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const pr = document.createElement('i'); pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    sp.appendChild(pr); const base = pr.getBoundingClientRect().bottom; pr.remove();
    o.fillStyle = k ? '#00f' : '#f00';
    o.fillText(sp.textContent, sp.getBoundingClientRect().left + parseFloat(cs.paddingLeft) - x0, base - y0);
  });
  const data = o.getImageData(0, 0, cw, ch).data;
  let step = fs > 150 ? 4 : 3, pts;
  for (;;) {
    pts = [];
    for (let y = 0; y < ch; y += step) for (let x = 0; x < cw; x += step) { const q = (y * cw + x) * 4; if (data[q + 3] > 110) pts.push([x + x0, y + y0, data[q + 2] > data[q]]); }
    if (pts.length <= (lite ? 900 : small ? 1500 : 4200)) break; step++;
  }
  dust = pts.map(([tx, ty, second]) => {
    tx += rand(-step * .3, step * .3); ty += rand(-step * .3, step * .3);
    const sx = from.x + rand(-16, 16), sy = from.y + rand(-16, 16);
    return {                                                                 /* mỗi hạt bay theo một đường cong riêng: phụt lên, tỏa ra rồi tụ về đúng chỗ của nó */
      sx, sy, tx, ty, x: sx, y: sy, px: sx, py: sy,
      cx: (sx + tx) / 2 + rand(-1, 1) * W * .24, cy: ty + (sy - ty) * rand(.05, .55) - rand(0, H * .14),
      delay: rand(0, .5), dur: rand(1, 1.45), t: 0, ph: rand(0, 6.28), c: second ? 'accent' : 'n1', r: rand(.9, 1.7) * (step / 4 + .45), vx: 0, vy: 0
    };
  }).sort((a, b) => (a.c > b.c) - (a.c < b.c));
}

/* Cập nhật mỗi khung hình: nhịp của màn mở đầu, sao băng, bụi sao */
function updateSky(dt) {
  pt += dt;
  if (phase === 'shower' || phase === 'fall') {
    const rate = phase === 'shower' ? 8 + 22 * Math.min(1, pt / 2) : 12 * Math.max(0, 1 - pt / .9);   /* dày dần, rồi thưa hẳn để nhường chỗ cho ngôi sao chính */
    acc += rate * (small ? .6 : 1) * (lite ? .7 : 1) * dt;
    while (acc >= 1) { spawnMeteor('intro'); acc--; }
    if (phase === 'shower' && pt > SHOWER_S) startFall();
  } else if (phase !== 'open') {
    ambientIn -= dt;
    if (ambientIn <= 0) { spawnMeteor(phase === 'live' ? 'ambient' : 'plain'); ambientIn = rand(2, 4.6); }
  }
  if (phase === 'fall') {
    const u = Math.min(1, pt / FALL_S), e = Math.pow(u, 1.8);               /* càng gần đất càng nhanh */
    hero.x = hero.x0 + (hero.x1 - hero.x0) * e; hero.y = hero.y0 + (hero.y1 - hero.y0) * e;
    const bx = -Math.cos(hero.ang), by = -Math.sin(hero.ang);
    for (let k = 0; k < 2; k++) addSpark(hero.x + rand(-5, 5), hero.y + rand(-5, 5), bx * rand(40, 170) + rand(-40, 40), by * rand(40, 170) + rand(-40, 40), { max: rand(.3, .85), r: rand(1, 2.2), c: Math.random() < .5 ? 'cream' : 'accent', grav: 60 });
    if (u >= 1) impact();
  }
  if (phase === 'rock') {                                                    /* tàn lửa bay lên từ thiên thạch */
    ember -= dt;
    if (ember <= 0) { ember = rand(.08, .2); const [x, y] = rockAt(), s = rockSize(); addSpark(x + rand(-.4, .4) * s, y + rand(-.2, .3) * s, rand(-14, 14), rand(-80, -30), { max: rand(.9, 1.7), r: rand(.8, 1.6), c: Math.random() < .6 ? 'cream' : 'accent', grav: -12, drag: .5 }); }
  }
  if (phase === 'open' && pt > OPEN_S) reveal();
  focus += ((phase === 'fall' || phase === 'rock' ? 1 : 0) - focus) * Math.min(1, dt * 3);
  crater.glow += ((phase === 'rock' ? 1 : 0) - crater.glow) * Math.min(1, dt * (phase === 'rock' ? 4 : 2.2));
  if (crater.t >= 0) crater.t += dt;
  if (ring.t >= 0) { ring.t += dt; if (ring.t > 1.4) ring.t = -1; }
  petalShow += ((phase === 'live' ? 1 : 0) - petalShow) * Math.min(1, dt * .7);
  for (const p of PETALS) { p.y += p.v * dt / H; p.ph += p.sw * dt; p.rot += p.rv * dt; if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i]; m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.x - m.len > W + 60 || m.y - m.len > H + 60) meteors.splice(i, 1);
  }
  if (dissolve >= 0) { dissolve += dt; if (dissolve > 1.4) { dust = []; dissolve = -1; } }
  for (const p of dust) {
    p.px = p.x; p.py = p.y;
    if (dissolve >= 0) { p.x += p.vx * dt; p.y += p.vy * dt; continue; }
    p.t += dt;
    const k = clamp((p.t - p.delay) / p.dur, 0, 1), e = 1 - Math.pow(1 - k, 3), v = 1 - e;
    p.x = v * v * p.sx + 2 * v * e * p.cx + e * e * p.tx; p.y = v * v * p.sy + 2 * v * e * p.cy + e * e * p.ty;
  }
}

function drawSky(t) {
  ctx.clearRect(0, 0, W, H);
  const starA = pal.add ? 1 : .55;                                           /* sao: mỗi màu tô một lượt, chỉ đổi độ trong */
  for (const gold of [false, true]) {
    ctx.fillStyle = `rgb(${gold ? pal.cream : pal.star})`;
    for (let i = 0; i < starCount; i++) {
      const s = STARS[i]; if (s.g !== gold) continue;
      ctx.globalAlpha = s.a * (reduce ? .8 : .55 + .45 * Math.sin(t * s.sp + s.ph)) * starA;
      if (s.r > 1.1) { ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(s.x * W - s.r, s.y * H - s.r, s.r * 2, s.r * 2);
    }
  }
  ctx.globalAlpha = 1;
  if (petalShow > .02) {
    ctx.fillStyle = `rgb(${pal.accent})`;
    for (let i = 0, n = small ? 8 : PETALS.length; i < n; i++) {
      const p = PETALS[i];
      ctx.save(); ctx.translate(p.x * W + Math.sin(p.ph) * 22, p.y * H); ctx.rotate(p.rot); ctx.globalAlpha = p.a * petalShow;
      ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * .95, -p.s * .15, 0, p.s); ctx.quadraticCurveTo(-p.s * .95, -p.s * .15, 0, -p.s); ctx.fill();
      ctx.restore();
    }
  }
  const tail = tailSprite();
  ctx.fillStyle = `rgb(${pal.head})`;
  for (const m of meteors) {
    const a = Math.min(1, m.age * 4) * m.o;
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.ang); ctx.globalAlpha = a;
    ctx.drawImage(tail, -m.len, -m.w / 2, m.len, m.w);
    ctx.beginPath(); ctx.arc(0, 0, m.w * 1.25, 0, 6.283); ctx.fill();
    if (m.label) { const sp = labelSprite(m.fs); ctx.globalAlpha = a * .95; ctx.drawImage(sp.c, -12 - sp.w + sp.pad, -m.fs * .28 - sp.base, sp.w, sp.h); }
    ctx.restore();
  }

  /* Dồn sự chú ý vào ngôi sao chính: phần còn lại của bầu trời dịu xuống */
  if (focus > .01) { ctx.fillStyle = pal.add ? `rgba(16,6,22,${.46 * focus})` : `rgba(255,246,241,${.5 * focus})`; ctx.fillRect(0, 0, W, H); }

  if (crater.glow > .01 || (crater.t >= 0 && crater.t < 1.2)) {                /* mặt đất nơi nó rơi: vũng sáng và hai vòng sóng lan ra */
    const [x, y] = rockAt();
    ctx.save(); ctx.translate(x, y + rockSize() * .4); ctx.scale(1, .2);
    if (pal.add) ctx.globalCompositeOperation = 'lighter';
    if (crater.glow > .01) {
      const R = clamp(W * .36, 160, 440), g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(${pal.cream},${.5 * crater.glow})`); g.addColorStop(.4, `rgba(${pal.accent},${.22 * crater.glow})`); g.addColorStop(1, `rgba(${pal.accent},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill();
    }
    for (const lag of [0, .22]) {
      const k = (crater.t - lag) / .9; if (crater.t < 0 || k <= 0 || k >= 1) continue;
      ctx.strokeStyle = `rgba(${pal.cream},${.85 * (1 - k)})`; ctx.lineWidth = 2 + 5 * (1 - k);
      ctx.beginPath(); ctx.arc(0, 0, 30 + Math.max(W, 720) * .62 * (1 - Math.pow(1 - k, 2.4)), 0, 6.283); ctx.stroke();
    }
    ctx.restore();
  }

  if (hero.on) {                                                               /* ngôi sao băng chính: đầu sáng rực, đuôi ba lớp, mang theo tên */
    const tail = clamp(Math.hypot(W, H) * .42, 260, 640), a = Math.min(1, pt * 5);
    ctx.save(); ctx.translate(hero.x, hero.y); ctx.rotate(hero.ang);
    if (pal.add) ctx.globalCompositeOperation = 'lighter';
    for (const [w, al, len] of [[16, .1, .55], [7, .3, .8], [2.6, .95, 1]]) {
      const g = ctx.createLinearGradient(0, 0, -tail * len, 0);
      g.addColorStop(0, `rgba(${pal.head},${al * a})`); g.addColorStop(.3, `rgba(${pal.accent},${al * a * .7})`); g.addColorStop(1, `rgba(${pal.accent},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-tail * len, 0); ctx.stroke();
    }
    const gh = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
    gh.addColorStop(0, `rgba(${pal.head},${a})`); gh.addColorStop(.3, `rgba(${pal.cream},${.6 * a})`); gh.addColorStop(1, `rgba(${pal.accent},0)`);
    ctx.fillStyle = gh; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 6.283); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const sp = labelSprite(hero.fs); ctx.globalAlpha = a;
    ctx.drawImage(sp.c, -36 - sp.w + sp.pad, -hero.fs * .36 - sp.base, sp.w, sp.h);
    ctx.restore();
  }

  if (ring.t >= 0) {                                                           /* vòng sáng lan ra từ thiên thạch vừa mở */
    const k = Math.min(1, ring.t / 1.3);
    ctx.save(); if (pal.add) ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${pal.cream},${.7 * (1 - k)})`; ctx.lineWidth = 2 + 6 * (1 - k);
    ctx.beginPath(); ctx.arc(ring.x, ring.y, 20 + Math.hypot(W, H) * (1 - Math.pow(1 - k, 3)), 0, 6.283); ctx.stroke();
    ctx.restore();
  }

  if (dust.length) {                                                           /* bụi sao: các hạt đang bay cùng màu gộp chung một nét vẽ */
    let c = '', flying = false;
    const flush = () => { if (flying) { ctx.globalAlpha = .78; ctx.stroke(); flying = false; } };
    for (const p of dust) {
      if (p.c !== c) { flush(); c = p.c; ctx.fillStyle = ctx.strokeStyle = `rgb(${pal[c]})`; ctx.lineWidth = 1.25; ctx.beginPath(); }
      if (dissolve >= 0) { ctx.globalAlpha = Math.max(0, 1 - dissolve / 1.3) * (.55 + .45 * Math.sin(t * 9 + p.ph)); ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.t < p.delay) continue;
      else if (p.t < p.delay + p.dur) { ctx.moveTo(p.px - (p.x - p.px) * 2.5, p.py - (p.y - p.py) * 2.5); ctx.lineTo(p.x, p.y); flying = true; }
      else { ctx.globalAlpha = .62 + .38 * Math.sin(t * 3.2 + p.ph); ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
    }
    flush(); ctx.globalAlpha = 1;
  }
}
