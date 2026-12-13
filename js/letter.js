'use strict';

const env = $('#env'), seal = $('#seal'), note = $('#note'), fold = $('#fold'), sheet = $('#sheet'), hint = $('#hint');
const pen = $('#pen'), penFast = $('#penFast');
let seq = 0;      /* tăng lên mỗi lần mở hoặc đóng thư, để chuỗi chuyển động cũ tự dừng */
let wr = null;    /* trạng thái của cây bút khi đang viết; null là không viết */

/* Chữ viết tay: không tải được Playwrite VN thì trang thư đổi sang cỡ chữ hợp với Dancing Script */
if (document.fonts && document.fonts.load) {
  document.fonts.load('16px "Playwrite VN"', 'Gửi ơ').then(f => sheet.classList.toggle('alt', !f.length), () => sheet.classList.add('alt'));
}

/* Dựng trang thư: mỗi từ nằm trong một thẻ riêng để bút viết lần lượt */
(function buildLetter() {
  const L = CONFIG.letter;
  const block = (cls, text) => {
    const p = mk('p', cls);
    String(text).trim().split(/\s+/).forEach(w => { const s = mk('span', 'wd'); s.textContent = w; p.append(s, ' '); });
    sheet.append(p); return p;
  };
  sheet.insertAdjacentHTML('beforeend', '<svg class="i sheet-mark" aria-hidden="true"><use href="#i-star"/></svg>');
  block('greet', L.greeting);
  L.paragraphs.forEach(t => block('par', t));
  block('signed', L.signature).insertAdjacentHTML('beforeend',
    '<svg class="sig-mark" viewBox="0 0 44 40" aria-hidden="true"><path pathLength="1" d="M22 3 27.3 15.2 40.5 16.3 30.5 25 33.6 37.9 22 31 10.4 37.9 13.5 25 3.5 16.3 16.7 15.2 22 3"/></svg>');
  if (L.sample) { const t = mk('span', 'sample'); t.textContent = 'Thư mẫu'; sheet.append(t); }
})();
const sigPath = $('.sig-mark path', sheet);

function resetLetter() {
  wr = null; envTrail = null;
  env.className = 'env'; seal.className = 'seal'; seal.disabled = true; hint.classList.remove('on');
  note.style.visibility = ''; fold.className = 'fold'; fold.style.cssText = '';
  sheet.classList.remove('on', 'writing', 'written'); sheet.scrollTop = 0;
  $$('.wd', sheet).forEach(u => { u.classList.remove('now', 'ink'); u.style.webkitMaskImage = u.style.maskImage = ''; });
  sigPath.style.strokeDashoffset = '';
  pen.classList.remove('on'); penFast.hidden = true;
}
/* Đóng thư: trả về vật đang hiện (trang thư hoặc phong bì) để nó biến hình ngược về ô Mở thư */
onLeave.letter = () => { seq++; wr = null; envTrail = null; pen.classList.remove('on'); return sheet.classList.contains('on') ? sheet : env.classList.contains('away') ? null : env; };

async function openLetter() {
  const go = enter('letter', $('#letterBtn'), env, () => {  /* ô Mở thư biến hình thành phong bì, mặt trước đề tên */
    resetLetter();
    if (reduce) sheet.classList.add('on', 'written');
    else { sheet.classList.add('writing'); env.classList.add('in'); }   /* chữ ẩn sẵn, chờ bút viết */
  });
  if (!go) return;
  const my = ++seq;
  await go; if (my !== seq) return;
  $('[data-close]', OV.letter).focus({ preventScroll: true });
  if (reduce) return;
  if (!canMorph) {                                        /* trình duyệt chưa hỗ trợ biến hình: phong bì lượn tới */
    env.classList.add('arrive'); envTrail = env;
    await wait(1550); if (my !== seq) return;
    envTrail = null; env.classList.remove('arrive');
  }
  env.classList.add('float');
  const r = env.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, 40, .8);
  await wait(800); if (my !== seq) return;
  env.classList.add('flipped');                           /* lật sang mặt sau có dấu sáp */
  await wait(1150); if (my !== seq) return;
  seal.disabled = false; seal.classList.add('beat'); hint.classList.add('on');
  seal.focus({ preventScroll: true });
}

async function breakSeal() {
  if (seal.disabled || seal.classList.contains('crack')) return;
  const my = seq;
  hint.classList.remove('on'); seal.classList.remove('beat'); seal.classList.add('crack');   /* dấu sáp vỡ đôi */
  const s = seal.getBoundingClientRect(); puff(s.left + s.width / 2, s.top + s.height / 2, 60, .7);
  const b0 = sheet.getBoundingClientRect();               /* lá thư gấp cao bằng một phần ba trang giấy, để lát nữa khớp với tờ thư mở ra */
  note.style.setProperty('--note-ar', Math.max(1.45, b0.width / (b0.height / 3)).toFixed(3));
  await wait(560); if (my !== seq) return;
  env.classList.add('open');                              /* nắp phong bì lật lên, lộ lớp lót bên trong */
  await wait(1080); if (my !== seq) return;
  env.classList.add('rise');                              /* thư trượt ra */
  await wait(1050); if (my !== seq) return;
  const a = note.getBoundingClientRect(), b = sheet.getBoundingClientRect();   /* đặt tờ thư gấp đúng vào chỗ lá thư đang ló ra */
  fold.style.width = b.width + 'px'; fold.style.height = b.height + 'px';
  fold.style.transition = 'none';
  fold.style.transform = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}) rotate(-1.5deg)`;
  fold.classList.add('on'); note.style.visibility = 'hidden';
  void fold.offsetWidth;
  fold.style.transition = 'transform .95s cubic-bezier(.3,.9,.25,1)'; fold.style.transform = 'none';   /* rồi đưa nó về giữa màn hình */
  env.classList.add('away');                              /* phong bì rơi xuống */
  await wait(820); if (my !== seq) return;
  fold.classList.add('open-top');                         /* mở nếp gấp trên, rồi nếp dưới */
  await wait(460); if (my !== seq) return;
  fold.classList.add('open-bot');
  await wait(900); if (my !== seq) return;
  sheet.classList.add('on'); fold.classList.remove('on'); /* đổi sang trang thư thật: giống hệt nên không thấy chỗ nối */
  await wait(380); if (my !== seq) return;
  startWriting();
}

/* ---------- Cây bút ---------- */
function startWriting() {
  const units = $$('.wd', sheet), chars = units.reduce((n, u) => n + u.textContent.length + 1, 0);
  const r = sheet.getBoundingClientRect(), from = { x: Math.min(W - 16, r.right + 30), y: r.top + r.height * .72 };
  /* Tốc độ: 30 chữ cái mỗi giây, vừa kịp mắt đọc theo (lá thư mẫu mất khoảng 24 giây).
     Thư dài thì nhanh dần, tối đa gấp rưỡi, để không phải chờ quá lâu.
     Muốn nhanh hay chậm hơn: đặt speed trong js/config.js (ví dụ 1.3 hoặc 0.8) */
  const k = clamp((chars / 30 * 1.35 + 2) / 42, 1, 1.5) * (CONFIG.letter.speed || 1);
  wr = { units, i: 0, f: 0, t: 0, mode: 'gap', g: 0, gd: .85, from, x: from.x, y: from.y, aimY: 0, lift: 1, k, cps: 30 * k };
  placePen(); pen.classList.add('on'); penFast.hidden = false;
}
function unitGeom(u) {                      /* vùng chữ của một từ trên màn hình, đo lại mỗi khung hình vì trang có thể cuộn */
  const r = u.getBoundingClientRect(), fs = parseFloat(getComputedStyle(u).fontSize), pad = .16 * fs;
  return { left: r.left + pad, w: Math.max(4, r.width - 2 * pad), y: r.top + r.height / 2 + .14 * fs, top: r.top, fs, pad };
}
function sigPoint(k) {                    /* một điểm trên nét vẽ ngôi sao, tính ra tọa độ màn hình */
  const m = sigPath.getScreenCTM(), q = sigPath.getPointAtLength(k * sigPath.getTotalLength());
  return { x: q.x * m.a + q.y * m.c + m.e, y: q.x * m.b + q.y * m.d + m.f };
}
const easeIO = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function placePen() {
  const w = wr, tilt = -6 + 5 * Math.sin(w.t * 33 + .7) * (1 - w.lift) - 8 * w.lift;
  pen.style.transform = `translate3d(${w.x.toFixed(1)}px,${(w.y - w.lift * 12).toFixed(1)}px,0) rotate(${tilt.toFixed(1)}deg)`;
}

/* Gọi mỗi khung hình từ vòng lặp trong main.js khi đang viết */
function writeStep(dt) {
  const w = wr; if (!w) return;
  w.t += dt;
  if (w.mode === 'gap') {                                 /* nhấc bút, lướt tới từ kế tiếp (hoặc tới chỗ vẽ ngôi sao sau chữ ký) */
    w.g += dt;
    const n = w.units[w.i], to = n ? unitGeom(n) : sigPoint(0), tx = n ? to.left : to.x;
    const k = clamp(w.g / w.gd, 0, 1), e = easeIO(k);
    w.x = w.from.x + (tx - w.from.x) * e; w.y = w.from.y + (to.y - w.from.y) * e; w.aimY = to.y;
    w.lift = Math.sin(Math.PI * k) * Math.min(1, w.gd * 4);
    if (k >= 1) {
      w.f = 0;
      if (n) { w.mode = 'write'; n.style.webkitMaskImage = n.style.maskImage = 'linear-gradient(90deg,#000 -9px,transparent -2px)'; n.classList.add('now'); }   /* che kín trước rồi mới cho hiện */
      else w.mode = 'sign';
    }
  } else if (w.mode === 'write') {                        /* mực hiện ra ngay dưới ngòi bút */
    const u = w.units[w.i], g = unitGeom(u);
    w.f = Math.min(1, w.f + dt * w.cps / (u.textContent.length + .3));
    const px = g.pad + w.f * g.w;
    u.style.webkitMaskImage = u.style.maskImage = `linear-gradient(90deg,#000 ${(px - 5).toFixed(1)}px,transparent ${(px + 2).toFixed(1)}px)`;
    w.x = g.left + w.f * g.w; w.lift = 0;
    w.y = g.y + g.fs * (.1 * Math.sin(w.t * 33) + .05 * Math.sin(w.t * 20.3 + 1.3));   /* ngòi bút nhấp nhô như đang đưa nét */
    if (w.f >= 1) {
      u.classList.remove('now'); u.classList.add('ink'); u.style.webkitMaskImage = u.style.maskImage = '';
      w.from = { x: w.x, y: w.y }; w.g = 0; w.mode = 'gap'; w.i++;
      const nx = w.units[w.i];                            /* nghỉ giữa hai từ: cùng dòng thì rất ngắn, xuống dòng lâu hơn, sang đoạn mới lâu nhất */
      w.gd = !nx ? .4 : Math.abs(nx.getBoundingClientRect().top - g.top) < g.fs * .6 ? .6 / w.cps : (nx.parentNode === u.parentNode ? .22 : .42) / w.k;
    }
  } else if (w.mode === 'sign') {                        /* nét cuối: vẽ một ngôi sao nhỏ sau chữ ký */
    w.f = Math.min(1, w.f + dt / .95);
    const e = easeIO(w.f), q = sigPoint(e);
    sigPath.style.strokeDashoffset = 1 - e; w.x = q.x; w.y = q.y; w.lift = 0;
    if (w.f >= 1) { w.mode = 'leave'; w.g = 0; w.from = { x: w.x, y: w.y }; pen.classList.remove('on'); puff(w.x, w.y, 16, .45); }
  } else {                                                /* bút rời trang giấy */
    w.g += dt; const k = Math.min(1, w.g / .6);
    w.x = w.from.x + 90 * k * k; w.y = w.from.y - 50 * k; w.lift = k;
    if (k >= 1) return finishWriting();
  }
  if (w.mode !== 'leave') {                               /* thư dài hơn khung nhìn: trang giấy tự cuộn theo bút (đang lướt thì theo điểm sắp tới) */
    const over = (w.mode === 'gap' ? w.aimY : w.y) - sheet.getBoundingClientRect().top - sheet.clientHeight * .64;
    if (over > 0) sheet.scrollTop += over * Math.min(1, dt * 7);
  }
  placePen();
}

function finishWriting() {                                /* viết xong, hoặc người xem bấm "hiện hết thư" */
  const w = wr; if (!w) return; wr = null;
  w.units.forEach(u => { u.classList.remove('now'); u.style.webkitMaskImage = u.style.maskImage = ''; });
  sigPath.style.strokeDashoffset = '';
  sheet.classList.remove('writing'); sheet.classList.add('written');
  pen.classList.remove('on'); penFast.hidden = true;
}

$('#letterBtn').addEventListener('click', openLetter);
seal.addEventListener('click', breakSeal);
env.addEventListener('click', e => { if (!e.target.closest('.seal')) breakSeal(); });
penFast.addEventListener('click', finishWriting);
