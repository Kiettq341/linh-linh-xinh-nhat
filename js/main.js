/* =====================================================================
   main.js · Điều phối và khởi động
   Bàn phím, chạm nền, đổi cỡ màn hình, vòng lặp vẽ, và các bước khởi động. Phải nạp sau cùng.
   ===================================================================== */
'use strict';

addEventListener('keydown', e => {
  if (phase === 'gate') { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); gate.click(); } return; }
  if (e.key === 'Escape' && (phase === 'shower' || phase === 'name')) return reveal();
  if (!scene) return;
  if (scene === 'gal') {
    if (e.key === 'ArrowRight') { e.preventDefault(); return go(aim + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); return go(aim - 1); }
    if (e.key === 'Home') { e.preventDefault(); return go(0); }
    if (e.key === 'End') { e.preventDefault(); return go(shots.length - 1); }
    if (e.key === ' ' && shots[cur].video && !e.target.closest('button')) { e.preventDefault(); return togglePlay(shots[cur].video); }
    if (e.key === 'Escape' && isFull()) return setFull(false);
  }
  if (e.key === 'Escape') leave();
});
page.addEventListener('pointerdown', e => { if (!e.target.closest('button')) puff(e.clientX, e.clientY, 10, .5); });
addEventListener('resize', () => { resize(); if (scene === 'gal') { measure(); go(cur, true); askLayout(); } });

/* Màn hình đổi cỡ: cập nhật W, H rồi chỉnh lại hai canvas */
function resize() {
  W = window.innerWidth; H = window.innerHeight; small = W < 640;
  fitCanvas(sky, ctx); fitCanvas(fxc, fx);
  starCount = clamp(Math.round(W * H / 5000), 80, STARS.length);
  if (reduce) drawSky(0);
}

/* Vòng lặp vẽ: chạy mỗi khung hình */
let last = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  updateSky(dt); updateFx(dt);
  drawSky(now / 1000); drawFx(dt);
  requestAnimationFrame(loop);
}

/* Khởi động */
try { if (localStorage.getItem('linh-sky') === 'dawn') setSky('dawn'); } catch (e) {}
resize();
page.inert = true; gate.hidden = false;
if (reduce) drawSky(0); else { last = performance.now(); requestAnimationFrame(loop); }
