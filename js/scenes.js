'use strict';

let scene = null, lastFocus = null, sceneFrom = null;
const OV = { letter: $('#letterOv'), gal: $('#galOv'), greet: $('#greetOv'), wish: $('#wishOv') }, onLeave = {};
const canMorph = !reduce && typeof document.startViewTransition === 'function';

/* update: hàm đổi trang sang cảnh mới.
   pairs: các cặp [phần tử ở cảnh cũ, phần tử ở cảnh mới, tên]; phần tử mới có thể là một hàm trả về phần tử.
   Trả về Promise, xong khi chuyển cảnh kết thúc. */
function morph(update, pairs = []) {
  if (!canMorph) { update(); return Promise.resolve(); }
  const el = x => typeof x === 'function' ? x() : x, made = [];
  for (const [a, , name] of pairs) if (a) a.style.viewTransitionName = name;
  root.classList.add('vt-scene');
  const done = () => { for (const b of made) b.style.viewTransitionName = ''; root.classList.remove('vt-scene'); };
  try {
    const t = document.startViewTransition(() => {
      for (const [a] of pairs) if (a) a.style.viewTransitionName = '';
      update();
      for (const [, b, name] of pairs) { const n = el(b); if (n) { n.style.viewTransitionName = name; made.push(n); } }
    });
    t.ready.catch(() => {});                   /* chuyển cảnh bị ngắt bởi một chuyển cảnh mới thì bỏ qua, không phải lỗi */
    return t.finished.then(done, done);
  } catch (e) {
    for (const [a] of pairs) if (a) a.style.viewTransitionName = '';
    update(); done(); return Promise.resolve();
  }
}

/* Mở một màn. from: ô vừa bấm; to: vật chính của màn mới (ô bấm sẽ biến hình thành nó);
   onShow: việc cần làm ngay lúc màn hiện ra. Trả về false nếu đang có màn khác mở. */
function enter(name, from, to, onShow) {
  if (scene) return false;
  scene = name; lastFocus = document.activeElement; sceneFrom = from || null;
  const ov = OV[name];
  return morph(() => {
    body.classList.add('scene', 'scene-' + name); page.inert = true;
    ov.hidden = false; if (!canMorph) void ov.offsetWidth; ov.classList.add('show');
    if (onShow) onShow();
  }, from && to ? [[from, to, 'shared']] : []);
}

/* Đóng màn đang mở. onLeave[tên]() dọn dẹp và có thể trả về vật sẽ biến hình ngược về ô đã bấm */
function leave() {
  if (!scene) return;
  const name = scene, ov = OV[name], back = sceneFrom, thing = onLeave[name] ? onLeave[name]() : null;
  scene = null;
  morph(() => {
    body.classList.remove('scene', 'scene-' + name); page.inert = false; ov.classList.remove('show');
    if (canMorph) ov.hidden = true; else setTimeout(() => { if (scene !== name) ov.hidden = true; }, reduce ? 0 : 520);
  }, back && thing ? [[thing, back, 'shared']] : []).then(() => { if (!scene && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); });
}
$$('[data-close]').forEach(b => b.addEventListener('click', leave));
[OV.letter, OV.greet].forEach(ov => ov.addEventListener('click', e => { if (e.target === ov) leave(); }));
