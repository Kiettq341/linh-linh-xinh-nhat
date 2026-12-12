/* =====================================================================
   countdown.js · Đếm ngược
   Dòng "còn … ngày … giờ" tới 20 tháng 12, và pháo hoa tự bắn nếu hôm nay đúng sinh nhật.
   ===================================================================== */
'use strict';

const countEl = $('#count'), pad = n => String(n).padStart(2, '0');
let isBirthday = false, cheered = false, lastCount = '';
function tick() {
  const now = new Date(), y = now.getFullYear();
  isBirthday = now.getMonth() === 11 && now.getDate() === 20;
  let html;
  if (isBirthday) html = 'Hôm nay là ngày của Linh';
  else {
    let target = new Date(y, 11, 20); if (now > target) target = new Date(y + 1, 11, 20);
    let s = Math.max(0, Math.floor((target - now) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    html = `còn<b>${d}</b>ngày<b>${pad(Math.floor(s / 3600))}</b>giờ<b>${pad(Math.floor(s % 3600 / 60))}</b>phút<b>${pad(s % 60)}</b>giây`;
  }
  if (html !== lastCount) { lastCount = html; countEl.innerHTML = html; countEl.classList.toggle('today', isBirthday); }
}
function birthdayCheer() {
  if (!isBirthday || cheered || reduce) return; cheered = true;
  [[.28, .3, 'peony', 'gold'], [.72, .24, 'heart', 'rose'], [.5, .2, 'star', 'gold'], [.2, .2, 'ring', 'lilac'], [.8, .34, 'willow', 'gold']]
    .forEach(([x, y, k, c], i) => setTimeout(() => shell(W * x, H * y, k, c, .9), i * 520));
}

tick(); setInterval(tick, 1000);
