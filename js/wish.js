/* =====================================================================
   wish.js · Bắn một điều ước
   Lấy lần lượt từng câu trong CONFIG.wishes, bắn mũi tên, nổ pháo hoa, hiện lời ước.
   ===================================================================== */
'use strict';

const wishText = $('#wishText'), wishBox = $('#wishBox'), constEl = $('#const');
const SHOW = [['peony', 'gold', 'heart', 'rose'], ['star', 'gold', 'ring', 'lilac'], ['heart', 'rose', 'willow', 'gold'], ['ring', 'gold', 'peony', 'ember'], ['willow', 'gold', 'star', 'rose']];
let wishIdx = -1, wishSeq = 0;
function showWish(text) {
  wishText.replaceChildren(); words(wishText, text);
  wishText.classList.remove('on'); void wishText.offsetWidth; wishText.classList.add('on');
  const my = wishSeq; setTimeout(() => { if (my === wishSeq) wishBox.classList.add('ready'); }, reduce ? 0 : 1100);
}
function fireWish(from) {
  const my = ++wishSeq;
  wishIdx = (wishIdx + 1) % CONFIG.wishes.length; const text = CONFIG.wishes[wishIdx];
  wishText.classList.remove('on'); wishBox.classList.remove('ready');
  if (reduce) return showWish(text);
  constEl.classList.remove('fire'); void constEl.offsetWidth; constEl.classList.add('fire');
  const r = from.getBoundingClientRect(), x1 = W * rand(.38, .62), y1 = H * rand(.17, .25);
  launch(r.left + r.width / 2, r.top + r.height / 2, x1, y1, () => {
    if (my !== wishSeq || scene !== 'wish') return;
    const [k1, c1, k2, c2] = SHOW[wishIdx % SHOW.length], side = x1 > W / 2 ? -1 : 1;
    shell(x1, y1, k1, c1, 1);
    setTimeout(() => { if (scene === 'wish') shell(x1 + side * W * rand(.17, .26), y1 + H * rand(-.03, .08), k2, c2, .72); }, 430);
    setTimeout(() => { if (scene === 'wish') shell(x1 - side * W * rand(.15, .24), y1 + H * rand(.02, .1), 'peony', 'star', .5); }, 820);
    showWish(text);
  });
}
onLeave.wish = () => { wishSeq++; };
$('#wishBtn').addEventListener('click', e => { if (!enter('wish')) return; fireWish(e.currentTarget); $('.close', OV.wish).focus({ preventScroll: true }); });
$('#wishMore').addEventListener('click', e => fireWish(e.currentTarget));
