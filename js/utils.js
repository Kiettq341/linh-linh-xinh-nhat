'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body, page = $('#page');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const icon = (id, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const words = (el, text, start = 0) => { let i = start; text.split(/\s+/).forEach(w => { const s = mk('span', 'w'); s.style.setProperty('--i', i++); s.textContent = w; el.append(s, ' '); }); return i; };

let W = 0, H = 0, small = false;

let lite = 0;
const canvasDpr = () => Math.min(window.devicePixelRatio || 1, [small ? 1.5 : 2, small ? 1.15 : 1.5, 1][lite]);
function fitCanvas(canvas, g) {
  const dpr = canvasDpr();
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function thumbOf(src) {
  return !src || /^(data|blob):/i.test(src) ? '' : src.replace(/([^\/]+?)(\.[a-z0-9]+)?([?#].*)?$/i, 'thumbs/$1.jpg');
}
