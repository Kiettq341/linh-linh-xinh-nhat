'use strict';

const wall = $('#wall'), lb = $('#lb'), lbMedia = $('#lbMedia'), capEl = $('#cap'), numEl = $('#num');
const isVideo = src => /\.(mp4|webm|mov|m4v)([?#]|$)/i.test(src);

/* Bộ ảnh mẫu: tranh SVG đủ các khổ và một đoạn video ngắn */
const sample = (w, h, a, b, body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${body}</svg>`);
const dots = (n, w, h) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 577) % w}" cy="${(i * 331) % h}" r="${1.5 + i % 3}" fill="#fff" opacity="${.35 + (i % 5) * .13}"/>`).join('');
const SAMPLES = [
  { src: sample(900, 1200, '#1b1040', '#6a3a8f', dots(30, 900, 760) + '<circle cx="640" cy="300" r="92" fill="#fff3d6"/><circle cx="678" cy="274" r="88" fill="#2c1a5c"/><path d="M0 900q220-120 450-40t450-60v400H0z" fill="#2a1650"/><path d="M0 1010q260-90 480-20t420-50v260H0z" fill="#1a0d36"/>'), caption: 'Ảnh mẫu khổ dọc' },
  { src: sample(1600, 900, '#2a1240', '#f2a37a', '<circle cx="1180" cy="570" r="120" fill="#ffe2b8"/><path d="M0 640h1600v260H0z" fill="#3a1a48"/><path d="M0 612q300-70 620-10 80-60 240 0 360-60 740 10v40H0z" fill="#241030"/>'), caption: 'Ảnh mẫu khổ ngang' },
  { src: 'media/video-mau.mp4', caption: 'Video mẫu' },
  { src: sample(1000, 1000, '#ffd9e6', '#ff9ec4', '<g fill="none" stroke="#fff" stroke-width="6" opacity=".9"><circle cx="500" cy="500" r="300"/><circle cx="500" cy="500" r="205" stroke-dasharray="6 26"/></g><path d="M500 300c14 120 70 176 200 200-130 24-186 80-200 200-14-120-70-176-200-200 130-24 186-80 200-200z" fill="#fff"/>'), caption: 'Ảnh mẫu khổ vuông' },
  { src: sample(2400, 900, '#120a2e', '#3d2a78', dots(46, 2400, 620) + '<path d="M0 760q400-200 820-60t760-120 820 60v260H0z" fill="#1c1040"/>'), caption: 'Ảnh mẫu toàn cảnh' }
];
const shots = (CONFIG.photos && CONFIG.photos.length ? CONFIG.photos : SAMPLES)
  .map((p, i) => ({ i, src: p.src, caption: p.caption || '', poster: p.poster || '', video: isVideo(p.src) }));
let cur = -1;                                  /* ảnh đang phóng to; -1 là đang ở tường ảnh */

/* Dựng tường ảnh */
shots.forEach(s => {
  const cell = mk('button', 'cell'); cell.type = 'button'; cell.style.setProperty('--i', s.i);
  cell.setAttribute('aria-label', (s.video ? 'Mở video' : 'Phóng to ảnh') + (s.caption ? ': ' + s.caption : ' số ' + (s.i + 1)));
  const m = mk(s.video ? 'video' : 'img');
  if (s.video) {
    m.muted = true; m.playsInline = true; m.preload = 'metadata'; m.tabIndex = -1;
    if (s.poster) m.poster = s.poster;
    m.src = s.src + (s.poster ? '' : '#t=0.1');             /* không có ảnh bìa thì lấy khung hình đầu làm ảnh nhỏ */
    cell.insertAdjacentHTML('beforeend', `<span class="badge">${icon('i-play')}</span>`);
  } else { m.alt = ''; m.decoding = 'async'; m.src = s.src; }
  m.addEventListener('error', () => { cell.classList.add('broken'); cell.dataset.name = s.src.split('/').pop(); });
  cell.prepend(m); cell.addEventListener('click', () => zoom(s.i));
  s.cell = cell; s.thumb = m; wall.append(cell);
});

const ratio = s => { const t = s.thumb, w = t.naturalWidth || t.videoWidth, h = t.naturalHeight || t.videoHeight; return w && h ? w / h : 1.5; };
function fitLb(s) {                            /* khung phóng to: lớn nhất có thể mà vẫn giữ đúng tỉ lệ của ảnh */
  const ar = ratio(s), w = Math.min(Math.min(W * .92, 1180), Math.max(140, H - (small ? 190 : 176)) * ar);
  lbMedia.style.width = Math.round(w) + 'px'; lbMedia.style.height = Math.round(w / ar) + 'px';
}
function syncDuck() { const v = $('video', lbMedia); music.duck(!!v && !v.paused && !v.muted && v.volume > 0); }   /* video có tiếng thì nhạc nền tạm lui */
function paintNum() { numEl.textContent = cur < 0 ? '' : (cur + 1) + ' / ' + shots.length; }
function setLb(i) {                            /* đặt ảnh thứ i vào khung phóng to */
  const s = shots[i]; let m;
  fitLb(s);
  if (s.video) {
    m = mk('video'); m.controls = true; m.playsInline = true; m.loop = true; if (s.poster) m.poster = s.poster; m.src = s.src;
    for (const type of ['play', 'pause', 'volumechange']) m.addEventListener(type, syncDuck);
    const p = m.play(); if (p && p.catch) p.catch(() => {});
  } else { m = mk('img'); m.alt = s.caption; m.src = s.src; }
  lbMedia.replaceChildren(m); capEl.textContent = s.caption; cur = i; paintNum();
}
function clearLb() { const v = $('video', lbMedia); if (v) v.pause(); music.duck(false); }

/* Phóng to ảnh thứ i. Đang xem ảnh khác thì hai ảnh đổi chỗ cho nhau: một thu về, một lớn lên */
function zoom(i) {
  i = (i + shots.length) % shots.length;
  if (i === cur || shots[i].cell.classList.contains('broken')) return;
  const from = cur, pairs = [[shots[i].cell, lbMedia, 'photo-in']];
  if (from >= 0) { clearLb(); pairs.unshift([lbMedia, shots[from].cell, 'photo-out']); }
  shots[i].cell.scrollIntoView({ block: 'nearest' });
  morph(() => { OV.gal.classList.add('zoomed'); lb.hidden = false; setLb(i); }, pairs)
    .then(() => { if (cur === i && document.activeElement !== $('video', lbMedia)) $('#next').focus({ preventScroll: true }); });
}
function unzoom() {
  if (cur < 0) return;
  const s = shots[cur]; clearLb();
  morph(() => { OV.gal.classList.remove('zoomed'); lb.hidden = true; lbMedia.replaceChildren(); cur = -1; paintNum(); }, [[lbMedia, s.cell, 'photo-out']])
    .then(() => s.cell.focus({ preventScroll: true }));
}
function step(d) {                             /* sang ảnh kế, bỏ qua tệp không mở được */
  for (let k = 1; k <= shots.length; k++) { const j = (cur + d * k + shots.length * k) % shots.length; if (!shots[j].cell.classList.contains('broken')) return zoom(j); }
}

$('#next').addEventListener('click', () => step(1));
$('#prev').addEventListener('click', () => step(-1));
let swipe = null, swiped = 0;                  /* vuốt trên ảnh đang phóng to */
$('#lbBg').addEventListener('click', () => { if (performance.now() - swiped > 400) unzoom(); });   /* chạm nền để thu nhỏ; vừa vuốt xong thì không tính */
lb.addEventListener('pointerdown', e => { swipe = e.target.closest('video, .ico') ? null : { x: e.clientX, y: e.clientY }; });
lb.addEventListener('pointerup', e => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = performance.now(); step(dx < 0 ? 1 : -1); }
  else if (dy > 70 && dy > Math.abs(dx) * 1.3) { swiped = performance.now(); unzoom(); }
});

/* Bàn phím và đổi cỡ màn hình khi album đang mở (main.js gọi) */
function galKey(e) {
  if (cur < 0) return false;
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); return true; }
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); return true; }
  if (e.key === 'Escape') { unzoom(); return true; }
  return false;
}
function galResize() { if (cur >= 0) fitLb(shots[cur]); }

/* Mở album: ô Xem ảnh biến hình thành tấm ảnh đầu tiên. Đóng album: ảnh đang xem biến hình ngược về ô */
$('#galBtn').addEventListener('click', e => {
  const first = shots.find(s => !s.cell.classList.contains('broken'));
  const go = enter('gal', e.currentTarget, first && first.cell, () => { OV.gal.classList.remove('zoomed'); lb.hidden = true; lbMedia.replaceChildren(); cur = -1; paintNum(); wall.scrollTop = 0; });
  if (go) go.then(() => { if (scene === 'gal') $('[data-close]', OV.gal).focus({ preventScroll: true }); });
});
onLeave.gal = () => {
  clearLb();
  if (cur >= 0) return lbMedia;
  const first = shots.find(s => !s.cell.classList.contains('broken'));
  return first && wall.scrollTop < 40 ? first.cell : null;
};
