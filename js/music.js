/* =====================================================================
   music.js · Nhạc nền
   Chọn nhạc trong js/config.js, mục music:
     · Ghi tên tệp nhạc của bạn vào src thì trang phát tệp đó (một bài tự lặp lại, nhiều bài phát lần lượt).
     · Để src trống thì trang phát bản nhạc hộp mừng sinh nhật dựng sẵn bằng Web Audio, không cần tệp nào.
   Tệp nhạc sai tên hoặc không mở được thì trang tự quay về nhạc hộp, không bị im lặng.
   Dùng từ ngoài: music.unlock(), music.start(), music.stop(), music.duck(true/false).
   ===================================================================== */
'use strict';

const music = (() => {
  const btn = $('#musicBtn'), opt = CONFIG.music || {};
  const list = [].concat(opt.src || []).filter(s => typeof s === 'string' && s.trim());
  const VOL = clamp(opt.volume == null || isNaN(+opt.volume) ? .7 : +opt.volume, 0, 1);
  const FROM = Math.max(0, +opt.start || 0);
  let on = false, ducked = false;

  /* ---------------- 1. Tệp nhạc của bạn ---------------- */
  let el = null, track = 0, level = 0, fadeT = 0, canFade = true, blessed = false, blocked = false, seek = FROM > 0;
  const dead = new Set();

  if (list.length) {
    el = new Audio();
    el.preload = 'auto';
    el.loop = list.length === 1;
    try { el.volume = .5; canFade = Math.abs(el.volume - .5) < .01; el.volume = 0; } catch (e) { canFade = false; }   /* iPhone không cho trang web chỉnh âm lượng */
    el.addEventListener('loadedmetadata', () => {            /* start: lần phát đầu tiên bỏ qua đoạn dạo đầu */
      if (!seek) return; seek = false;
      if (isFinite(el.duration) && FROM < el.duration - 1) try { el.currentTime = FROM; } catch (e) {}
    });
    el.addEventListener('ended', nextTrack);
    el.addEventListener('error', () => {
      console.warn('Không mở được tệp nhạc "' + list[track] + '". Hãy kiểm tra lại tên tệp ở mục music trong js/config.js.');
      dead.add(track);
      if (dead.size < list.length) return nextTrack();
      clearInterval(fadeT); el = null;                       /* không còn bài nào phát được: quay về nhạc hộp */
      if (on && startBox() && ducked) boxLevel(0, .01);
    });
    el.src = list[0];
  }
  function nextTrack() {
    let n = track;
    do n = (n + 1) % list.length; while (dead.has(n) && n !== track);
    track = n; el.src = list[n];
    if (on && !ducked && !document.hidden) playFile();
  }
  function playFile() {
    if (!el) return;
    el.muted = false;
    const p = el.play();
    if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') blocked = true; });   /* trình duyệt chặn: thử lại ở lần chạm kế tiếp */
  }
  function bless() {                                         /* Safari chỉ cho một thẻ nhạc tự phát về sau nếu nó từng được bật ngay trong một thao tác của người xem */
    if (blessed) return; blessed = true;
    el.muted = true;
    const p = el.play();
    if (p && p.then) p.then(() => { if (el) { if (!on) el.pause(); el.muted = false; } }, () => { blessed = false; if (el) el.muted = false; });
  }
  function fade(to, ms, done) {
    clearInterval(fadeT);
    if (!el) return;
    const set = () => { try { el.volume = clamp(VOL * level * level, 0, 1); } catch (e) {} };
    if (!canFade) { level = to; set(); return done && done(); }
    const from = level, t0 = performance.now();
    fadeT = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      level = from + (to - from) * k; if (el) set();
      if (k >= 1) { clearInterval(fadeT); done && done(); }
    }, 40);
  }

  /* ---------------- 2. Nhạc hộp dựng sẵn ---------------- */
  const beat = .52, LOOP = 28, GAIN = Math.min(1.2, .85 * VOL / .7);
  const F = { E3: 164.81, Fs3: 185, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33 };
  const MEL = [[0, 'D4', .75], [.75, 'D4', .25], [1, 'E4', 1], [2, 'D4', 1], [3, 'G4', 1], [4, 'Fs4', 2], [6, 'D4', .75], [6.75, 'D4', .25], [7, 'E4', 1], [8, 'D4', 1], [9, 'A4', 1], [10, 'G4', 2],
    [12, 'D4', .75], [12.75, 'D4', .25], [13, 'D5', 1], [14, 'B4', 1], [15, 'G4', 1], [16, 'Fs4', 1], [17, 'E4', 1], [18, 'C5', .75], [18.75, 'C5', .25], [19, 'B4', 1], [20, 'G4', 1], [21, 'A4', 1], [22, 'G4', 3]];
  const BARS = [[1, 'G'], [4, 'D'], [7, 'D'], [10, 'G'], [13, 'G'], [16, 'C'], [19, 'G', 'D'], [22, 'G']];
  const CH = { G: ['G3', 'B3', 'D4'], D: ['Fs3', 'A3', 'C4'], C: ['E3', 'G3', 'C4'] };
  let ac = null, master = null, timer = 0, start0 = 0, idx = 0, ev = [], pass = 0;

  function build(v) {                      // v = 0: đệm kiểu valse; v = 1: giai điệu lên một quãng tám, đệm rải
    const out = [], mm = v ? 4 : 2;
    for (const [b, n, d] of MEL) out.push([b, F[n] * mm, v ? .15 : .2, Math.max(1.3, d * beat * 2.2)]);
    for (const [b, c, c3] of BARS) {
      const [bass, m1, m2] = CH[c], [, n1, n2] = CH[c3 || c];
      if (!v) out.push([b, F[bass] * 2, .1, 1.7], [b + 1, F[m1] * 2, .05, 1], [b + 1, F[m2] * 2, .05, 1], [b + 2, F[n1] * 2, .05, 1], [b + 2, F[n2] * 2, .05, 1]);
      else [bass, m1, m2, m1, n1, n2].forEach((x, k) => out.push([b + k * .5, F[x] * 2, k ? .05 : .09, 1.2]));
    }
    out.push([23, F.G4 * 2, .05, 1.4], [23.5, F.B4 * 2, .05, 1.4], [24, F.D5 * 2, .05, 1.6], [24.5, F.G4 * 4, .06, 2.4]);
    return out.sort((a, b) => a[0] - b[0]);
  }
  function pluck(f, t, vol, len) {          // tiếng lưỡi gà hộp nhạc: âm chính, bội âm, tiếng gõ ngắn
    for (const [mul, g0, l] of [[1, vol, len], [2.003, vol * .28, len * .45], [5.4, vol * .16, .09]]) {
      if (f * mul > 15000) continue;
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f * mul;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(g0, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + l);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + l + .05);
    }
  }
  function tick() {
    if (!ac || ac.state !== 'running') return;
    const horizon = ac.currentTime + 1.2;
    for (;;) {
      if (idx >= ev.length) { pass++; start0 += LOOP * beat; ev = build(pass % 2); idx = 0; }
      const e = ev[idx], t = start0 + e[0] * beat;
      if (t > horizon) break;
      pluck(e[1], Math.max(t, ac.currentTime + .01), e[2], e[3]); idx++;
    }
  }
  function ensure() {                          /* tạo bộ phát tiếng: trình duyệt chỉ cho phép sau một thao tác của người xem */
    if (ac) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   /* iPhone để im lặng vẫn nghe được */
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      const len = Math.floor(ac.sampleRate * 2.4), buf = ac.createBuffer(2, len, ac.sampleRate);   /* tiếng vang */
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const conv = ac.createConvolver(), wet = ac.createGain(); conv.buffer = buf; wet.gain.value = .3;
      master.connect(conv); conv.connect(wet); wet.connect(ac.destination);
    } catch (e) { ac = null; return false; }
    return true;
  }
  function wake() { if (ac && ac.state !== 'running' && ac.resume) try { ac.resume().catch(() => {}); } catch (e) {} }
  function boxLevel(v, tc) { if (ac && master) try { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(v * GAIN, ac.currentTime, tc); } catch (e) {} }
  function startBox() {
    if (!ensure()) return false;
    wake();
    try { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(0, ac.currentTime); master.gain.linearRampToValueAtTime(GAIN, ac.currentTime + .8); } catch (e) {}
    pass = 0; ev = build(0); idx = 0; start0 = ac.currentTime + .25;
    clearInterval(timer); timer = setInterval(tick, 140); tick();
    return true;
  }

  /* ---------------- 3. Điều khiển chung ---------------- */
  function paint() {
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Tắt nhạc' : 'Bật nhạc');
  }
  function unlock() {                          /* gọi ngay trong lúc người xem chạm hoặc thả tay, để lát nữa nhạc phát được đúng lúc */
    if (el) bless(); else if (ensure()) wake();
  }
  function start() {
    if (on) return;
    on = true; ducked = false;
    if (el) {
      blessed = true;
      if (el.paused) { level = 0; try { el.volume = 0; } catch (e) {} }
      playFile(); fade(1, 1400);
    } else if (!startBox()) on = false;
    paint();
  }
  function stop() {
    on = false;
    if (el) fade(0, 350, () => { if (el && !on) el.pause(); });
    else { clearInterval(timer); boxLevel(0, .08); }
    paint();
  }
  function duck(d) {                           /* video trong album bật tiếng thì nhạc nền tạm lui, tắt tiếng thì nhạc trở lại */
    ducked = !!d;
    if (!on) return;
    if (!el) return boxLevel(d ? 0 : 1, .15);
    if (d) fade(0, 300, () => { if (el && (ducked || !on)) el.pause(); });
    else { playFile(); fade(1, 800); }
  }
  function nudge() {                           /* mỗi lần người xem chạm: đánh thức lại tiếng nếu trình duyệt đã chặn hoặc tạm ngưng */
    if (document.hidden) return;
    if (blocked && el && on && !ducked) { blocked = false; playFile(); }
    wake();
  }
  btn.addEventListener('click', () => on ? stop() : start());
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, nudge, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {      /* rời khỏi trang thì nhạc nghỉ, quay lại thì phát tiếp */
    if (el) { if (document.hidden) el.pause(); else if (on && !ducked) playFile(); }
    if (ac) try { document.hidden ? ac.suspend() : ac.resume(); } catch (e) {}
  });
  return { start, stop, duck, unlock };
})();
