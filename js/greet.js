'use strict';

const greetText = $('#greetText'), greetBox = $('#greetBox');
const SHOW = [['peony', 'accent', 'ring', 'rose'], ['star', 'cream', 'ring', 'lilac'], ['willow', 'cream', 'peony', 'rose'], ['ring', 'accent', 'peony', 'ember'], ['willow', 'cream', 'star', 'rose']];
let greetIdx = -1, greetSeq = 0;
function showGreet(text) {
  greetText.replaceChildren(); words(greetText, text);
  greetText.classList.remove('on'); void greetText.offsetWidth; greetText.classList.add('on');
  const my = greetSeq; setTimeout(() => { if (my === greetSeq) greetBox.classList.add('ready'); }, reduce ? 0 : 1100);
}
function fireGreet(from) {
  const my = ++greetSeq;
  greetIdx = (greetIdx + 1) % CONFIG.wishes.length; const text = CONFIG.wishes[greetIdx];
  greetText.classList.remove('on'); greetBox.classList.remove('ready');
  if (reduce) return showGreet(text);
  const r = from.getBoundingClientRect(), x1 = W * rand(.38, .62), y1 = H * rand(.17, .25);
  launch(r.left + r.width / 2, r.top + r.height / 2, x1, y1, () => {
    if (my !== greetSeq || scene !== 'greet') return;
    const [k1, c1, k2, c2] = SHOW[greetIdx % SHOW.length], side = x1 > W / 2 ? -1 : 1;
    shell(x1, y1, k1, c1, 1);
    setTimeout(() => { if (scene === 'greet') shell(x1 + side * W * rand(.17, .26), y1 + H * rand(-.03, .08), k2, c2, .72); }, 430);
    setTimeout(() => { if (scene === 'greet') shell(x1 - side * W * rand(.15, .24), y1 + H * rand(.02, .1), 'peony', 'star', .5); }, 820);
    showGreet(text);
  });
}
onLeave.greet = () => { greetSeq++; };
$('#greetBtn').addEventListener('click', e => {
  const from = e.currentTarget, go = enter('greet');
  if (go) go.then(() => { if (scene !== 'greet') return; fireGreet(from); $('.close', OV.greet).focus({ preventScroll: true }); });
});
$('#greetMore').addEventListener('click', e => fireGreet(e.currentTarget));
