'use strict';

addEventListener('keydown', e => {
  const press = (e.key === 'Enter' || e.key === ' ') && !e.target.closest('button, textarea, input');
  if (phase === 'gate') {                     /* vòng sao: Enter hoặc phím cách thì trang tự giữ giúp, Esc để bỏ qua */
    if (e.key === 'Escape') return skipBtn.click();
    if (press && !e.repeat) { e.preventDefault(); music.unlock(); if (reduce) startShow(); else holdDown(true); }
    return;
  }
  if (phase === 'rock' && press) { e.preventDefault(); return openRock(); }
  if (e.key === 'Escape' && phase !== 'live') return reveal();
  if (!scene) return;
  if (scene === 'gal' && galKey(e)) return;
  if (e.key === 'Escape') leave();
});

/* Chạm vào khoảng trời trống thì có tia sáng nhỏ */
page.addEventListener('pointerdown', e => { if (!e.target.closest('button')) puff(e.clientX, e.clientY, 10, .5); });

/* Màn hình đổi cỡ: cập nhật W, H rồi chỉnh lại các canvas */
function resize() {
  W = window.innerWidth; H = window.innerHeight; small = W < 640;
  fitCanvas(sky, ctx); fitCanvas(fxc, fx);
  starCount = clamp(Math.round(W * H / 5000), 80, STARS.length); labels.clear();
  if (hold.on) gateLayout();
  if (reduce) { drawSky(0); if (hold.on) drawGate(); }
}
addEventListener('resize', () => { resize(); if (scene === 'gal') galResize(); });

/* Vòng lặp vẽ: chạy mỗi khung hình */
let last = 0, frame = 0, warm = 0, slowT = 0, slowN = 0;
/* Máy vẽ không kịp (trung bình dưới khoảng 42 khung hình mỗi giây trong suốt một giây rưỡi) thì nâng mức nhẹ máy:
   canvas bớt nét, hạt bớt dày. Giây đầu lúc trang còn đang tải thì chưa tính */
function watchSpeed(raw) {
  if (lite >= 2 || raw > .25) return;
  warm += raw; if (warm < 1) return;
  slowT += raw; slowN++;
  if (slowT < 1.5) return;
  const avg = slowT / slowN; slowT = slowN = 0;
  if (avg > .024) { lite++; resize(); }
}
function loop(now) {
  const raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; frame++;
  watchSpeed(raw);
  updateSky(dt); updateFx(dt);
  if (hold.on) updateGate(dt);
  if (wr) writeStep(dt);
  const calm = (small || lite) && !meteors.length && !dust.length && !hero.on && ring.t < 0 && crater.glow < .02 && focus < .02;
  if (!calm || frame & 1) drawSky(now / 1000);            /* trời chỉ có sao lấp lánh và cánh hoa: điện thoại vẽ lại cách một khung hình là đủ mượt */
  drawFx(dt);
  if (hold.on) drawGate();
  requestAnimationFrame(loop);
}

/* Khởi động: mở bằng vòng sao. Máy tắt chuyển động thì chỉ cần chạm một cái */
try { if (localStorage.getItem('linh-sky') === 'dawn') setSky('dawn'); } catch (e) {}
resize();
page.inert = true; skipBtn.hidden = false;
gateStart();
if (reduce) { gateTip.textContent = 'Chạm để mở'; drawSky(0); drawGate(); }
else { last = performance.now(); requestAnimationFrame(loop); }
