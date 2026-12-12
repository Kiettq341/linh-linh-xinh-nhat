/* =====================================================================
   effects.js · Lớp hiệu ứng
   Vẽ lên canvas #fx, nằm trên mọi thứ: tia lửa có vệt, pháo hoa nhiều kiểu, mũi tên điều ước.
   Thư, album và điều ước gọi puff(), shell(), launch() ở đây.
   ===================================================================== */
'use strict';

const fxc = $('#fx'), fx = fxc.getContext('2d');
let sparks = [], arrows = [], flashes = [], fxLive = false, fxIdle = 0, envTrail = null;
const fxScale = () => clamp(Math.min(W, H) / 760, .62, 1.25);
function addSpark(x, y, vx, vy, o) {
  sparks.push({ x, y, px: x, py: y, vx, vy, life: 0, max: o.max, r: o.r, c: o.c || 'gold', drag: o.drag == null ? 1.6 : o.drag, grav: o.grav == null ? 140 : o.grav, tw: o.tw || 0 });
}
function puff(x, y, n, power = 1) {
  if (reduce) return;
  for (let i = 0; i < n; i++) { const a = rand(0, 6.283), v = rand(30, 300) * power; addSpark(x, y, Math.cos(a) * v, Math.sin(a) * v - 40 * power, { c: Math.random() < .6 ? 'gold' : 'star', max: rand(.5, 1.2), r: rand(.9, 1.9) }); }
}
function shapeDirs(kind, n) {
  const out = [];
  if (kind === 'heart') for (let i = 0; i < n; i++) { const t = i / n * 6.283; out.push([16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]); }
  else if (kind === 'star') {
    const p = []; for (let k = 0; k < 10; k++) { const a = -1.5708 + k * .62832, r = k % 2 ? .42 : 1; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (let i = 0; i < n; i++) { const u = i / n * 10, k = Math.floor(u), f = u - k, a = p[k], b = p[(k + 1) % 10]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  } else if (kind === 'ring') {
    const tilt = rand(-.6, .6), sq = rand(.36, .6), ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < n; i++) { const t = i / n * 6.283, x = Math.cos(t), y = Math.sin(t) * sq; out.push([x * ct - y * st, x * st + y * ct]); }
  } else for (let i = 0; i < n; i++) { const a = rand(0, 6.283), r = Math.random() < .7 ? rand(.86, 1) : rand(.25, .8); out.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return out;
}
/* Một quả pháo: peony (cầu), willow (liễu rủ), heart (tim), star (sao năm cánh), ring (vành nghiêng) */
function shell(x, y, kind, col, size = 1) {
  if (reduce) return;
  const s = fxScale() * size, shaped = kind === 'heart' || kind === 'star' || kind === 'ring', willow = kind === 'willow';
  const n = Math.round((shaped ? 120 : 190) * (small ? .75 : 1) * Math.min(1, .5 + size * .5));
  const V = (willow ? 340 : shaped ? 430 : 460) * s;
  flashes.push({ x, y, t: 0, r: 150 * s });
  for (const [dx, dy] of shapeDirs(kind, n)) {
    const j = shaped ? 1 : rand(.94, 1.06);
    addSpark(x, y, dx * V * j, dy * V * j, {
      c: Math.random() < (shaped ? .12 : .22) ? 'star' : col, r: rand(1.2, 2.3) * Math.sqrt(s),
      max: willow ? rand(1.8, 2.6) : shaped ? rand(1.5, 1.9) : rand(1.1, 1.9),
      drag: willow ? 1.1 : shaped ? 2.1 : 1.9, grav: willow ? 190 : shaped ? 60 : 120, tw: willow ? .5 : .25
    });
  }
  if (shaped) for (let i = 0; i < 26; i++) { const a = rand(0, 6.283), v = rand(20, 130) * s; addSpark(x, y, Math.cos(a) * v, Math.sin(a) * v, { c: 'star', max: rand(.5, 1), r: 1.1 }); }
}
function launch(x0, y0, x1, y1, done) {
  const side = Math.random() < .5 ? -1 : 1;
  arrows.push({ x0, y0, x1, y1, cx: (x0 + x1) / 2 + side * W * rand(.12, .22), cy: y1 + (y0 - y1) * .3, t: 0, dur: 1.05, done });
}
const arrowAt = (a, u) => { const v = 1 - u; return [v * v * a.x0 + 2 * v * u * a.cx + u * u * a.x1, v * v * a.y0 + 2 * v * u * a.cy + u * u * a.y1]; };

/* Cập nhật mỗi khung hình: vệt sáng bám theo phong bì, tia lửa, quầng chớp, mũi tên */
function updateFx(dt) {
  if (envTrail) { const r = envTrail.getBoundingClientRect(); for (let i = 0; i < 3; i++) addSpark(r.left + r.width / 2 + rand(-12, 12), r.top + r.height / 2 + rand(-12, 12), rand(-40, 40), rand(-40, 40), { max: rand(.4, .9), r: rand(.9, 2), c: Math.random() < .7 ? 'gold' : 'star', grav: 200 }); }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life += dt;
    if (s.life > s.max) { sparks.splice(i, 1); continue; }
    const k = Math.exp(-s.drag * dt);
    s.px = s.x; s.py = s.y; s.vx *= k; s.vy = s.vy * k + s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt;
  }
  for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt; if (flashes[i].t > .38) flashes.splice(i, 1); }
  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i]; a.t += dt / a.dur;
    if (a.t >= 1) { arrows.splice(i, 1); a.done(); continue; }
    const [hx, hy] = arrowAt(a, 1 - Math.pow(1 - a.t, 2.2));
    for (let k = 0; k < 2; k++) addSpark(hx, hy, rand(-45, 45), rand(-20, 70), { max: rand(.35, .8), r: rand(.9, 1.7), c: Math.random() < .7 ? 'gold' : 'star', grav: 90 });
  }
}

function fadeFx(dt) { fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = `rgba(0,0,0,${Math.min(.5, dt * 11)})`; fx.fillRect(0, 0, W, H); fx.globalCompositeOperation = 'source-over'; }
function drawFx(dt) {
  if (!sparks.length && !arrows.length && !flashes.length) {
    if (fxLive) { fxIdle += dt; if (fxIdle > .7) { fx.clearRect(0, 0, W, H); fxLive = false; } else fadeFx(dt); }
    return;
  }
  fxLive = true; fxIdle = 0; fadeFx(dt);
  fx.globalCompositeOperation = pal.add ? 'lighter' : 'source-over';
  for (const f of flashes) {
    const k = f.t / .38, r = f.r * (.35 + .65 * k), g = fx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
    g.addColorStop(0, `rgba(${pal.head},${.13 * (1 - k)})`); g.addColorStop(1, `rgba(${pal.gold},0)`);   /* vẽ chồng nhiều khung hình nên để rất nhạt */
    fx.fillStyle = g; fx.beginPath(); fx.arc(f.x, f.y, r, 0, 6.283); fx.fill();
  }
  fx.lineCap = 'round';
  for (const s of sparks) {
    const u = s.life / s.max; let a = u < .7 ? 1 : (1 - u) / .3;
    if (s.tw && u > .5) a *= .45 + .55 * Math.random();
    fx.strokeStyle = `rgba(${pal[s.c]},${a})`; fx.lineWidth = s.r * (1 - u * .5);
    fx.beginPath(); fx.moveTo(s.px, s.py); fx.lineTo(s.x, s.y); fx.stroke();
  }
  for (const a of arrows) {
    const e = 1 - Math.pow(1 - clamp(a.t, 0, 1), 2.2), [hx, hy] = arrowAt(a, e), [qx, qy] = arrowAt(a, Math.max(0, e - .03));
    const an = Math.atan2(hy - qy, hx - qx) || -1.57;
    fx.save(); fx.translate(hx, hy); fx.rotate(an);
    fx.shadowColor = `rgba(${pal.gold},1)`; fx.shadowBlur = 16;
    fx.strokeStyle = `rgba(${pal.gold},1)`; fx.lineWidth = 2.4;
    fx.beginPath(); fx.moveTo(-44, 0); fx.lineTo(0, 0); fx.moveTo(-44, 0); fx.lineTo(-52, -6); fx.moveTo(-44, 0); fx.lineTo(-52, 6); fx.moveTo(-38, 0); fx.lineTo(-46, -6); fx.moveTo(-38, 0); fx.lineTo(-46, 6); fx.stroke();
    fx.fillStyle = `rgba(${pal.head},1)`; fx.beginPath(); fx.moveTo(11, 0); fx.lineTo(-5, -6); fx.lineTo(-1, 0); fx.lineTo(-5, 6); fx.closePath(); fx.fill();
    fx.restore();
  }
  fx.globalCompositeOperation = 'source-over';
}
