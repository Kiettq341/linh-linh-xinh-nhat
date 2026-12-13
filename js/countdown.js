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
    const cell = (n, label) => `<span class="c"><b>${n}</b><i>${label}</i></span>`;
    html = cell(pad(d), 'ngày') + cell(pad(Math.floor(s / 3600)), 'giờ') + cell(pad(Math.floor(s % 3600 / 60)), 'phút') + cell(pad(s % 60), 'giây');
  }
  if (html !== lastCount) { lastCount = html; countEl.innerHTML = html; countEl.classList.toggle('today', isBirthday); }
}
function birthdayCheer() {
  if (!isBirthday || cheered || reduce) return; cheered = true;
  [[.28, .3, 'peony', 'accent'], [.72, .24, 'ring', 'rose'], [.5, .2, 'star', 'cream'], [.2, .2, 'ring', 'lilac'], [.8, .34, 'willow', 'cream']]
    .forEach(([x, y, k, c], i) => setTimeout(() => shell(W * x, H * y, k, c, .9), i * 520));
}

tick(); setInterval(tick, 1000);
