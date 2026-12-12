/* =====================================================================
   sky.js · Bầu trời
   Vẽ lên canvas #sky: sao lấp lánh, sao băng mang tên, bụi sao xếp thành chữ "Linh Linh".
   Giữ luôn nhịp của màn mở đầu qua biến phase.
   ===================================================================== */
'use strict';

const sky = $('#sky'), ctx = sky.getContext('2d');
const h1 = $('h1');
let starCount = 0, meteors = [], dust = [], dissolve = -1;
const STARS = Array.from({ length: 320 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.4, 1.5), a: rand(.35, 1), sp: rand(.6, 2.2), ph: rand(0, 6.28), g: Math.random() < .18 }));
const nameFont = px => `italic 500 ${px}px "Cormorant Garamond","Times New Roman",serif`;

/* Trạng thái bầu trời: 'gate' (chờ chạm) → 'shower' (mưa sao băng) → 'name' (bụi sao xếp tên) → 'live' (trang chính) */
let phase = 'gate', pt = 0, acc = 0, ambientIn = 2;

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
    label: intro || (kind === 'ambient' && Math.random() < .5),
    o: intro ? rand(.55, 1) : rand(.3, .6)
  });
}

/* Đo đúng vị trí chữ "Linh Linh" trên trang rồi lấy mẫu điểm ảnh: bụi sao bay vào xếp thành tên ngay tại chỗ tên thật sẽ hiện */
function buildDust() {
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
    if (pts.length <= 4200) break; step++;
  }
  dust = pts.map(([tx, ty, second]) => {
    tx += rand(-step * .3, step * .3); ty += rand(-step * .3, step * .3);
    const d = rand(H * .45, H * 1.25), a = rand(.42, .6), sx = tx - Math.cos(a) * d, sy = ty - Math.sin(a) * d;
    return { sx, sy, tx, ty, x: sx, y: sy, px: sx, py: sy, delay: rand(0, .9), dur: rand(1, 1.6), t: 0, ph: rand(0, 6.28), c: second ? 'gold' : 'n1', r: rand(.9, 1.7) * (step / 4 + .45), vx: 0, vy: 0 };
  }).sort((a, b) => (a.c > b.c) - (a.c < b.c));
}

/* Cập nhật mỗi khung hình: nhịp của màn mở đầu, sao băng, bụi sao */
function updateSky(dt) {
  if (phase === 'shower' || phase === 'name') {
    pt += dt;
    acc += (phase === 'shower' ? (5 + 11 * Math.min(1, pt / 3.2)) * (small ? .6 : 1) : 1.4) * dt;
    while (acc >= 1) { spawnMeteor('intro'); acc--; }
    if (phase === 'shower' && pt > 4.2) { phase = 'name'; buildDust(); }
    if (phase === 'name' && pt > 7.5) reveal();
  } else {
    ambientIn -= dt;
    if (ambientIn <= 0) { spawnMeteor(phase === 'gate' ? 'plain' : 'ambient'); ambientIn = rand(2, 4.6); }
  }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i]; m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.x - m.len > W + 60 || m.y - m.len > H + 60) meteors.splice(i, 1);
  }
  if (dissolve >= 0) { dissolve += dt; if (dissolve > 1.4) { dust = []; dissolve = -1; } }
  for (const p of dust) {
    p.px = p.x; p.py = p.y;
    if (dissolve >= 0) { p.x += p.vx * dt; p.y += p.vy * dt; }
    else { p.t += dt; const k = clamp((p.t - p.delay) / p.dur, 0, 1), e = 1 - Math.pow(1 - k, 3); p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e; }
  }
}

function drawSky(t) {
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < starCount; i++) {
    const s = STARS[i], a = s.a * (reduce ? .8 : .55 + .45 * Math.sin(t * s.sp + s.ph)) * (pal.add ? 1 : .55);
    ctx.fillStyle = `rgba(${s.g ? pal.gold : pal.star},${a})`;
    ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill();
  }
  ctx.lineCap = 'round';
  for (const m of meteors) {
    const a = Math.min(1, m.age * 4) * m.o;
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.ang);
    const g = ctx.createLinearGradient(0, 0, -m.len, 0);
    g.addColorStop(0, `rgba(${pal.head},${a})`); g.addColorStop(.25, `rgba(${pal.gold},${a * .7})`); g.addColorStop(1, `rgba(${pal.gold},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = m.w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-m.len, 0); ctx.stroke();
    ctx.fillStyle = `rgba(${pal.head},${a})`; ctx.beginPath(); ctx.arc(0, 0, m.w * 1.25, 0, 6.283); ctx.fill();
    if (m.label) {
      ctx.font = nameFont(m.fs); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      if (pal.add) { ctx.shadowColor = `rgba(${pal.gold},.9)`; ctx.shadowBlur = 10; }
      ctx.fillStyle = `rgba(${pal.n1},${a * .95})`;
      ctx.fillText(CONFIG.name, -12, -m.fs * .28);
    }
    ctx.restore();
  }
  if (dust.length) {
    let c = '';
    for (const p of dust) {
      if (p.c !== c) { c = p.c; ctx.fillStyle = ctx.strokeStyle = `rgb(${pal[c]})`; }
      if (dissolve >= 0) { ctx.globalAlpha = Math.max(0, 1 - dissolve / 1.3) * (.55 + .45 * Math.sin(t * 9 + p.ph)); ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.t < p.delay) continue;
      else if (p.t < p.delay + p.dur) { ctx.globalAlpha = .78; ctx.lineWidth = p.r * .8; ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * 2.5, p.py - (p.y - p.py) * 2.5); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      else { ctx.globalAlpha = .62 + .38 * Math.sin(t * 3.2 + p.ph); ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
    }
    ctx.globalAlpha = 1;
  }
}
