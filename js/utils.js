/* =====================================================================
   utils.js · Đồ dùng chung
   Hàm tìm phần tử, số ngẫu nhiên, tạo phần tử, tách chữ thành từng từ,
   và kích thước màn hình hiện tại. Mọi tệp phía sau đều dùng tệp này.
   ===================================================================== */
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

/* Kích thước màn hình hiện tại. main.js cập nhật trong hàm resize() */
let W = 0, H = 0, small = false;

/* Đặt kích thước một canvas theo màn hình, tính cả màn hình nét cao (tối đa 2x) */
function fitCanvas(canvas, g) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
}
