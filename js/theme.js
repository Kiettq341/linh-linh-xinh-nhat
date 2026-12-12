/* =====================================================================
   theme.js · Trời đêm và trời sáng
   Bảng màu cho phần vẽ bằng canvas (PAL), hàm đổi chế độ setSky() và nút sáng tối.
   Màu của phần HTML nằm trong css/base.css (khối :root).
   ===================================================================== */
'use strict';

const PAL = {
  night: { star: '246,239,222', gold: '233,187,104', ember: '255,138,106', rose: '255,157,187', lilac: '190,168,255', head: '255,251,238', n1: '246,239,222', add: true },
  dawn:  { star: '118,94,170',  gold: '164,108,18',  ember: '197,72,43',   rose: '191,63,107',  lilac: '104,78,190',  head: '66,48,138',   n1: '33,24,73',    add: false }
};
let pal = PAL.night;
const themeBtn = $('#themeBtn');
function setSky(mode) {
  root.dataset.sky = mode; pal = PAL[mode];
  const dawn = mode === 'dawn';
  $('#themeIcon').setAttribute('href', dawn ? '#i-moon' : '#i-sun');
  themeBtn.setAttribute('aria-pressed', String(dawn));
  themeBtn.setAttribute('aria-label', dawn ? 'Đổi sang trời đêm' : 'Đổi sang trời sáng');
  try { localStorage.setItem('linh-sky', mode); } catch (e) {}
  if (reduce) drawSky(0);
}
themeBtn.addEventListener('click', e => {
  const next = root.dataset.sky === 'dawn' ? 'night' : 'dawn';
  let x = e.clientX, y = e.clientY;
  if (!e.detail) { const r = themeBtn.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  if (reduce || !document.startViewTransition) return setSky(next);
  try {
    const vt = document.startViewTransition(() => setSky(next));
    vt.ready.then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  } catch (err) { setSky(next); }
});
