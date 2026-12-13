'use strict';

if (CONFIG.cover) {
  const img = new Image(), tries = [thumbOf(CONFIG.cover), CONFIG.cover].filter(Boolean);
  img.alt = ''; img.decoding = 'async';
  if (CONFIG.coverFocus) img.style.objectPosition = CONFIG.coverFocus;
  img.onload = () => $('#disc').replaceChildren(img);
  img.onerror = () => { if (tries.length) img.src = tries.shift(); };
  img.src = tries.shift();
}
