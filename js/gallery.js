/* =====================================================================
   gallery.js · Album ảnh và video
   Dựng album từ CONFIG.photos (để trống thì dùng bộ ảnh mẫu DEMO), tự đo tỉ lệ từng tệp,
   nghiêng và làm mờ khung theo vị trí cuộn, phát video, phóng to, lướt bằng chuột và bàn phím.
   ===================================================================== */
'use strict';

const art = (w, h, inner) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`);
const dots = (n, w, h, seed) => { let s = '', x = seed; const r = () => (x = x * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * w) | 0}" cy="${(r() * h) | 0}" r="${(r() * 1.6 + .5).toFixed(1)}" fill="#fff" opacity="${(r() * .7 + .2).toFixed(2)}"/>`; return s; };
const DEMO = [
  { caption: 'Ảnh mẫu khổ dọc', src: art(600, 800, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0926"/><stop offset=".5" stop-color="#33246f"/><stop offset=".82" stop-color="#8a3f7d"/><stop offset="1" stop-color="#e0798a"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="#fff1c9" stop-opacity=".5"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/></radialGradient><mask id="m"><rect width="600" height="800"/><circle cx="400" cy="230" r="64" fill="#fff"/><circle cx="428" cy="212" r="56"/></mask></defs><rect width="600" height="800" fill="url(#g)"/>${dots(70, 600, 540, 7)}<circle cx="400" cy="230" r="180" fill="url(#h)"/><rect width="600" height="800" fill="#fff3cf" mask="url(#m)"/><path d="M0 610Q150 540 310 600T600 570V800H0z" fill="#2b1d60"/><path d="M0 680Q190 610 350 670T600 650V800H0z" fill="#1d1347"/><path d="M0 745Q210 700 390 742T600 725V800H0z" fill="#0f0a2c"/>`) },
  { caption: 'Ảnh mẫu khổ ngang', src: art(900, 600, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1552"/><stop offset=".45" stop-color="#6a3e90"/><stop offset=".62" stop-color="#f08d73"/><stop offset=".68" stop-color="#ffd9a3"/></linearGradient><radialGradient id="s"><stop offset="0" stop-color="#fff6dc"/><stop offset=".35" stop-color="#ffe2a6" stop-opacity=".7"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d4a8f"/><stop offset="1" stop-color="#1b1346"/></linearGradient></defs><rect width="900" height="600" fill="url(#g)"/>${dots(50, 900, 240, 11)}<circle cx="450" cy="400" r="210" fill="url(#s)"/><circle cx="450" cy="402" r="58" fill="#fff4d6"/><rect y="402" width="900" height="198" fill="url(#w)"/><g fill="#ffd9a3" opacity=".75"><rect x="402" y="414" width="96" height="5" rx="2.5"/><rect x="418" y="432" width="64" height="4" rx="2"/><rect x="390" y="452" width="120" height="4" rx="2"/><rect x="430" y="474" width="40" height="3" rx="1.5"/><rect x="408" y="498" width="84" height="3" rx="1.5"/></g><path d="M0 402Q90 372 180 392T330 402z" fill="#2a1b5c"/><path d="M600 402Q700 360 790 384T900 380V402z" fill="#2a1b5c"/><path d="M120 60 250 130" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`) },
  { caption: 'Video mẫu', src: 'media/video-mau.mp4' },
  { caption: 'Ảnh mẫu khổ vuông', src: art(700, 700, `<defs><radialGradient id="g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#4b2f8f"/><stop offset=".6" stop-color="#1c1449"/><stop offset="1" stop-color="#0a0824"/></radialGradient><radialGradient id="f"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs><rect width="700" height="700" fill="url(#g)"/>${dots(44, 700, 700, 23)}<circle cx="350" cy="212" r="130" fill="url(#f)"/><ellipse cx="350" cy="556" rx="236" ry="24" fill="#0a0824" opacity=".6"/><rect x="170" y="400" width="360" height="152" rx="22" fill="#f6d9c4"/><path d="M170 440q30 34 60 0t60 0 60 0 60 0 60 0 60 0v-18a22 22 0 0 0-22-22H192a22 22 0 0 0-22 22z" fill="#ff9dbb"/><rect x="225" y="300" width="250" height="112" rx="20" fill="#fbe7d6"/><path d="M225 334q25 30 50 0t50 0 50 0 50 0 50 0v-14a20 20 0 0 0-20-20H245a20 20 0 0 0-20 20z" fill="#e9bb68"/><rect x="342" y="238" width="16" height="64" rx="5" fill="#fff"/><path d="M350 190q20 26 0 46q-20-20 0-46z" fill="#ffcf6b"/>`) },
  { caption: 'Ảnh mẫu khổ dọc', src: art(640, 800, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d66"/><stop offset=".6" stop-color="#b0579a"/><stop offset="1" stop-color="#ffc59a"/></linearGradient></defs><rect width="640" height="800" fill="url(#g)"/>${dots(40, 640, 330, 31)}<g stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"><path d="M232 384Q252 540 320 720"/><path d="M330 332Q326 530 320 720"/><path d="M428 400Q400 550 320 720"/></g><ellipse cx="232" cy="292" rx="78" ry="94" fill="#ff9dbb"/><ellipse cx="330" cy="238" rx="80" ry="96" fill="#e9bb68"/><ellipse cx="430" cy="310" rx="76" ry="92" fill="#bea8ff"/><g fill="#fff" opacity=".35"><ellipse cx="206" cy="256" rx="16" ry="26"/><ellipse cx="304" cy="200" rx="16" ry="26"/><ellipse cx="406" cy="274" rx="15" ry="25"/></g>`) }
];
const MEDIA = CONFIG.photos && CONFIG.photos.length ? CONFIG.photos : DEMO;
const isVideo = m => m.type === 'video' || (m.type !== 'image' && /\.(mp4|webm|m4v|mov|ogv)([?#]|$)/i.test(m.src));
const galOv = OV.gal, track = $('#track'), capEl = $('#cap'), numEl = $('#num'), barFill = $('#barFill'), amb = $('#amb'), fullBtn = $('#fullBtn');
const shots = []; let cur = 0, aim = 0, settle = 0, shown = -1, raf = 0, mids = [];
const probe = document.createElement('canvas'); probe.width = probe.height = 8;
const pctx = probe.getContext('2d', { willReadFrequently: true });
const isFull = () => galOv.classList.contains('full');

function tint(node, li) {                   /* màu trung bình của ảnh, dùng làm quầng sáng phía sau */
  try {
    pctx.drawImage(node, 0, 0, 8, 8);
    const d = pctx.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
    for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; }
    li.dataset.amb = `rgb(${r >> 6},${g >> 6},${b >> 6})`;
    if (scene === 'gal' && shots[cur] === li) amb.style.backgroundColor = li.dataset.amb;
  } catch (e) {}
}
const togglePlay = v => { if (v.paused) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
function setSound(li, v, onSound) {
  v.muted = !onSound; li.classList.toggle('sound', onSound); music.duck(onSound);
  if (onSound && v.paused) togglePlay(v);
}

MEDIA.forEach((m, i) => {
  const li = mk('li', 'shot'), frame = mk('div', 'frame');
  li.style.setProperty('--r', (i % 2 ? 6 : -6) + 'deg');
  const ready = (w, h) => {
    if (w && h) li.style.setProperty('--ar', (w / h).toFixed(4));
    li.classList.add('ready');
    if (scene === 'gal') { measure(); go(cur, true); askLayout(); }
  };
  const fail = () => {
    const box = mk('div', 'miss', 'Không mở được tệp<code></code>'); box.lastChild.textContent = m.src;
    frame.replaceChildren(box); li.video = null; li.style.setProperty('--ar', 1.25); li.classList.add('ready');
    if (scene === 'gal') { measure(); go(cur, true); askLayout(); }
  };
  if (isVideo(m)) {
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
    v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true;
    if (m.poster) v.poster = m.poster;
    const ui = mk('div', 'vui', `<button class="vbtn vplay" type="button" aria-label="Phát hoặc dừng video">${icon('i-play', 'p1')}${icon('i-pause', 'p2')}</button><button class="vbtn vsound" type="button" aria-label="Bật hoặc tắt tiếng video">${icon('i-mute', 's1')}${icon('i-sound', 's2')}</button><span class="vbig">${icon('i-play')}</span><i class="vbar"><b></b></i>`);
    const fill = $('.vbar b', ui);
    v.addEventListener('loadedmetadata', () => ready(v.videoWidth, v.videoHeight));
    v.addEventListener('loadeddata', () => tint(v, li));
    v.addEventListener('error', fail);
    v.addEventListener('play', () => li.classList.add('playing'));
    v.addEventListener('pause', () => li.classList.remove('playing'));
    v.addEventListener('timeupdate', () => { if (v.duration) fill.style.transform = `scaleX(${v.currentTime / v.duration})`; });
    $('.vplay', ui).addEventListener('click', e => { e.stopPropagation(); togglePlay(v); });
    $('.vsound', ui).addEventListener('click', e => { e.stopPropagation(); setSound(li, v, v.muted); });
    v.src = m.src + (m.src.includes('#') ? '' : '#t=0.001');     /* để iPhone hiện khung hình đầu */
    frame.append(v, ui); li.video = v;
  } else {
    const im = new Image(); im.decoding = 'async'; im.draggable = false; im.alt = m.caption || `Ảnh ${i + 1}`;
    im.addEventListener('load', () => { ready(im.naturalWidth, im.naturalHeight); tint(im, li); });
    im.addEventListener('error', fail);
    im.src = m.src; frame.append(im);
  }
  li.append(frame); track.append(li); shots.push(li);
});
barFill.style.width = (100 / MEDIA.length) + '%';

function measure() { mids = shots.map(el => el.offsetLeft + el.offsetWidth / 2); }
function activate(i) {
  shown = i; const li = shots[i];
  capEl.textContent = MEDIA[i].caption || ''; capEl.classList.remove('swap'); void capEl.offsetWidth; capEl.classList.add('swap');
  numEl.innerHTML = `<b>${i + 1}</b> / ${MEDIA.length}`;
  barFill.style.transform = `translateX(${i * 100}%)`;
  amb.style.backgroundColor = li.dataset.amb || 'transparent';
  $('#prev').disabled = i === 0; $('#next').disabled = i === MEDIA.length - 1;
  shots.forEach((s, k) => { if (s.video && k !== i) { s.video.pause(); if (!s.video.muted) setSound(s, s.video, false); } });
  if (li.video && li.video.paused) togglePlay(li.video);        /* video tự phát (tắt tiếng) khi lướt tới */
}
/* Vị trí cuộn quy ra "đang ở ảnh thứ mấy phẩy mấy", từ đó nghiêng, thu nhỏ, làm mờ từng khung */
function layout() {
  raf = 0; if (!mids.length) return;
  const c = track.scrollLeft + track.clientWidth / 2, n = mids.length; let p = 0;
  if (c >= mids[n - 1]) p = n - 1;
  else if (c > mids[0]) for (let j = 0; j < n - 1; j++) if (c <= mids[j + 1]) { p = j + (c - mids[j]) / (mids[j + 1] - mids[j] || 1); break; }
  const full = isFull();
  shots.forEach((el, i) => {
    const d = i - p, a = Math.abs(d), f = el.firstChild;
    f.style.transform = `perspective(1400px) translateX(${clamp(d, -2, 2) * -7}%) rotateY(${clamp(d, -1, 1) * -16}deg) scale(${1 - Math.min(a, 2) * .13})`;
    f.style.opacity = full ? clamp(1 - a * 1.7, 0, 1) : clamp(1 - a * .5, .16, 1);
    el.style.zIndex = 50 - Math.round(Math.min(a, 4) * 10);
    el.classList.toggle('on', a < .5); el.classList.toggle('far', a > 2.5);   /* khung ở xa không cần vẽ */
  });
  cur = Math.round(p);
  if (shown !== cur) activate(cur);
}
const askLayout = () => { if (!raf) raf = requestAnimationFrame(layout); };
track.addEventListener('scroll', () => { askLayout(); clearTimeout(settle); settle = setTimeout(() => { aim = cur; }, 160); }, { passive: true });
function go(i, instant) {
  i = clamp(i, 0, shots.length - 1); aim = i; const el = shots[i];
  track.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2, behavior: instant || reduce ? 'auto' : 'smooth' });
}
function setFull(onFull, quiet) {
  if (isFull() === onFull) return;
  const el = shots[cur], a = el.getBoundingClientRect();
  galOv.classList.toggle('full', onFull); fullBtn.setAttribute('aria-pressed', String(onFull));
  measure(); go(cur, true); layout();
  const b = el.getBoundingClientRect();
  if (!quiet && !reduce && a.width && b.width && el.animate) el.animate(
    [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }],
    { duration: 460, easing: 'cubic-bezier(.2,.85,.2,1)' });
}
$('#prev').addEventListener('click', () => go(aim - 1));
$('#next').addEventListener('click', () => go(aim + 1));
fullBtn.addEventListener('click', () => setFull(!isFull()));

/* lăn chuột dọc để lật ảnh, kéo chuột để lướt, bấm ảnh bên cạnh để tới, bấm ảnh giữa để phóng to (video: phát hoặc dừng) */
let wheelLock = 0, drag = null, dragged = false;
track.addEventListener('wheel', e => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault(); const now = Date.now(); if (now < wheelLock) return;
  wheelLock = now + 380; go(aim + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });
track.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('.vbtn')) drag = { x: e.clientX, s: track.scrollLeft, id: e.pointerId, moved: false }; });
track.addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; track.classList.add('dragging'); try { track.setPointerCapture(drag.id); } catch (err) {} }
  if (drag.moved) track.scrollLeft = drag.s - dx;
});
const endDrag = () => {
  if (!drag) return; const moved = drag.moved; drag = null;
  if (moved) { dragged = true; setTimeout(() => { dragged = false; }, 60); go(cur); setTimeout(() => track.classList.remove('dragging'), 480); }
};
track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);
track.addEventListener('click', e => {
  if (dragged) return;
  const hit = document.elementFromPoint(e.clientX, e.clientY), el = hit && hit.closest('.shot');
  if (!el) { if (isFull()) setFull(false); return; }
  const i = shots.indexOf(el);
  if (i !== cur) return go(i);
  if (el.video) togglePlay(el.video); else setFull(!isFull());
});
function openGallery() {
  if (!enter('gal')) return;
  shots.forEach((s, i) => s.style.setProperty('--o', Math.min(Math.abs(i - cur), 4)));
  measure(); go(cur, true); shown = -1; layout();
  $('[data-close]', galOv).focus({ preventScroll: true });
}
onLeave.gal = () => {
  shots.forEach(s => { if (s.video) { s.video.pause(); if (!s.video.muted) setSound(s, s.video, false); } });
  music.duck(false); setFull(false, true);
};
$('#galBtn').addEventListener('click', openGallery);
