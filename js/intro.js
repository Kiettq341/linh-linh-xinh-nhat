'use strict';

const skipBtn = $('#skipBtn'), rock = $('#rock'), flashEl = $('#flash');

function flash(kind, x, y) {                    /* quầng chớp: mặc định tại chỗ thiên thạch */
  if (x == null) [x, y] = rockAt();
  flashEl.style.setProperty('--fx', x + 'px'); flashEl.style.setProperty('--fy', y + 'px');
  flashEl.className = 'flash'; void flashEl.offsetWidth; flashEl.classList.add(kind);
}
function closeGate() {
  gate.classList.add('out');
  setTimeout(() => { gate.hidden = true; hold.on = false; }, reduce ? 0 : 1100);
}

function startShow() {
  if (phase !== 'gate') return;
  closeGate(); music.start();                   /* nhạc bật sẵn: trình duyệt chỉ cho phát tiếng sau một thao tác của người xem */
  if (reduce) return reveal();
  setPhase('shower'); acc = 0;
}

function impact() {
  if (phase !== 'fall') return;
  setPhase('rock'); hero.on = false; crater.t = 0;
  const [x, y] = rockAt();
  flash('hit'); body.classList.add('quake'); setTimeout(() => body.classList.remove('quake'), 600);
  try { navigator.vibrate && navigator.vibrate([30, 40, 20]); } catch (e) {}
  for (let i = 0, n = small ? 70 : 110; i < n; i++) {                       /* tia lửa bắn vọt lên */
    const a = rand(-3, -.14), v = rand(120, 760);
    addSpark(x, y + 10, Math.cos(a) * v, Math.sin(a) * v, { c: Math.random() < .45 ? 'cream' : Math.random() < .6 ? 'accent' : 'star', max: rand(.6, 1.6), r: rand(1, 2.6), grav: 620, drag: 1.1, tw: .3 });
  }
  for (let i = 0; i < 40; i++) addSpark(x, y + 16, rand(-520, 520), rand(-60, 10), { c: 'star', max: rand(.5, 1.1), r: rand(.8, 1.6), grav: 40, drag: 2.6 });   /* bụi lan sát mặt đất */
  rock.classList.remove('open', 'gone'); rock.hidden = false;
  setTimeout(() => { if (phase === 'rock') rock.focus({ preventScroll: true }); }, 700);
}

function openRock() {
  if (phase !== 'rock') return;
  setPhase('open');
  const [x, y] = rockAt();
  rock.classList.add('open'); flash('bloom');
  ring.t = 0; ring.x = x; ring.y = y;
  shell(x, y, 'peony', 'cream', .7); puff(x, y, 50, 1.2);
  buildDust({ x, y });
  setTimeout(() => rock.classList.add('gone'), 520);
}

function reveal() {
  if (phase === 'live') return;
  const quick = phase !== 'open';               /* bấm Bỏ qua: vào thẳng, không qua đoạn bụi sao */
  phase = 'live'; skipBtn.hidden = true; ambientIn = 3; hero.on = false;
  closeGate(); rock.classList.add('gone'); setTimeout(() => { rock.hidden = true; }, 800);
  if (dust.length) { dissolve = 0; for (const p of dust) { p.vx = rand(-26, 26); p.vy = rand(-42, 8); } }
  const c = $('#crest').getBoundingClientRect();           /* huy hiệu bay lên từ đúng chỗ thiên thạch */
  root.style.setProperty('--from-y', (quick || !c.height ? 30 : Math.round(rockAt()[1] - c.top - c.height / 2)) + 'px');
  root.classList.remove('intro'); page.inert = false;
  if (!reduce) { root.classList.add('entered'); setTimeout(() => root.classList.remove('entered'), 4200); }
  setTimeout(birthdayCheer, 1800);
  setTimeout(buildWall, 2400);                   /* trang chính đã yên rồi mới chuẩn bị tường ảnh của album */
}

skipBtn.addEventListener('click', () => { music.unlock(); if (phase === 'gate') music.start(); reveal(); });
rock.addEventListener('click', openRock);
