/* =====================================================================
   music.js · Nhạc hộp
   Giai điệu mừng sinh nhật có đệm và tiếng vang, phát bằng Web Audio, không cần tệp nhạc.
   Dùng từ ngoài: music.start(), music.stop(), music.duck(true/false).
   ===================================================================== */
'use strict';

const music = (() => {
  const btn = $('#musicBtn'), beat = .52, LOOP = 28;
  const F = { E3: 164.81, Fs3: 185, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33 };
  const MEL = [[0, 'D4', .75], [.75, 'D4', .25], [1, 'E4', 1], [2, 'D4', 1], [3, 'G4', 1], [4, 'Fs4', 2], [6, 'D4', .75], [6.75, 'D4', .25], [7, 'E4', 1], [8, 'D4', 1], [9, 'A4', 1], [10, 'G4', 2],
    [12, 'D4', .75], [12.75, 'D4', .25], [13, 'D5', 1], [14, 'B4', 1], [15, 'G4', 1], [16, 'Fs4', 1], [17, 'E4', 1], [18, 'C5', .75], [18.75, 'C5', .25], [19, 'B4', 1], [20, 'G4', 1], [21, 'A4', 1], [22, 'G4', 3]];
  const BARS = [[1, 'G'], [4, 'D'], [7, 'D'], [10, 'G'], [13, 'G'], [16, 'C'], [19, 'G', 'D'], [22, 'G']];
  const CH = { G: ['G3', 'B3', 'D4'], D: ['Fs3', 'A3', 'C4'], C: ['E3', 'G3', 'C4'] };
  let ac = null, master = null, on = false, timer = 0, start0 = 0, idx = 0, ev = [], pass = 0;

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
  function paint() {
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Tắt nhạc' : 'Bật nhạc');
  }
  function start() {
    if (on) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   /* iPhone để im lặng vẫn nghe được */
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      const len = Math.floor(ac.sampleRate * 2.4), buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const conv = ac.createConvolver(), wet = ac.createGain(); conv.buffer = buf; wet.gain.value = .3;
      master.connect(conv); conv.connect(wet); wet.connect(ac.destination);
      master.gain.linearRampToValueAtTime(.85, ac.currentTime + .8);
      if (ac.resume) ac.resume().catch(() => {});
      pass = 0; ev = build(0); idx = 0; start0 = ac.currentTime + .25; on = true;
      timer = setInterval(tick, 140); tick();
      const mine = ac; setTimeout(() => { if (ac === mine && ac.state !== 'running' && !document.hidden) stop(); }, 2500);
    } catch (e) { on = false; ac = null; }
    paint();
  }
  function stop() {
    clearInterval(timer); on = false;
    if (ac) { const old = ac; ac = null; try { master.gain.setTargetAtTime(0, old.currentTime, .08); } catch (e) {} setTimeout(() => { try { old.close(); } catch (e) {} }, 500); }
    paint();
  }
  function duck(d) { if (ac && master) try { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(d ? 0 : .85, ac.currentTime, .15); } catch (e) {} }
  btn.addEventListener('click', () => on ? stop() : start());
  document.addEventListener('visibilitychange', () => { if (ac) try { document.hidden ? ac.suspend() : ac.resume(); } catch (e) {} });
  addEventListener('pointerdown', () => { if (ac && ac.state !== 'running' && !document.hidden) try { ac.resume(); } catch (e) {} }, { passive: true });
  return { start, stop, duck };
})();
