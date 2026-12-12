/* =====================================================================
   scenes.js · Quản lý các màn
   Mở và đóng ba màn nổi (thư, album, điều ước): enter(tên), leave().
   Khi một màn đang mở, trang chính lùi ra sau và không bấm được.
   ===================================================================== */
'use strict';

let scene = null, lastFocus = null;
const OV = { letter: $('#letterOv'), gal: $('#galOv'), wish: $('#wishOv') }, onLeave = {};
function enter(name) {
  if (scene) return false;
  scene = name; lastFocus = document.activeElement;
  body.classList.add('scene', 'scene-' + name); page.inert = true;
  const ov = OV[name]; ov.hidden = false; void ov.offsetWidth; ov.classList.add('show');
  return true;
}
function leave() {
  if (!scene) return;
  const name = scene, ov = OV[name];
  if (onLeave[name]) onLeave[name]();
  scene = null;
  body.classList.remove('scene', 'scene-' + name); page.inert = false; ov.classList.remove('show');
  setTimeout(() => { if (scene !== name) ov.hidden = true; }, reduce ? 0 : 520);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
$$('[data-close]').forEach(b => b.addEventListener('click', leave));
[OV.letter, OV.wish].forEach(ov => ov.addEventListener('click', e => { if (e.target === ov) leave(); }));
