/* =====================================================================
   intro.js · Màn mở đầu
   Chạm để mở (bật nhạc, bắt đầu mưa sao băng), nút bỏ qua, và hàm reveal() hiện trang chính.
   ===================================================================== */
'use strict';

const gate = $('#gate'), skipBtn = $('#skipBtn');
function openGate() {
  gate.classList.add('out'); setTimeout(() => { gate.hidden = true; }, reduce ? 0 : 950);
  music.start();                             /* nhạc bật sẵn: trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên */
  if (reduce) return reveal();
  phase = 'shower'; pt = 0; acc = 0; skipBtn.hidden = false;
}
function reveal() {
  if (phase === 'live') return;
  phase = 'live'; skipBtn.hidden = true; ambientIn = 3;
  if (dust.length) { dissolve = 0; for (const p of dust) { p.vx = rand(-26, 26); p.vy = rand(-42, 8); } }
  root.classList.remove('intro'); page.inert = false;
  if (!reduce) { root.classList.add('entered'); setTimeout(() => root.classList.remove('entered'), 3400); }
  setTimeout(birthdayCheer, 1800);
}
gate.addEventListener('click', openGate, { once: true });
skipBtn.addEventListener('click', reveal);
