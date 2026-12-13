'use strict';

const gate = $('#gate'), gcv = $('#gateCv'), gx = gcv.getContext('2d'), gateTip = $('#gateTip'), holdBtn = $('#hold');
const HOLD_S = 2.4;                              /* số giây cần giữ */
const hold = { on: false, p: 0, down: false, auto: false, done: false, burst: 0, t: 0, cx: 0, cy: 0, R: 80, rips: [], dust: [] };

function gateLayout() {
  fitCanvas(gcv, gx);
  hold.cx = W / 2; hold.cy = H * .5; hold.R = clamp(Math.min(W, H) * .2, 64, 150);
  gate.style.setProperty('--hold', Math.round(hold.R * 3.3) + 'px');
}
function seedDust(p, far) {
  const reach = Math.hypot(W, H) * .6;
  p.a = rand(0, 6.283); p.d = rand(hold.R * (far ? 2.4 : 1.2), reach); p.v = rand(.5, 1.5); p.s = rand(.7, 1.9);
  p.c = Math.random() < .3 ? 'cream' : Math.random() < .5 ? 'accent' : 'star';
}
function gateStart() {
  gate.hidden = false; hold.on = true; gateLayout();
  hold.dust = Array.from({ length: small ? 80 : 130 }, () => { const p = {}; seedDust(p, false); return p; });
}
function holdDown(auto) {
  if (hold.done) return;
  if (auto) hold.auto = true; else hold.down = true;
  hold.rips.push(0); gate.classList.add('holding'); gateTip.textContent = 'Giữ nguyên nhé';
}
function holdUp() {
  if (hold.done || !hold.down) return;
  hold.down = false;
  if (!hold.auto) { gate.classList.remove('holding'); gateTip.textContent = hold.p > .12 ? 'Giữ lâu thêm chút nữa' : 'Chạm và giữ'; }
}

function updateGate(dt) {
  const h = hold; h.t += dt;
  if (h.done) h.burst += dt;
  else {
    h.p = clamp(h.p + (h.down || h.auto ? dt / HOLD_S : -dt / (HOLD_S * .5)), 0, 1);
    if (h.p >= 1) { h.done = true; h.burst = 0; try { navigator.vibrate && navigator.vibrate(18); } catch (e) {} startShow(); }
  }
  for (let i = h.rips.length - 1; i >= 0; i--) { h.rips[i] += dt; if (h.rips[i] > .9) h.rips.splice(i, 1); }
  const pull = 26 + 620 * Math.pow(h.p, 1.6);
  for (const p of h.dust) {
    if (h.done) { p.d += (500 + 900 * p.v) * dt; continue; }         /* đủ rồi: bụi sao tung ra ngoài */
    p.d -= pull * p.v * dt; p.a += dt * (.05 + .5 * h.p) * p.v;        /* đang giữ: bị hút vào và xoáy dần */
    if (p.d < h.R * .22) seedDust(p, true);
  }
}

function drawGate() {
  const h = hold, { cx, cy, R, p, t } = h, A = (c, a) => `rgba(${pal[c]},${a})`;
  gx.clearRect(0, 0, W, H);
  gx.save();
  if (pal.add) gx.globalCompositeOperation = 'lighter';
  const fade = h.done ? Math.max(0, 1 - h.burst / .55) : 1;

  let g = gx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.6);          /* quầng sáng quanh vòng sao */
  g.addColorStop(0, A('accent', (.16 + .3 * p) * fade)); g.addColorStop(.45, A('accent', (.05 + .1 * p) * fade)); g.addColorStop(1, A('accent', 0));
  gx.fillStyle = g; gx.beginPath(); gx.arc(cx, cy, R * 2.6, 0, 6.283); gx.fill();

  gx.lineCap = 'round';                                                   /* bụi sao */
  for (const d of h.dust) {
    const len = (5 + 70 * p * d.v) * (h.done ? 1.6 : 1), ca = Math.cos(d.a), sa = Math.sin(d.a);
    const a = (.16 + .7 * p) * clamp((d.d - R * .2) / (R * .9), 0, 1) * (h.done ? Math.max(0, 1 - h.burst / .7) : 1);
    if (a <= .01) continue;
    gx.strokeStyle = A(d.c, a); gx.lineWidth = d.s;
    gx.beginPath(); gx.moveTo(cx + ca * d.d, cy + sa * d.d); gx.lineTo(cx + ca * (d.d + len), cy + sa * (d.d + len)); gx.stroke();
  }

  if (fade > 0) {
    const sc = h.done ? 1 + Math.min(1, h.burst / .7) * 1.4 : 1;
    gx.translate(cx, cy); gx.scale(sc, sc);
    gx.lineWidth = 1;                                                     /* bốn tia sáng mảnh toả từ tâm, dài ra khi giữ */
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5708 + t * .04, r0 = R * 1.75, r1 = R * (2.05 + .9 * p), ca = Math.cos(a), sa = Math.sin(a), lg = gx.createLinearGradient(ca * r0, sa * r0, ca * r1, sa * r1);
      lg.addColorStop(0, A('cream', (.35 + .5 * p) * fade)); lg.addColorStop(1, A('cream', 0));
      gx.strokeStyle = lg; gx.beginPath(); gx.moveTo(ca * r0, sa * r0); gx.lineTo(ca * r1, sa * r1); gx.stroke();
    }
    gx.strokeStyle = A('accent', .16 * fade);                             /* vành xa nhất với mười hai chấm sao */
    gx.beginPath(); gx.arc(0, 0, R * 2.05, 0, 6.283); gx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - t * .03; gx.fillStyle = A(i % 3 ? 'accent' : 'cream', (i % 3 ? .5 : .9) * fade); gx.beginPath(); gx.arc(Math.cos(a) * R * 2.05, Math.sin(a) * R * 2.05, i % 3 ? 1.4 : 2.4, 0, 6.283); gx.fill(); }
    gx.strokeStyle = A('accent', .3 * fade);                              /* vành có vạch chia như mặt đồng hồ sao */
    gx.beginPath(); gx.arc(0, 0, R * 1.62, 0, 6.283); gx.stroke();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 6.283 + t * .04, big = i % 5 === 0, r1 = R * 1.62 - (big ? 10 : 5), ca = Math.cos(a), sa = Math.sin(a);
      gx.strokeStyle = A(big ? 'cream' : 'accent', (big ? .7 : .35) * fade);
      gx.beginPath(); gx.moveTo(ca * r1, sa * r1); gx.lineTo(ca * (R * 1.62 - 1), sa * (R * 1.62 - 1)); gx.stroke();
    }
    gx.save(); gx.rotate(-t * .12);                                       /* vòng chấm quay ngược, có một hành tinh nhỏ */
    gx.setLineDash([2, 9]); gx.strokeStyle = A('accent', .5 * fade); gx.beginPath(); gx.arc(0, 0, R * 1.3, 0, 6.283); gx.stroke(); gx.setLineDash([]);
    gx.fillStyle = A('cream', .95 * fade); gx.beginPath(); gx.arc(R * 1.3, 0, 2.6, 0, 6.283); gx.fill();
    gx.restore();
    gx.strokeStyle = A('accent', .2 * fade); gx.lineWidth = 2.5;          /* rãnh, rồi cung tiến độ chạy từ đỉnh theo chiều kim đồng hồ */
    gx.beginPath(); gx.arc(0, 0, R, 0, 6.283); gx.stroke();
    if (p > 0) {
      const a1 = -1.5708 + 6.283 * p;
      if (pal.add) { gx.shadowColor = A('accent', 1); gx.shadowBlur = 16; }
      gx.strokeStyle = A('cream', fade); gx.lineWidth = 4; gx.beginPath(); gx.arc(0, 0, R, -1.5708, a1); gx.stroke();
      gx.fillStyle = A('head', fade); gx.beginPath(); gx.arc(Math.cos(a1) * R, Math.sin(a1) * R, 5.5, 0, 6.283); gx.fill();
      gx.shadowBlur = 0;
    }
    for (const r of h.rips) {                                             /* gợn sóng mỗi lần chạm */
      const k = r / .9; gx.strokeStyle = A('cream', .5 * (1 - k) * fade); gx.lineWidth = 1.5;
      gx.beginPath(); gx.arc(0, 0, R * (1 + k * 1.1), 0, 6.283); gx.stroke();
    }
    const rs = R * (.3 + .22 * p) * (1 + .05 * Math.sin(t * 2.6)), q = rs * .16;   /* ngôi sao bốn cánh ở tâm, lớn dần khi giữ */
    gx.rotate(t * .25 + p * 1.5708);
    if (pal.add) { gx.shadowColor = A('accent', 1); gx.shadowBlur = 22 + 30 * p; }
    gx.fillStyle = A('head', (.82 + .18 * p) * fade);
    gx.beginPath(); gx.moveTo(0, -rs); gx.quadraticCurveTo(q, -q, rs, 0); gx.quadraticCurveTo(q, q, 0, rs); gx.quadraticCurveTo(-q, q, -rs, 0); gx.quadraticCurveTo(-q, -q, 0, -rs); gx.fill();
    gx.shadowBlur = 0;
  }
  gx.restore();

  if (h.done && h.burst < 1.1) {                                          /* đủ thời gian: quầng sáng lan ra khắp màn hình */
    const k = h.burst / 1.1, r = R + Math.hypot(W, H) * .75 * (1 - Math.pow(1 - k, 3));
    gx.save(); if (pal.add) gx.globalCompositeOperation = 'lighter';
    g = gx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, A('head', .85 * (1 - k))); g.addColorStop(.5, A('accent', .35 * (1 - k))); g.addColorStop(1, A('accent', 0));
    gx.fillStyle = g; gx.beginPath(); gx.arc(cx, cy, r, 0, 6.283); gx.fill();
    gx.strokeStyle = A('cream', .8 * (1 - k)); gx.lineWidth = 2; gx.beginPath(); gx.arc(cx, cy, r * .82, 0, 6.283); gx.stroke();
    gx.restore();
  }
}

holdBtn.addEventListener('pointerdown', e => {
  if (e.button || reduce) return;
  e.preventDefault(); try { holdBtn.setPointerCapture(e.pointerId); } catch (err) {}
  music.unlock(); holdDown(false);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) holdBtn.addEventListener(type, () => { music.unlock(); holdUp(); });
holdBtn.addEventListener('click', e => {                 /* máy tắt chuyển động: chạm là vào. Bàn phím hay trình đọc màn hình: trang tự giữ giúp */
  music.unlock();
  if (reduce) return startShow();
  if (!e.detail) holdDown(true);
});
gate.addEventListener('contextmenu', e => e.preventDefault());
