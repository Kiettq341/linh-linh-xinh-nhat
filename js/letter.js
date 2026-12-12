/* =====================================================================
   letter.js · Lá thư
   Dựng trang thư từ CONFIG.letter và điều khiển chuỗi chuyển động:
   phong bì bay tới, bẻ dấu sáp, mở nắp, thư trượt ra, nở thành trang giấy, chữ hiện dần.
   ===================================================================== */
'use strict';

const env = $('#env'), seal = $('#seal'), mini = $('#mini'), sheet = $('#sheet'), hint = $('#hint');
let seq = 0;
(function buildLetter() {
  const L = CONFIG.letter;
  sheet.insertAdjacentHTML('beforeend', '<svg class="i sheet-mark" aria-hidden="true"><use href="#sgr"/></svg>');
  const g = mk('p', 'greet'); let i = words(g, L.greeting); sheet.append(g);
  L.paragraphs.forEach(t => { const p = mk('p', 'par'); i = words(p, t, i); sheet.append(p); });
  const s = mk('p', 'signed'); words(s, L.signature, i + 6); sheet.append(s);
  if (L.sample) { const t = mk('span', 'sample'); t.textContent = 'Thư mẫu'; sheet.append(t); }
})();
function resetLetter() {
  env.className = 'env'; seal.className = 'seal'; hint.classList.remove('on');
  sheet.className = 'sheet pre'; sheet.style.cssText = ''; mini.style.visibility = ''; sheet.scrollTop = 0; envTrail = null;
}
onLeave.letter = () => { seq++; envTrail = null; };
async function openLetter() {
  if (!enter('letter')) return;
  resetLetter(); const my = ++seq;
  $('.close', OV.letter).focus({ preventScroll: true });
  if (reduce) { sheet.className = 'sheet on'; return; }
  await wait(260); if (my !== seq) return;
  env.classList.add('in', 'fly'); envTrail = env;            /* phong bì bay tới như một ngôi sao băng */
  await wait(1350); if (my !== seq) return;
  envTrail = null;
  const r = env.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, 46, .8);
  env.classList.remove('fly'); env.classList.add('bob'); hint.classList.add('on');
  seal.focus({ preventScroll: true });
}
async function breakSeal() {
  if (seal.classList.contains('crack')) return;
  const my = seq;
  hint.classList.remove('on'); env.classList.remove('bob');
  const s = seal.getBoundingClientRect(); puff(s.left + s.width / 2, s.top + s.height / 2, 60, .7);
  seal.classList.add('crack');                                 /* dấu sáp vỡ đôi */
  await wait(520); if (my !== seq) return;
  env.classList.add('open');                                   /* nắp phong bì lật lên */
  await wait(760); if (my !== seq) return;
  env.classList.add('rise');                                   /* thư trượt ra */
  await wait(900); if (my !== seq) return;
  const a = mini.getBoundingClientRect(), b = sheet.getBoundingClientRect();   /* thư nhỏ nở thành trang giấy đọc */
  sheet.style.transformOrigin = '0 0'; sheet.style.transition = 'none';
  sheet.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;
  sheet.classList.add('on'); mini.style.visibility = 'hidden';
  void sheet.offsetWidth;
  sheet.style.transition = 'transform 1s cubic-bezier(.2,.9,.2,1)'; sheet.style.transform = 'none';
  env.classList.add('drop');                                   /* phong bì rơi xuống */
  await wait(820); if (my !== seq) return;
  sheet.classList.remove('pre'); sheet.classList.add('write'); /* chữ hiện dần như mực vừa viết */
  $('.close', OV.letter).focus({ preventScroll: true });
}
$('#letterBtn').addEventListener('click', openLetter);
seal.addEventListener('click', breakSeal);
env.addEventListener('click', e => { if (env.classList.contains('bob') && !e.target.closest('.seal')) breakSeal(); });
