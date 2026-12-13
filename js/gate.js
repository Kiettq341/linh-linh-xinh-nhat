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
  hold.dust = Array.from({ length: small ? 70 : 130 }, () => { const p = {}; seedDust(p, false); return p; });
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
  if (h.p !== h.shown) { h.shown = h.p; gate.style.setProperty('--p', h.p.toFixed(3)); }   /* quầng sáng sau vòng sao đậm dần theo tiến độ */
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

function drawGate() {                          /* không dùng bóng mờ của canvas (rất nặng trên điện thoại): quầng sáng là các dải màu chuyển */
  const h = hold, { cx, cy, R, p, t } = h, A = (c, a) => `rgba(${pal[c]},${a})`;
  gx.clearRect(0, 0, W, H);
  gx.save();
  if (pal.add) gx.globalCompositeOperation = 'lighter';
  const fade = h.done ? Math.max(0, 1 - h.burst / .55) : 1;

  let g;                                                                  /* (quầng sáng lớn quanh vòng sao là lớp .gate::before trong css/intro.css, không vẽ ở đây) */
  gx.lineCap = 'round'; gx.lineWidth = 1.3;                               /* bụi sao: gộp theo màu và ba mức đậm nhạt, mỗi nhóm chỉ một nét vẽ */
  const dustA = (.16 + .7 * p) * (h.done ? Math.max(0, 1 - h.burst / .7) : 1), nd = lite ? h.dust.length >> 1 : h.dust.length;
  for (const col of ['star', 'accent', 'cream']) {
    gx.strokeStyle = `rgb(${pal[col]})`;
    for (let lv = 0; lv < 3; lv++) {
      let any = false; gx.beginPath();
      for (let i = 0; i < nd; i++) {
        const d = h.dust[i]; if (d.c !== col) continue;
        const near = clamp((d.d - R * .2) / (R * .9), 0, 1); if (near <= .03 || (near >= .8 ? 2 : near >= .4 ? 1 : 0) !== lv) continue;
        const len = (5 + 70 * p * d.v) * (h.done ? 1.6 : 1), ca = Math.cos(d.a), sa = Math.sin(d.a);
        gx.moveTo(cx + ca * d.d, cy + sa * d.d); gx.lineTo(cx + ca * (d.d + len), cy + sa * (d.d + len)); any = true;
      }
      if (any) { gx.globalAlpha = dustA * [.3, .62, 1][lv]; gx.stroke(); }
    }
  }
  gx.globalAlpha = 1;

  if (fade > 0) {
    const sc = h.done ? 1 + Math.min(1, h.burst / .7) * 1.4 : 1, R1 = R * 1.62, R2 = R * 2.05;
    gx.translate(cx, cy); gx.scale(sc, sc);
    gx.lineWidth = 1;                                                     /* bốn tia sáng mảnh toả từ tâm, dài ra khi giữ */
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5708 + t * .04, r0 = R * 1.75, r1 = R * (2.05 + .9 * p), ca = Math.cos(a), sa = Math.sin(a), lg = gx.createLinearGradient(ca * r0, sa * r0, ca * r1, sa * r1);
      lg.addColorStop(0, A('cream', (.35 + .5 * p) * fade)); lg.addColorStop(1, A('cream', 0));
      gx.strokeStyle = lg; gx.beginPath(); gx.moveTo(ca * r0, sa * r0); gx.lineTo(ca * r1, sa * r1); gx.stroke();
    }
    gx.strokeStyle = A('accent', .16 * fade);                             /* vành xa nhất với mười hai chấm sao */
    gx.beginPath(); gx.arc(0, 0, R2, 0, 6.283); gx.stroke();
    for (const big of [false, true]) {
      gx.fillStyle = A(big ? 'cream' : 'accent', (big ? .9 : .5) * fade); gx.beginPath();
      for (let i = 0; i < 12; i++) { if ((i % 3 === 0) !== big) continue; const a = i / 12 * 6.283 - t * .03, x = Math.cos(a) * R2, y = Math.sin(a) * R2, r = big ? 2.4 : 1.4; gx.moveTo(x + r, y); gx.arc(x, y, r, 0, 6.283); }
      gx.fill();
    }
    gx.strokeStyle = A('accent', .3 * fade);                              /* vành có vạch chia như mặt đồng hồ sao: vạch nhỏ một nét, vạch lớn một nét */
    gx.beginPath(); gx.arc(0, 0, R1, 0, 6.283); gx.stroke();
    for (const big of [false, true]) {
      gx.strokeStyle = A(big ? 'cream' : 'accent', (big ? .7 : .35) * fade); gx.beginPath();
      for (let i = 0; i < 60; i++) { if ((i % 5 === 0) !== big) continue; const a = i / 60 * 6.283 + t * .04, r1 = R1 - (big ? 10 : 5), ca = Math.cos(a), sa = Math.sin(a); gx.moveTo(ca * r1, sa * r1); gx.lineTo(ca * (R1 - 1), sa * (R1 - 1)); }
      gx.stroke();
    }
    gx.save(); gx.rotate(-t * .12);                                       /* vòng chấm quay ngược, có một hành tinh nhỏ */
    gx.setLineDash([2, 9]); gx.strokeStyle = A('accent', .5 * fade); gx.beginPath(); gx.arc(0, 0, R * 1.3, 0, 6.283); gx.stroke(); gx.setLineDash([]);
    gx.fillStyle = A('cream', .95 * fade); gx.beginPath(); gx.arc(R * 1.3, 0, 2.6, 0, 6.283); gx.fill();
    gx.restore();
    gx.strokeStyle = A('accent', .2 * fade); gx.lineWidth = 2.5;          /* rãnh, rồi cung tiến độ chạy từ đỉnh theo chiều kim đồng hồ */
    gx.beginPath(); gx.arc(0, 0, R, 0, 6.283); gx.stroke();
    if (p > 0) {
      const a1 = -1.5708 + 6.283 * p, hx = Math.cos(a1) * R, hy = Math.sin(a1) * R;
      gx.strokeStyle = A('accent', .3 * fade); gx.lineWidth = 11; gx.beginPath(); gx.arc(0, 0, R, -1.5708, a1); gx.stroke();     /* quầng sáng của cung */
      gx.strokeStyle = A('cream', fade); gx.lineWidth = 4; gx.beginPath(); gx.arc(0, 0, R, -1.5708, a1); gx.stroke();
      gx.fillStyle = A('accent', .4 * fade); gx.beginPath(); gx.arc(hx, hy, 11, 0, 6.283); gx.fill();
      gx.fillStyle = A('head', fade); gx.beginPath(); gx.arc(hx, hy, 5.5, 0, 6.283); gx.fill();
    }
    gx.lineWidth = 1.5;
    for (const r of h.rips) {                                             /* gợn sóng mỗi lần chạm */
      const k = r / .9; gx.strokeStyle = A('cream', .5 * (1 - k) * fade);
      gx.beginPath(); gx.arc(0, 0, R * (1 + k * 1.1), 0, 6.283); gx.stroke();
    }
    const rs = R * (.3 + .22 * p) * (1 + .05 * Math.sin(t * 2.6)), q = rs * .16;   /* ngôi sao bốn cánh ở tâm, lớn dần khi giữ */
    g = gx.createRadialGradient(0, 0, 0, 0, 0, rs * 2.3);
    g.addColorStop(0, A('accent', (.55 + .35 * p) * fade)); g.addColorStop(.5, A('accent', (.16 + .2 * p) * fade)); g.addColorStop(1, A('accent', 0));
    gx.fillStyle = g; gx.fillRect(-rs * 2.3, -rs * 2.3, rs * 4.6, rs * 4.6);
    gx.rotate(t * .25 + p * 1.5708);
    gx.fillStyle = A('head', (.82 + .18 * p) * fade);
    gx.beginPath(); gx.moveTo(0, -rs); gx.quadraticCurveTo(q, -q, rs, 0); gx.quadraticCurveTo(q, q, 0, rs); gx.quadraticCurveTo(-q, q, -rs, 0); gx.quadraticCurveTo(-q, -q, 0, -rs); gx.fill();
  }
  gx.restore();

  if (h.done && h.burst < 1.1) {                                          /* đủ thời gian: quầng sáng lan ra khắp màn hình */
    const k = h.burst / 1.1, r = R + Math.hypot(W, H) * .75 * (1 - Math.pow(1 - k, 3));
    gx.save(); if (pal.add) gx.globalCompositeOperation = 'lighter';
    g = gx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, A('head', .85 * (1 - k))); g.addColorStop(.5, A('accent', .35 * (1 - k))); g.addColorStop(1, A('accent', 0));
    gx.fillStyle = g; gx.fillRect(0, 0, W, H);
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
