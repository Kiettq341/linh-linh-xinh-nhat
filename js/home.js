'use strict';

if (CONFIG.cover) {
  const img = new Image();
  img.alt = '';
  img.onload = () => $('#disc').replaceChildren(img);
  img.src = CONFIG.cover;
}
