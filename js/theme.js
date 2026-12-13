'use strict';

/* Mỗi màu là ba số đỏ, lục, lam. star: sao và chữ trên sao băng · accent: hồng phấn · cream: kem đào
   rose, lilac, ember: màu pháo hoa · head: đầu sao băng · n1: chữ "Linh" thứ nhất · add: cộng sáng (chỉ hợp nền tối) */
const PAL = {
  night: { star: '255,244,236', accent: '255,158,196', cream: '255,214,176', rose: '255,104,150', lilac: '208,176,255', ember: '255,146,122', head: '255,251,247', n1: '255,244,236', add: true },
  dawn:  { star: '170,112,150', accent: '214,69,125',  cream: '186,118,42',  rose: '200,44,98',   lilac: '128,92,200',  ember: '214,92,62',   head: '122,44,92',   n1: '74,31,68',    add: false }
};
let pal = PAL.night;
const themeBtn = $('#themeBtn');

function setSky(mode) {
  root.dataset.sky = mode; pal = PAL[mode];
  const dawn = mode === 'dawn';
  $('#themeIcon').setAttribute('href', dawn ? '#i-moon' : '#i-sun');
  themeBtn.setAttribute('aria-pressed', String(dawn));
  themeBtn.setAttribute('aria-label', dawn ? 'Đổi sang trời đêm' : 'Đổi sang trời sáng');
  const bar = $('meta[name="theme-color"]'); if (bar) bar.content = dawn ? '#fff4ef' : '#1a0c21';   /* màu thanh địa chỉ trên điện thoại */
  try { localStorage.setItem('linh-sky', mode); } catch (e) {}
  if (reduce) drawSky(0);
}

/* Đổi chế độ: nền mới lan ra thành vòng tròn từ chỗ bấm (nếu trình duyệt hỗ trợ) */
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
