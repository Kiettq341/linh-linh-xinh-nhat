'use strict';

const slip = $('#slip'), wishIn = $('#wishIn'), ball = $('#shellBall'), mortar = $('#mortar');
const fireBtn = $('#fireBtn'), editBtn = $('#editBtn'), againBtn = $('#againBtn'), skyWish = $('#skyWish');
let wishSeq = 0, wishText = '';
const REPLY = String(CONFIG.wishReply || '').trim();     /* dòng chữ hiện ra sau khi pháo nổ */

/* ---------- Gửi điều ước về email ---------- */
const MAIL = CONFIG.mail || {}, mailOn = !!(MAIL.key || MAIL.endpoint), QUEUE = 'linh-wish-queue';
$('#slipNote').hidden = !mailOn;
const readQueue = () => { try { return JSON.parse(localStorage.getItem(QUEUE)) || []; } catch (e) { return []; } };
const saveQueue = q => { try { localStorage.setItem(QUEUE, JSON.stringify(q.slice(-20))); } catch (e) {} };
function flushQueue() {                        /* gửi lần lượt những điều ước còn chờ; gửi được cái nào thì xóa cái đó */
  if (!mailOn) return;
  for (const item of readQueue()) {
    const data = { subject: 'Điều ước mới từ trang sinh nhật của ' + CONFIG.name, from_name: 'Trang sinh nhật ' + CONFIG.name, message: item.text, 'Viết lúc': item.at };
    if (MAIL.key) data.access_key = MAIL.key;
    fetch(MAIL.endpoint || 'https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(r => { if (r.ok) saveQueue(readQueue().filter(x => x.id !== item.id)); }).catch(() => {});
  }
}
function sendWish(text) {
  if (!mailOn) return;
  const q = readQueue(); q.push({ id: Date.now() + '-' + Math.round(rand(0, 1e6)), text, at: new Date().toLocaleString('vi-VN') });
  saveQueue(q); flushQueue();
}
flushQueue();

/* ---------- Các bước ---------- */
function wishReset(keepText) {
  wishSeq++;
  OV.wish.classList.remove('loaded', 'armed', 'fired');
  ball.classList.remove('drop'); mortar.classList.remove('gulp', 'kick'); slip.classList.remove('shake');
  fireBtn.hidden = editBtn.hidden = againBtn.hidden = true;
  skyWish.classList.remove('on'); skyWish.replaceChildren();
  if (!keepText) wishIn.value = '';
}

/* Nạp: mảnh giấy biến hình thành viên pháo rồi rơi vào ống */
slip.addEventListener('submit', async e => {
  e.preventDefault();
  const text = wishIn.value.replace(/\s+/g, ' ').trim();
  if (!text) { slip.classList.remove('shake'); void slip.offsetWidth; slip.classList.add('shake'); return wishIn.focus(); }
  wishText = text; wishIn.blur(); const my = ++wishSeq;
  await morph(() => OV.wish.classList.add('loaded'), [[slip, ball, 'wish-shell']]);
  if (my !== wishSeq) return;
  await wait(reduce ? 0 : 240); if (my !== wishSeq) return;
  ball.classList.add('drop');
  await wait(reduce ? 0 : 560); if (my !== wishSeq) return;
  mortar.classList.add('gulp');
  const m = mortar.getBoundingClientRect(); puff(m.left + m.width / 2, m.top + 8, 18, .5);
  OV.wish.classList.add('armed'); fireBtn.hidden = editBtn.hidden = false; fireBtn.focus({ preventScroll: true });
});

/* Viên pháo bay lên: một đầu sáng kéo theo vệt tia lửa, hơi lắc lư rồi thẳng dần */
function flyShell(x0, y0, x1, y1, dur) {
  return new Promise(done => {
    const t0 = performance.now(), sway = rand(-1, 1) * 26;
    (function tickShell(now) {
      const k = clamp((now - t0) / (dur * 1000), 0, 1), e = 1 - Math.pow(1 - k, 2.2);
      const x = x0 + (x1 - x0) * e + Math.sin(k * 9) * sway * (1 - k), y = y0 + (y1 - y0) * e;
      for (let i = 0; i < 3; i++) addSpark(x + rand(-2, 2), y + rand(-2, 2), rand(-26, 26), rand(30, 130), { c: i ? 'cream' : 'head', max: rand(.35, .8), r: rand(1.4, 2.8), grav: 120 });
      if (k < 1) requestAnimationFrame(tickShell); else done();
    })(t0);
  });
}
/* Một tràng pháo hoa: quả lớn ở giữa, rồi các quả nhỏ nổ lan sang hai bên */
function salvo(x, y, my) {
  flash('hit', x, y);
  const list = [[0, 0, 0, 'peony', 'accent', 1.2], [160, 0, 0, 'ring', 'cream', .9], [420, -.24, .06, 'willow', 'cream', .8], [640, .25, .03, 'star', 'rose', .8],
    [900, -.1, -.07, 'peony', 'lilac', .62], [1150, .13, .1, 'ring', 'ember', .62], [1500, -.3, -.02, 'star', 'cream', .55], [1750, .31, -.05, 'willow', 'accent', .6]];
  for (const [ms, dx, dy, kind, col, size] of list) setTimeout(() => { if (my === wishSeq && scene === 'wish') shell(x + dx * W, y + dy * H, kind, col, size); }, ms);
}
function showSkyWish(text, my) {
  const say = REPLY || '“' + text + '”';
  skyWish.replaceChildren(); words(skyWish, say);
  skyWish.classList.toggle('long', say.length > 90);       /* câu dài thì chữ nhỏ lại cho gọn */
  void skyWish.offsetWidth; skyWish.classList.add('on');
  const wait2 = Math.max(1700, say.split(/\s+/).length * 75 + 700);   /* chờ chữ hiện hết rồi mới đưa nút ước thêm ra */
  setTimeout(() => { if (my === wishSeq && scene === 'wish') { againBtn.hidden = false; againBtn.focus({ preventScroll: true }); } }, reduce ? 0 : wait2);
}

/* Bắn */
fireBtn.addEventListener('click', async () => {
  if (!OV.wish.classList.contains('armed')) return;
  const my = ++wishSeq, text = wishText;
  OV.wish.classList.remove('armed'); OV.wish.classList.add('fired'); fireBtn.hidden = editBtn.hidden = true;
  sendWish(text);
  if (reduce) return showSkyWish(text, my);
  const m = mortar.getBoundingClientRect(), x0 = m.left + m.width / 2, y0 = m.top + m.height * .1;
  for (let i = 0; i < 14; i++) addSpark(x0 + rand(-.5, .5) * m.width, m.bottom - 6, rand(-60, 60), rand(-90, -20), { c: 'cream', max: rand(.3, .6), r: rand(.8, 1.6), grav: 200 });   /* ngòi nổ xẹt lửa dưới chân ống */
  await wait(380); if (my !== wishSeq) return;
  mortar.classList.remove('gulp'); void mortar.offsetWidth; mortar.classList.add('kick');                                                                                        /* ống pháo giật lùi, lửa và khói phụt ra */
  for (let i = 0; i < 46; i++) { const a = -1.5708 + rand(-.55, .55), v = rand(120, 520); addSpark(x0, y0, Math.cos(a) * v, Math.sin(a) * v, { c: Math.random() < .5 ? 'cream' : 'accent', max: rand(.4, .9), r: rand(1, 2.2), grav: 380, drag: 2.2 }); }
  for (let i = 0; i < 18; i++) addSpark(x0 + rand(-20, 20), y0 + rand(-6, 10), rand(-90, 90), rand(-50, 10), { c: 'star', max: rand(.8, 1.5), r: rand(1.4, 2.6), grav: -30, drag: 2.4 });
  try { navigator.vibrate && navigator.vibrate(25); } catch (e) {}
  const x1 = W / 2 + rand(-.05, .05) * W, y1 = H * (small ? .25 : .27);
  await flyShell(x0, y0, x1, y1, .95); if (my !== wishSeq || scene !== 'wish') return;
  salvo(x1, y1, my);
  await wait(650); if (my !== wishSeq) return;
  showSkyWish(text, my);
});
editBtn.addEventListener('click', () => { wishReset(true); wishIn.focus({ preventScroll: true }); });
againBtn.addEventListener('click', () => { wishReset(false); if (!small) wishIn.focus({ preventScroll: true }); });

/* Mở: ô Điều ước biến hình thành mảnh giấy. Đóng: mảnh giấy (nếu còn) biến hình ngược về ô */
$('#wishBtn').addEventListener('click', e => {
  const go = enter('wish', e.currentTarget, slip, () => wishReset(true));
  if (go) go.then(() => { if (scene === 'wish' && !small) wishIn.focus({ preventScroll: true }); });
});
onLeave.wish = () => { wishSeq++; return OV.wish.classList.contains('loaded') ? null : slip; };
