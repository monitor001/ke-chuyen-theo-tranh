// Trình vẽ minh họa SVG sách tranh tương tác: 20 bộ tranh × 4 khung = 80 cảnh.
// Mỗi cảnh được dựng theo đúng nội dung lời kể của khung đó; các nhân vật / đồ vật chính
// có class="hotspot" và data-hint lấy trực tiếp từ bảng HOTSPOT_AUDIO_KEYS để luôn khớp MP3.

import { HOTSPOT_AUDIO_KEYS } from './hotspot-audio.js';

const HINT_BY_KEY = Object.fromEntries(
  Object.entries(HOTSPOT_AUDIO_KEYS).map(([hint, key]) => [key, hint])
);

const H = (n) => HINT_BY_KEY[`hint-${String(n).padStart(3, '0')}`] || '';

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let svgUidSeq = 0;

function hot(n, content, extra = '') {
  const hint = typeof n === 'number' ? H(n) : n;
  if (!hint) return `<g${extra}>${content}</g>`;
  return `<g class="hotspot" data-hint="${esc(hint)}"${extra}>${content}</g>`;
}

function backdrop(uid, top, bottom) {
  return `
    <defs>
      <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="320" fill="url(#bg-${uid})"/>
  `;
}

function roomBackdrop(uid, wallTop, wallBot, floor, accent = '#fef3c7') {
  return `
    <defs>
      <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${wallTop}"/>
        <stop offset="100%" stop-color="${wallBot}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="320" fill="url(#bg-${uid})"/>
    <rect x="0" y="232" width="560" height="88" fill="${floor}"/>
    <rect x="0" y="226" width="560" height="8" fill="rgba(0,0,0,0.08)"/>
    <rect x="40" y="36" width="112" height="130" rx="10" fill="#dbeafe" stroke="#f5e6cc" stroke-width="8"/>
    <line x1="96" y1="36" x2="96" y2="166" stroke="#f5e6cc" stroke-width="5"/>
    <line x1="40" y1="101" x2="152" y2="101" stroke="#f5e6cc" stroke-width="5"/>
    <circle cx="96" cy="68" r="16" fill="${accent}" opacity="0.9"/>
  `;
}

function nightBackdrop(uid, top, bottom) {
  return `
    <defs>
      <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="320" fill="url(#bg-${uid})"/>
    <g fill="#fef08a">
      <circle cx="60" cy="42" r="2.2"/><circle cx="140" cy="66" r="1.8"/><circle cx="220" cy="30" r="2.4"/>
      <circle cx="310" cy="52" r="1.8"/><circle cx="500" cy="36" r="2.2"/><circle cx="420" cy="70" r="1.6"/>
      <circle cx="90" cy="112" r="1.6"/><circle cx="520" cy="112" r="1.8"/>
    </g>
  `;
}

function ground(y = 228, color = '#86efac', color2 = '#4ade80') {
  return `
    <path d="M0 ${y} Q140 ${y - 26} 280 ${y - 4} T560 ${y - 12} L560 320 L0 320 Z" fill="${color}"/>
    <path d="M0 ${y + 28} Q180 ${y + 8} 360 ${y + 32} T560 ${y + 22} L560 320 L0 320 Z" fill="${color2}" opacity="0.75"/>
  `;
}

function starsAround(cx, cy, count = 5, radius = 64, color = '#fde047') {
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    const sx = cx + Math.cos(a) * radius;
    const sy = cy + Math.sin(a) * radius;
    out += `<polygon points="${sx},${sy - 7} ${sx + 2},${sy - 2} ${sx + 7},${sy - 2} ${sx + 3},${sy + 2} ${sx + 4},${sy + 7} ${sx},${sy + 4} ${sx - 5},${sy + 7} ${sx - 4},${sy + 2} ${sx - 7},${sy - 2} ${sx - 2},${sy - 2}" fill="${color}" opacity="0.85"/>`;
  }
  return out;
}

function heartShape(x, y, s = 1, color = '#fb7185') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 12 C-18 -4 -14 -22 0 -14 C14 -22 18 -4 0 12 Z" fill="${color}"/></g>`;
}

function rabbit(x, y, s = 1, happy = true, hk = 41) {
  const body = `
    <ellipse cx="0" cy="24" rx="22" ry="26" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <circle cx="0" cy="-6" r="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <ellipse cx="-8" cy="-34" rx="6" ry="19" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <ellipse cx="8" cy="-34" rx="6" ry="19" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <ellipse cx="-8" cy="-33" rx="3" ry="12" fill="#fbcfe8"/>
    <ellipse cx="8" cy="-33" rx="3" ry="12" fill="#fbcfe8"/>
    <circle cx="-6" cy="-9" r="2.5" fill="#1e293b"/><circle cx="6" cy="-9" r="2.5" fill="#1e293b"/>
    <circle cx="0" cy="-3" r="2.8" fill="#f472b6"/>
    ${happy
      ? '<path d="M-5 3 Q0 8 5 3" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : '<path d="M-4 5 Q0 2 4 5" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'}
    <ellipse cx="17" cy="30" rx="6" ry="7" fill="#f1f5f9"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function squirrel(x, y, s = 1, hk = 46) {
  const body = `
    <path d="M15 28 Q48 20 43 -13 Q31 -30 17 -11 Q28 4 11 18 Z" fill="#b45309"/>
    <ellipse cx="0" cy="23" rx="18" ry="22" fill="#d97706"/>
    <ellipse cx="-4" cy="25" rx="10" ry="14" fill="#fde68a"/>
    <circle cx="-2" cy="-6" r="15" fill="#d97706"/>
    <polygon points="-14,-15 -8,-29 -2,-16" fill="#d97706"/>
    <polygon points="2,-16 8,-29 13,-15" fill="#d97706"/>
    <circle cx="-7" cy="-8" r="2.4" fill="#1e293b"/><circle cx="3" cy="-8" r="2.4" fill="#1e293b"/>
    <path d="M-5 -1 Q-1 3 3 -1" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-9" cy="3" rx="3" ry="2" fill="#fed7aa"/><ellipse cx="9" cy="3" rx="3" ry="2" fill="#fed7aa"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function carrot(x, y, s = 1, hk = 4) {
  const body = `
    <circle cx="0" cy="6" r="24" fill="transparent"/>
    <path d="M0 -8 Q-6 -20 -10 -14 M0 -8 Q0 -22 4 -16 M0 -8 Q8 -18 10 -12" stroke="#16a34a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <polygon points="-10,-6 10,-6 0,28" fill="#f97316"/>
    <line x1="-5" y1="4" x2="3" y2="4" stroke="#fdba74" stroke-width="2"/>
    <line x1="-3" y1="12" x2="4" y2="12" stroke="#fdba74" stroke-width="2"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function turtle(x, y, s = 1, hk = 12) {
  const body = `
    <ellipse cx="-16" cy="18" rx="8" ry="6" fill="#4ade80"/>
    <ellipse cx="14" cy="18" rx="8" ry="6" fill="#4ade80"/>
    <path d="M-28 16 A28 24 0 0 1 28 16 Z" fill="#15803d"/>
    <path d="M-18 14 Q0 -4 18 14 M-8 -6 L-8 15 M8 -6 L8 15" stroke="#86efac" stroke-width="2.5" fill="none"/>
    <circle cx="34" cy="6" r="12" fill="#4ade80"/>
    <circle cx="38" cy="3" r="2.2" fill="#14532d"/>
    <path d="M35 10 Q39 13 43 10" stroke="#14532d" stroke-width="2" fill="none" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function bear(x, y, s = 1, hk = 36) {
  const body = `
    <circle cx="-18" cy="-62" r="9" fill="#92400e"/><circle cx="18" cy="-62" r="9" fill="#92400e"/>
    <ellipse cx="0" cy="24" rx="26" ry="28" fill="#b45309"/>
    <ellipse cx="0" cy="28" rx="14" ry="16" fill="#fde68a"/>
    <circle cx="0" cy="-6" r="22" fill="#b45309"/>
    <ellipse cx="0" cy="1" rx="10" ry="8" fill="#fde68a"/>
    <circle cx="-8" cy="-10" r="2.6" fill="#1e293b"/><circle cx="8" cy="-10" r="2.6" fill="#1e293b"/>
    <circle cx="0" cy="-3" r="3" fill="#451a03"/>
    <path d="M-5 4 Q0 8 5 4" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-26" cy="24" rx="8" ry="12" fill="#b45309"/><ellipse cx="26" cy="24" rx="8" ry="12" fill="#b45309"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function cat(x, y, s = 1, hasHat = false, hk = 63) {
  const body = `
    <path d="M20 26 Q44 18 39 -3" stroke="#334155" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="22" rx="20" ry="24" fill="#334155"/>
    <ellipse cx="0" cy="24" rx="10" ry="13" fill="#64748b"/>
    <circle cx="0" cy="-6" r="18" fill="#334155"/>
    <polygon points="-16,-16 -10,-33 -2,-20" fill="#334155"/><polygon points="2,-20 10,-33 16,-16" fill="#334155"/>
    <polygon points="-11,-18 -9,-27 -5,-21" fill="#fbcfe8"/><polygon points="5,-21 9,-27 11,-18" fill="#fbcfe8"/>
    <circle cx="-6" cy="-8" r="3" fill="#fde047"/><circle cx="6" cy="-8" r="3" fill="#fde047"/>
    <circle cx="0" cy="-2" r="2.2" fill="#f472b6"/>
    <path d="M-16 -8 L-25 -10 M-16 -4 L-25 -3 M16 -8 L25 -10 M16 -4 L25 -3" stroke="#94a3b8" stroke-width="1.4"/>
    ${hasHat ? '<path d="M-17 -20 Q0 -44 17 -20 Z" fill="#ef4444"/><rect x="-22" y="-22" width="44" height="6" rx="3" fill="#dc2626"/>' : ''}
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function dog(x, y, s = 1, hk = 59) {
  const body = `
    <path d="M18 22 Q42 8 38 -14" stroke="#d97706" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="20" rx="24" ry="22" fill="#d97706"/>
    <ellipse cx="0" cy="22" rx="12" ry="14" fill="#fde68a"/>
    <circle cx="0" cy="-8" r="18" fill="#d97706"/>
    <ellipse cx="-17" cy="-6" rx="7" ry="15" fill="#92400e"/><ellipse cx="17" cy="-6" rx="7" ry="15" fill="#92400e"/>
    <circle cx="-6" cy="-12" r="2.5" fill="#1e293b"/><circle cx="6" cy="-12" r="2.5" fill="#1e293b"/>
    <ellipse cx="0" cy="-4" rx="8" ry="6" fill="#fde68a"/>
    <circle cx="0" cy="-6" r="2.8" fill="#451a03"/>
    <path d="M-4 1 Q0 5 4 1" stroke="#451a03" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M-6 8 Q0 14 6 8" stroke="#f472b6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function fox(x, y, s = 1, hk = 86) {
  const body = `
    <path d="M18 22 Q48 14 42 -18 Q28 -6 14 -8 Z" fill="#ea580c"/>
    <path d="M41 -18 Q46 0 36 4" stroke="#fff7ed" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="20" rx="20" ry="21" fill="#ea580c"/>
    <ellipse cx="0" cy="23" rx="11" ry="13" fill="#fff7ed"/>
    <circle cx="0" cy="-8" r="17" fill="#ea580c"/>
    <polygon points="-16,-17 -10,-35 -2,-21" fill="#ea580c"/><polygon points="2,-21 10,-35 16,-17" fill="#ea580c"/>
    <polygon points="-11,-19 -9,-28 -5,-22" fill="#fed7aa"/><polygon points="5,-22 9,-28 11,-19" fill="#fed7aa"/>
    <ellipse cx="0" cy="-1" rx="9" ry="7" fill="#fff7ed"/>
    <circle cx="-6" cy="-11" r="2.4" fill="#1e293b"/><circle cx="6" cy="-11" r="2.4" fill="#1e293b"/>
    <circle cx="0" cy="-4" r="2.4" fill="#431407"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function duck(x, y, s = 1, hk = 57) {
  const body = `
    <ellipse cx="0" cy="14" rx="23" ry="16" fill="#fde047"/>
    <circle cx="15" cy="-7" r="14" fill="#fde047"/>
    <polygon points="26,-8 38,-4 26,0" fill="#f97316"/>
    <path d="M-12 10 Q2 2 12 12 Q0 18 -12 10 Z" fill="#facc15" stroke="#eab308" stroke-width="1.5"/>
    <circle cx="18" cy="-11" r="2.4" fill="#1e293b"/>
    <path d="M-16 24 Q-4 34 10 24" stroke="#f97316" stroke-width="3" fill="none" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function chick(x, y, s = 1, hk = 56) {
  const body = `
    <circle cx="0" cy="11" r="16" fill="#fde047"/>
    <circle cx="0" cy="-11" r="12" fill="#fde047"/>
    <polygon points="10,-12 19,-9 10,-6" fill="#ea580c"/>
    <circle cx="4" cy="-15" r="2.2" fill="#1e293b"/>
    <path d="M-8 8 Q-17 10 -14 16" fill="none" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-7 27 L-7 33 M6 27 L6 33" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function elephant(x, y, s = 1, hk = 75) {
  const body = `
    <circle cx="-32" cy="4" r="14" fill="#cbd5e1"/><circle cx="34" cy="4" r="14" fill="#cbd5e1"/>
    <circle cx="0" cy="-2" r="34" fill="#94a3b8"/>
    <circle cx="-34" cy="-6" r="16" fill="#cbd5e1"/><circle cx="34" cy="-6" r="16" fill="#cbd5e1"/>
    <circle cx="0" cy="-34" r="26" fill="#94a3b8"/>
    <path d="M0 -22 Q16 -4 6 20" fill="none" stroke="#94a3b8" stroke-width="14" stroke-linecap="round"/>
    <circle cx="-10" cy="-38" r="3" fill="#1e293b"/><circle cx="10" cy="-38" r="3" fill="#1e293b"/>
    <path d="M-10 -27 Q0 -18 10 -27" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function bird(x, y, s = 1, hk = 15) {
  const body = `
    <ellipse cx="0" cy="0" rx="16" ry="12" fill="#38bdf8"/>
    <circle cx="12" cy="-10" r="9" fill="#38bdf8"/>
    <polygon points="21,-11 31,-8 21,-5" fill="#f59e0b"/>
    <path d="M-10 0 Q0 -10 10 -2 Q0 4 -10 0 Z" fill="#7dd3fc"/>
    <path d="M-14 4 Q-22 -2 -18 -10 Q-10 -4 -12 4" fill="#0ea5e9"/>
    <circle cx="15" cy="-12" r="1.8" fill="#1e293b"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function bigBird(x, y, s = 1, hk = 92) {
  const body = `
    <path d="M30 14 Q66 0 58 -34 Q42 -14 24 -8 Z" fill="#f97316"/>
    <path d="M56 -34 Q64 -10 50 2" stroke="#ef4444" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="6" rx="26" ry="20" fill="#f97316"/>
    <ellipse cx="4" cy="12" rx="14" ry="11" fill="#fde68a"/>
    <circle cx="-16" cy="-16" r="14" fill="#ef4444"/>
    <polygon points="-28,-17 -40,-13 -28,-9" fill="#facc15"/>
    <circle cx="-20" cy="-19" r="2.6" fill="#fff"/>
    <path d="M-28 -30 Q-22 -42 -12 -34 M-10 -30 Q-4 -42 6 -32" fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round"/>
    <path d="M-8 22 L-8 28 M8 22 L8 28" stroke="#facc15" stroke-width="3.4" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function caterpillar(x, y, s = 1, hk = 65) {
  const body = `
    <circle cx="-38" cy="2" r="13" fill="#4ade80"/><circle cx="-16" cy="0" r="13" fill="#22c55e"/>
    <circle cx="6" cy="0" r="13" fill="#4ade80"/><circle cx="27" cy="-2" r="14" fill="#22c55e"/>
    <circle cx="31" cy="-8" r="2.2" fill="#14532d"/><path d="M28 0 Q32 3 36 0" stroke="#14532d" stroke-width="1.8" fill="none"/>
    <path d="M28 -14 Q30 -22 36 -20 M34 -14 Q38 -20 42 -18" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round"/>
    <path d="M-30 10 L-30 15 M-12 10 L-12 15 M8 10 L8 15 M20 10 L20 15" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function butterfly(x, y, s = 1, hk = 68) {
  const body = `
    <ellipse cx="-32" cy="-14" rx="32" ry="21" transform="rotate(-22 -32 -14)" fill="#fb923c"/>
    <ellipse cx="32" cy="-14" rx="32" ry="21" transform="rotate(22 32 -14)" fill="#fb923c"/>
    <ellipse cx="-24" cy="18" rx="22" ry="15" fill="#a855f7"/>
    <ellipse cx="24" cy="18" rx="22" ry="15" fill="#a855f7"/>
    <circle cx="-32" cy="-14" r="6" fill="#fde68a"/><circle cx="32" cy="-14" r="6" fill="#fde68a"/>
    <rect x="-5" y="-24" width="10" height="52" rx="5" fill="#451a03"/>
    <path d="M-2 -24 Q-12 -40 -16 -46 M2 -24 Q12 -40 16 -46" fill="none" stroke="#451a03" stroke-width="2.4" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function bee(x, y, s = 1, hk = 70) {
  const body = `
    <ellipse cx="-9" cy="-16" rx="15" ry="9" fill="#e0f2fe" opacity="0.85"/>
    <ellipse cx="9" cy="-16" rx="15" ry="9" fill="#e0f2fe" opacity="0.85"/>
    <ellipse cx="0" cy="0" rx="23" ry="16" fill="#facc15"/>
    <line x1="-8" y1="-15" x2="-8" y2="15" stroke="#1e293b" stroke-width="5"/>
    <line x1="4" y1="-16" x2="4" y2="15" stroke="#1e293b" stroke-width="5"/>
    <line x1="14" y1="-13" x2="14" y2="13" stroke="#1e293b" stroke-width="5"/>
    <circle cx="-17" cy="-3" r="2.4" fill="#1e293b"/>
    <path d="M-22 -2 Q-32 -4 -34 0" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="2" r="4" fill="#fde047"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function goldfish(x, y, s = 1, hk = 84) {
  const body = `
    <ellipse cx="0" cy="0" rx="25" ry="15" fill="#f97316"/>
    <polygon points="21,0 40,-14 40,14" fill="#fb923c"/>
    <path d="M-6 -14 Q2 -25 10 -14 Z" fill="#fdba74"/>
    <circle cx="-12" cy="-3" r="2.6" fill="#1e293b"/>
    <path d="M-22 4 Q-14 8 -7 4" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="4" cy="2" r="2" fill="#fff7ed" opacity="0.6"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function waterDrop(x, y, s = 1, hk = 17) {
  const body = `
    <path d="M0 -28 C16 -6 22 6 22 16 A22 22 0 1 1 -22 16 C-22 6 -16 -6 0 -28 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/>
    <circle cx="-7" cy="12" r="2.6" fill="#082f49"/><circle cx="7" cy="12" r="2.6" fill="#082f49"/>
    <path d="M-5 20 Q0 25 5 20" stroke="#082f49" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hot(hk, body)}</g>`;
}

function child(x, y, s = 1, opts = {}, hk = 0) {
  const hair = opts.hair || '#3f2a1d';
  const dress = opts.dress || (opts.girl ? '#f9a8d4' : '#60a5fa');
  const body = `
    <ellipse cx="0" cy="18" rx="17" ry="22" fill="${dress}"/>
    <circle cx="0" cy="-14" r="16" fill="#fcd5b5"/>
    <path d="M-16 -18 Q-12 -38 0 -32 Q12 -38 16 -18 Q8 -24 0 -22 Q-8 -24 -16 -18 Z" fill="${hair}"/>
    ${opts.girl ? `<path d="M-16 -22 Q-24 -4 -20 8 L-14 4 Z" fill="${hair}"/><path d="M16 -22 Q24 -4 20 8 L14 4 Z" fill="${hair}"/>` : ''}
    <circle cx="-6" cy="-14" r="2.5" fill="#1e293b"/><circle cx="6" cy="-14" r="2.5" fill="#1e293b"/>
    <path d="M-5 -8 Q0 -3 5 -8" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${opts.armsUp ? '<path d="M-17 6 Q-32 -6 -28 -18 M17 6 Q32 -6 28 -18" fill="none" stroke="#fcd5b5" stroke-width="6" stroke-linecap="round"/>' : '<path d="M-17 8 Q-28 18 -24 26 M17 8 Q28 18 24 26" fill="none" stroke="#fcd5b5" stroke-width="6" stroke-linecap="round"/>'}
    <rect x="-11" y="34" width="8" height="10" rx="3" fill="#475569"/><rect x="3" y="34" width="8" height="10" rx="3" fill="#475569"/>
  `;
  return `<g transform="translate(${x},${y}) scale(${s})">${hk ? hot(hk, body) : body}</g>`;
}

// ============================================================
// Phụ kiện / bối cảnh
// ============================================================
function sun(x, y, hk = 1) {
  const body = `
    <circle cx="${x}" cy="${y}" r="38" fill="#fde047" opacity="0.28"/>
    <circle cx="${x}" cy="${y}" r="24" fill="#facc15"/>
    <circle cx="${x - 7}" cy="${y - 3}" r="2.4" fill="#713f12"/><circle cx="${x + 7}" cy="${y - 3}" r="2.4" fill="#713f12"/>
    <path d="M${x - 6} ${y + 6} Q${x} ${y + 12} ${x + 6} ${y + 6}" stroke="#713f12" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <g stroke="#facc15" stroke-width="4" stroke-linecap="round">
      <line x1="${x}" y1="${y - 38}" x2="${x}" y2="${y - 30}"/><line x1="${x + 30}" y1="${y}" x2="${x + 38}" y2="${y}"/>
      <line x1="${x - 30}" y1="${y}" x2="${x - 38}" y2="${y}"/><line x1="${x + 22}" y1="${y - 22}" x2="${x + 28}" y2="${y - 28}"/>
      <line x1="${x - 22}" y1="${y - 22}" x2="${x - 28}" y2="${y - 28}"/>
    </g>
  `;
  return hk ? hot(hk, body) : `<g>${body}</g>`;
}

function cloud(x, y, color = '#ffffff', hk = 2) {
  const body = `<g transform="translate(${x},${y})">
    <circle cx="0" cy="10" r="16" fill="${color}"/><circle cx="20" cy="4" r="20" fill="${color}"/>
    <circle cx="42" cy="10" r="15" fill="${color}"/><rect x="0" y="10" width="42" height="16" rx="8" fill="${color}"/>
    <circle cx="12" cy="10" r="2" fill="#64748b"/><circle cx="28" cy="10" r="2" fill="#64748b"/>
  </g>`;
  return hk ? hot(hk, body) : `<g>${body}</g>`;
}

function moon(x, y, r = 22, hk = 0, full = true) {
  const body = full
    ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#fef08a"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#fde68a"/><circle cx="${x + r * 0.32}" cy="${y + r * 0.28}" r="${r * 0.22}" fill="#fde68a"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fef08a"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.15}" r="${r * 0.82}" fill="#1e1b4b"/>`;
  return hk ? hot(hk, body) : `<g>${body}</g>`;
}

function tree(x, y, s = 1, leaf = '#16a34a') {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-9" y="-66" width="18" height="68" rx="6" fill="#7c4a24"/>
    <circle cx="0" cy="-82" r="32" fill="${leaf}"/><circle cx="-28" cy="-64" r="22" fill="${leaf}"/>
    <circle cx="28" cy="-64" r="22" fill="${leaf}"/><circle cx="-10" cy="-84" r="12" fill="#22c55e" opacity="0.6"/>
  </g>`;
}

function pine(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-5" y="-18" width="10" height="20" fill="#5b3a22"/>
    <polygon points="0,-92 -28,-42 28,-42" fill="#166534"/><polygon points="0,-68 -36,-14 36,-14" fill="#15803d"/>
  </g>`;
}

function branch(x1, y1, x2, y2) {
  return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 26} ${x2} ${y2}" stroke="#78350f" stroke-width="12" fill="none" stroke-linecap="round"/>`;
}

function flower(x, y, color = '#f472b6', hk = 0, s = 1) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 0 L0 -26" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-10" cy="-30" r="8" fill="${color}"/><circle cx="10" cy="-30" r="8" fill="${color}"/>
    <circle cx="0" cy="-40" r="8" fill="${color}"/><circle cx="-7" cy="-22" r="7" fill="${color}"/><circle cx="7" cy="-22" r="7" fill="${color}"/>
    <circle cx="0" cy="-30" r="6" fill="#fde047"/>
  </g>`;
  return hk ? hot(hk, body) : `<g>${body}</g>`;
}

function sunflower(x, y, s = 1, hk = 71) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-6" y="-74" width="12" height="76" rx="5" fill="#15803d"/>
    <g fill="#facc15"><ellipse cx="0" cy="-108" rx="12" ry="24"/><ellipse cx="0" cy="-44" rx="12" ry="24"/><ellipse cx="-32" cy="-76" rx="24" ry="12"/><ellipse cx="32" cy="-76" rx="24" ry="12"/></g>
    <circle cx="0" cy="-76" r="24" fill="#78350f"/>
    <circle cx="-8" cy="-82" r="10" fill="#92400e" opacity="0.6"/>
    <ellipse cx="-22" cy="-34" rx="18" ry="9" fill="#22c55e" transform="rotate(-22 -22 -34)"/>
    <ellipse cx="22" cy="-50" rx="18" ry="9" fill="#16a34a" transform="rotate(22 22 -50)"/>
  </g>`;
  return hot(hk, body);
}

function house(x, y, s = 1, roof = '#b91c1c', hk = 0) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-50" y="-58" width="100" height="60" rx="5" fill="#f5d0a9"/>
    <polygon points="-62,-58 0,-102 62,-58" fill="${roof}"/>
    <rect x="-16" y="-34" width="32" height="36" rx="4" fill="#7c2d12"/>
    <rect x="-40" y="-42" width="18" height="18" rx="3" fill="#fde68a"/>
    <rect x="22" y="-42" width="18" height="18" rx="3" fill="#fde68a"/>
    <rect x="20" y="-88" width="14" height="26" fill="#92400e"/>
  </g>`;
  return hk ? hot(hk, body) : `<g>${body}</g>`;
}

function starFruit(x, y, s = 1, hk = 91) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="26" fill="transparent"/>
    <polygon points="0,-17 5,-5 18,-4 8,5 11,18 0,10 -11,18 -8,5 -18,-4 -5,-5" fill="#facc15" stroke="#eab308" stroke-width="1.5"/>
    <path d="M0 -10 Q3 -16 6 -18" stroke="#a16207" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`;
  return hot(hk, body);
}

function sofa(x, y, s = 1, hk = 25) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-78" y="-44" width="156" height="66" rx="16" fill="#fb923c"/>
    <rect x="-70" y="-80" width="140" height="50" rx="18" fill="#fdba74"/>
    <rect x="-86" y="-58" width="26" height="76" rx="12" fill="#fb923c"/>
    <rect x="60" y="-58" width="26" height="76" rx="12" fill="#fb923c"/>
    <rect x="-54" y="20" width="14" height="12" rx="4" fill="#7c2d12"/><rect x="40" y="20" width="14" height="12" rx="4" fill="#7c2d12"/>
  </g>`;
  return hot(hk, body);
}

function toyBasket(x, y, s = 1, hk = 27) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-46 -48 L46 -48 L38 18 L-38 18 Z" fill="#93c5fd" stroke="#3b82f6" stroke-width="4"/>
    <path d="M-40 -48 Q0 -78 40 -48" fill="none" stroke="#3b82f6" stroke-width="5"/>
    <circle cx="-18" cy="-28" r="10" fill="#fde047"/><rect x="8" y="-40" width="18" height="18" rx="4" fill="#f472b6"/>
    <path d="M-46 -12 L46 -12" stroke="#60a5fa" stroke-width="3"/>
  </g>`;
  return hot(hk, body);
}

function redHat(x, y, s = 1, hk = 28) {
  const body = `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="26" fill="transparent"/>
    <path d="M-22 6 Q0 -34 22 6 Z" fill="#ef4444"/>
    <rect x="-28" y="4" width="56" height="8" rx="4" fill="#dc2626"/>
    <circle cx="0" cy="-22" r="5" fill="#fde047"/>
  </g>`;
  return hot(hk, body);
}

function pot(x, y, s = 1, hk = 31) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <polygon points="-46,32 46,32 34,86 -34,86" fill="#ea580c"/>
    <rect x="-52" y="24" width="104" height="14" rx="6" fill="#c2410c"/>
    <ellipse cx="0" cy="26" rx="44" ry="9" fill="#7c2d12"/>
  </g>`);
}

function seed(x, y, hk = 32) {
  return hot(hk, `<g transform="translate(${x},${y})">
    <circle cx="0" cy="0" r="24" fill="transparent"/>
    <ellipse cx="0" cy="0" rx="12" ry="8" fill="#fef08a" stroke="#d97706" stroke-width="2"/>
    <path d="M-4 -2 Q0 4 4 -2" stroke="#b45309" stroke-width="1.6" fill="none"/>
  </g>`);
}

function wateringCan(x, y, s = 1, hk = 33) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-34" y="-46" width="62" height="48" rx="10" fill="#0ea5e9"/>
    <rect x="-20" y="-56" width="34" height="12" rx="5" fill="#0284c7"/>
    <path d="M28 -30 L62 -8" stroke="#0284c7" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="64" cy="-6" rx="12" ry="8" fill="#38bdf8" transform="rotate(24 64 -6)"/>
    <path d="M-34 -34 Q-58 -40 -54 -16 Q-40 -14 -34 -24" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
  </g>`);
}

function beanPlant(x, y, s = 1, hk = 34, stage = 3) {
  let body = `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 0 L0 ${stage === 1 ? -48 : stage === 2 ? -96 : -140}" stroke="#16a34a" stroke-width="${stage === 1 ? 5 : 8}" stroke-linecap="round"/>`;
  if (stage >= 2) {
    body += `<ellipse cx="-32" cy="-76" rx="26" ry="12" fill="#22c55e" transform="rotate(-24 -32 -76)"/>
      <ellipse cx="32" cy="-104" rx="26" ry="12" fill="#16a34a" transform="rotate(24 32 -104)"/>`;
  }
  if (stage >= 3) {
    body += `<ellipse cx="-34" cy="-126" rx="26" ry="12" fill="#22c55e" transform="rotate(-22 -34 -126)"/>
      <ellipse cx="30" cy="-58" rx="22" ry="10" fill="#16a34a" transform="rotate(20 30 -58)"/>`;
  }
  body += '</g>';
  return hot(hk, body);
}

function whiteFlower(x, y, s = 1, hk = 35) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="26" fill="transparent"/>
    <g fill="#ffffff"><circle cx="-13" cy="-6" r="12"/><circle cx="13" cy="-6" r="12"/><circle cx="0" cy="-20" r="12"/><circle cx="-9" cy="8" r="10"/><circle cx="9" cy="8" r="10"/></g>
    <circle cx="0" cy="-4" r="9" fill="#facc15"/>
  </g>`);
}

function umbrella(x, y, s = 1, hk = 37) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-64 0 A64 52 0 0 1 64 0 Z" fill="#f43f5e"/>
    <path d="M-34 0 A34 50 0 0 1 34 0 Z" fill="#facc15"/>
    <path d="M-14 0 A14 47 0 0 1 14 0 Z" fill="#38bdf8"/>
    <path d="M-64 0 Q-48 12 -34 0 Q-18 12 0 0 Q18 12 34 0 Q48 12 64 0" fill="none" stroke="#fff7ed" stroke-width="3"/>
    <line x1="0" y1="0" x2="0" y2="86" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
    <path d="M0 86 Q0 98 -12 96" fill="none" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
  </g>`);
}

function train(x, y, s = 1, hk = 44) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-170" y="-92" width="110" height="82" rx="14" fill="#ef4444"/>
    <rect x="-54" y="-86" width="112" height="76" rx="14" fill="#3b82f6"/>
    <rect x="66" y="-78" width="104" height="68" rx="14" fill="#8b5cf6"/>
    <rect x="-150" y="-74" width="30" height="26" rx="5" fill="#fef08a"/><rect x="-104" y="-74" width="30" height="26" rx="5" fill="#fef08a"/>
    <rect x="-32" y="-64" width="30" height="26" rx="5" fill="#fef08a"/><rect x="14" y="-64" width="30" height="26" rx="5" fill="#fef08a"/>
    <rect x="88" y="-60" width="30" height="26" rx="5" fill="#fef08a"/><rect x="128" y="-60" width="26" height="26" rx="5" fill="#fef08a"/>
    <rect x="-152" y="-122" width="20" height="34" rx="4" fill="#fbbf24"/>
    <circle cx="-142" cy="-134" r="14" fill="#e2e8f0" opacity="0.8"/><circle cx="-118" cy="-146" r="18" fill="#e2e8f0" opacity="0.55"/>
    <circle cx="-142" cy="-4" r="18" fill="#fde68a"/><circle cx="-88" cy="-4" r="18" fill="#fde68a"/>
    <circle cx="-24" cy="-4" r="17" fill="#fde68a"/><circle cx="34" cy="-4" r="17" fill="#fde68a"/>
    <circle cx="96" cy="-4" r="17" fill="#fde68a"/><circle cx="148" cy="-4" r="17" fill="#fde68a"/>
  </g>`);
}

function cake(x, y, s = 1, hk = 53, candles = 1) {
  const c = candles === 1
    ? '<rect x="-4" y="-82" width="8" height="24" fill="#facc15"/><circle cx="0" cy="-86" r="6" fill="#f97316"/>'
    : '<rect x="-18" y="-82" width="7" height="24" fill="#facc15"/><circle cx="-15" cy="-86" r="5" fill="#f97316"/><rect x="-4" y="-86" width="7" height="28" fill="#facc15"/><circle cx="0" cy="-90" r="5" fill="#f97316"/><rect x="11" y="-82" width="7" height="24" fill="#facc15"/><circle cx="15" cy="-86" r="5" fill="#f97316"/>';
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-56" y="-58" width="112" height="56" rx="12" fill="#fbcfe8"/>
    <path d="M-56 -58 Q-42 -72 -28 -58 Q-14 -72 0 -58 Q14 -72 28 -58 Q42 -72 56 -58" fill="none" stroke="#fff7ed" stroke-width="8"/>
    <circle cx="-30" cy="-40" r="6" fill="#f472b6"/><circle cx="0" cy="-46" r="6" fill="#ef4444"/><circle cx="30" cy="-40" r="6" fill="#f472b6"/>
    ${c}
    <rect x="-64" y="-4" width="128" height="10" rx="5" fill="#e2e8f0"/>
  </g>`);
}

function ball(x, y, s = 1, hk = 60) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="22" fill="#ef4444"/>
    <path d="M-15 -14 Q0 0 -15 14 M15 -14 Q0 0 15 14" stroke="#fef08a" stroke-width="3" fill="none"/>
    <ellipse cx="-6" cy="-8" rx="6" ry="4" fill="#fff" opacity="0.35"/>
  </g>`);
}

function leaf(x, y, s = 1, hk = 64) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-56 0 Q0 -46 58 0 Q0 42 -56 0 Z" fill="#22c55e"/>
    <path d="M-48 0 Q0 -4 50 0" stroke="#15803d" stroke-width="3" fill="none"/>
    <path d="M-22 -2 Q-16 -18 -6 -22 M6 -2 Q12 -16 22 -18 M22 -2 Q30 -10 38 -10" stroke="#15803d" stroke-width="2.4" fill="none"/>
  </g>`);
}

function cocoon(x, y, s = 1, hk = 66, crack = false) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="30" ry="48" fill="#fef3c7" stroke="#d97706" stroke-width="4"/>
    <path d="M-18 -34 Q0 -44 18 -34 M-22 -14 Q0 -24 22 -14 M-22 12 Q0 2 22 12 M-14 34 Q0 26 14 34" fill="none" stroke="#f59e0b" stroke-width="2.4" opacity="0.7"/>
    ${crack ? '<path d="M-8 -24 L6 0 L-8 22 L10 40" fill="none" stroke="#b45309" stroke-width="3.4" stroke-linecap="round"/><circle cx="26" cy="-22" r="4" fill="#fde047"/><circle cx="-30" cy="14" r="3" fill="#fde047"/>' : ''}
  </g>`);
}

function beeHive(x, y, s = 1, hk = 69) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-46 26 Q-56 -28 -20 -56 L20 -56 Q56 -28 46 26 Q0 40 -46 26 Z" fill="#f59e0b"/>
    <path d="M-46 4 Q0 18 46 4 M-42 -20 Q0 -6 42 -20 M-32 -38 Q0 -28 32 -38" fill="none" stroke="#b45309" stroke-width="4"/>
    <ellipse cx="0" cy="30" rx="14" ry="6" fill="#78350f"/>
    <path d="M0 -56 L0 -78" stroke="#78350f" stroke-width="5"/>
  </g>`);
}

function honeycomb(x, y, s = 1, hk = 74) {
  const cell = (cx, cy) => `<polygon points="${cx},${cy - 24} ${cx + 20},${cy - 12} ${cx + 20},${cy + 12} ${cx},${cy + 24} ${cx - 20},${cy + 12} ${cx - 20},${cy - 12}" fill="#fde047" stroke="#b45309" stroke-width="4"/>`;
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    ${cell(0, -22)}${cell(0, 26)}${cell(-36, 2)}${cell(36, 2)}
    <circle cx="0" cy="26" r="9" fill="#f59e0b" opacity="0.6"/>
  </g>`);
}

function giftBag(x, y, s = 1, hk = 93) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-42 -40 L42 -40 L34 24 Q0 36 -34 24 Z" fill="#f59e0b"/>
    <path d="M-42 -40 Q0 -66 42 -40" fill="none" stroke="#b45309" stroke-width="5"/>
    <path d="M-20 -10 Q0 6 20 -10" fill="none" stroke="#fde047" stroke-width="5"/>
    <circle cx="0" cy="-10" r="7" fill="#fee2e2"/>
  </g>`);
}

function starLantern(x, y, s = 1, hk = 95) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="54" fill="#fde047" opacity="0.2"/>
    <polygon points="0,-52 16,-18 52,-14 26,8 34,44 0,26 -34,44 -26,8 -52,-14 -16,-18" fill="#ef4444" stroke="#facc15" stroke-width="5"/>
    <circle cx="0" cy="-4" r="8" fill="#fde047"/>
    <line x1="0" y1="44" x2="0" y2="86" stroke="#78350f" stroke-width="5"/>
    <path d="M0 86 Q-14 96 -24 88" fill="none" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
  </g>`);
}

function banyanWithCuoi(x, y, s = 1, hk = 96) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-14 14 Q-22 -50 -8 -94 L10 -94 Q24 -46 16 14 Z" fill="#5b3a22"/>
    <path d="M-4 -76 Q-42 -88 -64 -122 M6 -84 Q44 -94 68 -122" fill="none" stroke="#5b3a22" stroke-width="10" stroke-linecap="round"/>
    <g fill="#14532d"><circle cx="-54" cy="-128" r="34"/><circle cx="0" cy="-146" r="44"/><circle cx="56" cy="-126" r="34"/><circle cx="-24" cy="-104" r="26"/><circle cx="28" cy="-106" r="26"/></g>
    <circle cx="18" cy="-22" r="16" fill="#fcd5b5"/><path d="M0 -32 Q18 -44 36 -30 Q18 -38 0 -30 Z" fill="#1f2937"/>
    <circle cx="12" cy="-22" r="2.4" fill="#1e293b"/><circle cx="24" cy="-22" r="2.4" fill="#1e293b"/>
    <path d="M13 -15 Q18 -10 23 -15" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="18" cy="6" rx="17" ry="18" fill="#86efac"/>
  </g>`);
}

function mooncakeTray(x, y, s = 1, hk = 97) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="110" ry="26" fill="#b45309"/>
    <ellipse cx="0" cy="-4" rx="98" ry="20" fill="#d97706"/>
    <circle cx="-54" cy="-20" r="20" fill="#f59e0b"/><circle cx="-54" cy="-20" r="12" fill="#fbbf24"/>
    <circle cx="0" cy="-24" r="22" fill="#fde68a"/><circle cx="0" cy="-24" r="12" fill="#fef3c7"/>
    <circle cx="54" cy="-18" r="18" fill="#f97316"/><circle cx="54" cy="-18" r="10" fill="#fdba74"/>
    <circle cx="-24" cy="-36" r="10" fill="#ef4444"/><circle cx="24" cy="-38" r="10" fill="#22c55e"/>
  </g>`);
}

function blocks(x, y, s = 1, hk = 98, colors = ['#3b82f6', '#22c55e', '#ef4444', '#facc15'], fallen = false) {
  let body;
  if (fallen) {
    body = `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="0" r="46" fill="transparent"/>
      <rect x="-78" y="-6" width="66" height="38" rx="7" transform="rotate(-16 -45 13)" fill="#3b82f6"/>
      <rect x="-8" y="2" width="58" height="32" rx="7" transform="rotate(18 21 18)" fill="#22c55e"/>
      <rect x="48" y="-4" width="46" height="30" rx="7" transform="rotate(-24 71 11)" fill="#ef4444"/>
      <rect x="-28" y="-44" width="42" height="30" rx="7" transform="rotate(32 -7 -29)" fill="#facc15"/>
    </g>`;
  } else {
    const base = `<rect x="-34" y="-38" width="68" height="38" rx="7" fill="${colors[0]}"/>`;
    const mid = `<rect x="-25" y="-74" width="50" height="36" rx="7" fill="${colors[1]}"/>`;
    const top = `<rect x="-16" y="-108" width="32" height="34" rx="7" fill="${colors[2]}"/>`;
    const tip = `<polygon points="0,-128 -20,-106 20,-106" fill="${colors[3]}"/>`;
    body = `<g transform="translate(${x},${y}) scale(${s})">${base}${mid}${top}${tip}</g>`;
  }
  return hot(hk, body);
}

function sink(x, y, s = 1, hk = 80) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="46" fill="transparent"/>
    <rect x="-84" y="-34" width="168" height="44" rx="12" fill="#ffffff" stroke="#94a3b8" stroke-width="4"/>
    <ellipse cx="0" cy="-20" rx="58" ry="14" fill="#bae6fd"/>
    <rect x="-6" y="-88" width="12" height="46" rx="4" fill="#94a3b8"/>
    <path d="M0 -88 Q34 -92 36 -66" fill="none" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
    <path d="M24 -32 L32 -24 M34 -34 L40 -26" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round"/>
    <rect x="-74" y="10" width="16" height="34" rx="4" fill="#94a3b8"/><rect x="58" y="10" width="16" height="34" rx="4" fill="#94a3b8"/>
    <g fill="#e0f2fe"><circle cx="-40" cy="-64" r="12"/><circle cx="-12" cy="-78" r="16"/><circle cx="20" cy="-60" r="10"/></g>
  </g>`);
}

function sandcastle(x, y, s = 1, hk = 78) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <polygon points="-86,28 86,28 66,-8 -66,-8" fill="#f59e0b"/>
    <rect x="-66" y="-52" width="42" height="48" fill="#fbbf24"/><rect x="24" y="-52" width="42" height="48" fill="#fbbf24"/>
    <rect x="-18" y="-82" width="36" height="78" fill="#f59e0b"/>
    <polygon points="-70,-52 -52,-76 -34,-52" fill="#f59e0b"/><polygon points="34,-52 52,-76 70,-52" fill="#f59e0b"/><polygon points="-26,-82 0,-112 26,-82" fill="#f59e0b"/>
    <path d="M0 -112 L0 -140" stroke="#78350f" stroke-width="4"/><polygon points="0,-140 28,-130 0,-120" fill="#ef4444"/>
    <circle cx="-46" cy="-28" r="9" fill="#b45309"/><circle cx="46" cy="-28" r="9" fill="#b45309"/>
    <path d="M-10 -8 L0 -22 L10 -8 Z" fill="#7c2d12"/>
  </g>`);
}

function bowl(x, y, s = 1, hk = 82) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-34 -20 Q0 10 34 -20 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/>
    <ellipse cx="0" cy="-20" rx="34" ry="10" fill="#fde68a"/>
    <path d="M-16 -32 Q0 -46 16 -32" fill="none" stroke="#f8fafc" stroke-width="4" opacity="0.85"/>
    <rect x="-40" y="-14" width="80" height="5" rx="2.5" fill="#e2e8f0"/>
  </g>`);
}

function paperBoat(x, y, s = 1, hk = 83) {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <polygon points="-56,0 56,0 38,28 -38,28" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
    <polygon points="0,-52 -34,0 34,0" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>
    <polygon points="0,-50 20,-40 0,-32" fill="#ef4444"/>
    <path d="M-56 0 L-62 -8 M56 0 L62 -8" stroke="#94a3b8" stroke-width="2"/>
  </g>`);
}

function plankBridge(x, y, hk = 58) {
  return hot(hk, `<g transform="translate(${x},${y})">
    <circle cx="0" cy="0" r="40" fill="transparent"/>
    <rect x="-128" y="-9" width="256" height="18" rx="7" fill="#b45309"/>
    <path d="M-110 -9 L-110 -20 M-70 -9 L-70 -20 M-30 -9 L-30 -20 M10 -9 L10 -20 M50 -9 L50 -20 M90 -9 L90 -20" stroke="#78350f" stroke-width="4"/>
    <rect x="-128" y="-2" width="256" height="4" fill="#92400e" opacity="0.6"/>
  </g>`);
}

function balloon(x, y, s = 1, hk = 86, color = '#f97316') {
  return hot(hk, `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-58" rx="54" ry="60" fill="${color}"/>
    <path d="M0 -118 Q-36 -60 0 2 Q36 -60 0 -118 Z" fill="#facc15"/>
    <path d="M-26 -112 Q-48 -60 -22 0 M26 -112 Q48 -60 22 0" fill="none" stroke="#fde68a" stroke-width="5" opacity="0.7"/>
    <line x1="-18" y1="-2" x2="-14" y2="24" stroke="#78350f" stroke-width="3"/>
    <line x1="18" y1="-2" x2="14" y2="24" stroke="#78350f" stroke-width="3"/>
    <rect x="-22" y="24" width="44" height="28" rx="6" fill="#92400e"/>
  </g>`);
}

// ============================================================
// 20 bộ tranh × 4 khung — dựng cảnh theo lời kể
// ============================================================
const SCENE_BUILDERS = {
  'tho-bong-chia-ca-rot': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(486, 56) + cloud(66, 34) + tree(478, 248, 0.72) +
      ground(232) +
      `<g fill="#a16207"><ellipse cx="308" cy="266" rx="132" ry="18"/><ellipse cx="308" cy="268" rx="112" ry="12" fill="#7c4d1e"/></g>` +
      rabbit(186, 232, 1.12, true, 3) +
      carrot(292, 276, 1.25, 4) + carrot(338, 280, 1.2, 4) + carrot(384, 274, 1.25, 4) +
      `<path d="M292 292 L292 310 M338 296 L338 314 M384 290 L384 308" stroke="#d97706" stroke-width="3" opacity="0.6"/>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(492, 58) + cloud(72, 36) + tree(40, 252, 0.8) + tree(520, 256, 0.7) +
      ground(234) +
      `<path d="M0 272 Q140 250 280 270 T560 264" fill="none" stroke="#e7c18b" stroke-width="26" opacity="0.7"/>` +
      rabbit(180, 236, 1.08, false, 5) +
      squirrel(382, 238, 1.12, 6) +
      `<path d="M398 214 Q414 202 432 210" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(486, 56) + cloud(64, 34) + tree(496, 250, 0.72) +
      ground(234) +
      rabbit(190, 236, 1.08, true, 7) +
      carrot(288, 224, 1.2, 8) +
      squirrel(376, 238, 1.1, 9) +
      heartShape(286, 150, 1.5) + heartShape(320, 132, 1.0, '#fda4af') +
      `<path d="M230 196 Q266 184 276 204" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(490, 54) + cloud(60, 32) + ground(234) +
      `<g transform="translate(280,232)"><rect x="-120" y="-14" width="240" height="26" rx="10" fill="#e7c18b"/><rect x="-112" y="10" width="12" height="20" fill="#a16207"/><rect x="100" y="10" width="12" height="20" fill="#a16207"/></g>` +
      rabbit(206, 232, 1.04, true, 10) +
      squirrel(356, 232, 1.04, 11) +
      carrot(282, 222, 0.9, 4) + carrot(316, 222, 0.9, 4) +
      heartShape(282, 138, 1.6) + heartShape(248, 154, 1.0) + heartShape(320, 152, 1.1),
  ],

  'rua-con-len-dinh-doi': (uid) => [
    backdrop(uid, '#7dd3fc', '#e0f2fe') + sun(84, 54) + cloud(430, 42) + cloud(280, 28) +
      `<path d="M0 300 Q240 248 560 112 L560 320 L0 320 Z" fill="#4ade80"/><path d="M0 312 Q250 268 560 152 L560 320 L0 320 Z" fill="#22c55e"/>` +
      `<path d="M136 300 Q220 254 300 220" fill="none" stroke="#fde68a" stroke-width="8" stroke-dasharray="12 10" opacity="0.8"/>` +
      turtle(128, 288, 1.1, 12) +
      `<path d="M330 172 L330 126 L372 136 L330 146" fill="#ef4444"/>`,
    backdrop(uid, '#7dd3fc', '#bae6fd') + sun(86, 56) + cloud(456, 42) +
      `<path d="M0 310 Q260 252 560 100 L560 320 L0 320 Z" fill="#4ade80"/><path d="M0 320 Q270 278 560 140 L560 320 L0 320 Z" fill="#22c55e"/>` +
      turtle(282, 244, 1.12, 13) +
      `<g fill="#38bdf8"><path d="M340 178 Q344 166 352 166 Q350 178 340 178 Z"/><path d="M362 190 Q368 178 376 180 Q372 192 362 190 Z"/></g>` +
      `<path d="M196 300 Q260 268 320 248" fill="none" stroke="#fde68a" stroke-width="8" stroke-dasharray="12 10" opacity="0.8"/>`,
    backdrop(uid, '#7dd3fc', '#e0f2fe') + sun(86, 56) + cloud(420, 36) +
      `<path d="M0 310 Q240 262 560 122 L560 320 L0 320 Z" fill="#4ade80"/><path d="M0 320 Q250 280 560 162 L560 320 L0 320 Z" fill="#22c55e"/>` +
      turtle(392, 210, 1.1, 14) +
      bird(300, 148, 1.5, 15) +
      `<text x="336" y="120" font-size="26" fill="#fef08a" opacity="0.95">♪</text><text x="264" y="112" font-size="22" fill="#fef08a" opacity="0.9">♫</text>`,
    backdrop(uid, '#93c5fd', '#fef9c3') + sun(474, 58) + cloud(90, 40) +
      `<path d="M0 300 Q220 236 560 176 L560 320 L0 320 Z" fill="#4ade80"/><path d="M0 318 Q280 244 560 190 L560 320 L0 320 Z" fill="#22c55e"/>` +
      `<path d="M60 236 A200 140 0 0 1 500 220" fill="none" stroke="#fb7185" stroke-width="12" opacity="0.7"/>` +
      `<path d="M78 248 A182 124 0 0 1 482 234" fill="none" stroke="#facc15" stroke-width="12" opacity="0.7"/>` +
      `<path d="M96 258 A164 108 0 0 1 464 246" fill="none" stroke="#38bdf8" stroke-width="12" opacity="0.7"/>` +
      `<path d="M114 268 A146 92 0 0 1 446 258" fill="none" stroke="#a855f7" stroke-width="12" opacity="0.7"/>` +
      turtle(392, 220, 1.12, 16) + starsAround(392, 190, 5, 74),
  ],

  'giot-nuoc-nho-du-lich': (uid) => [
    backdrop(uid, '#bae6fd', '#e0f2fe') + sun(474, 58) +
      `<path d="M0 178 Q140 158 280 180 T560 176 L560 320 L0 320 Z" fill="#0ea5e9"/><path d="M0 210 Q140 192 280 214 T560 208 L560 320 L0 320 Z" fill="#0284c7" opacity="0.75"/>` +
      `<path d="M0 172 Q60 158 120 172 T240 172 T360 172 T480 170 T560 172" fill="none" stroke="#e0f2fe" stroke-width="5" opacity="0.7"/>` +
      waterDrop(280, 238, 1.15, 17) +
      `<g fill="#7dd3fc" opacity="0.9"><circle cx="120" cy="216" r="14"/><circle cx="180" cy="246" r="10"/><circle cx="392" cy="222" r="15"/><circle cx="442" cy="252" r="10"/></g>` +
      `<g fill="#bae6fd"><circle cx="120" cy="212" r="5"/><circle cx="392" cy="216" r="5"/></g>`,
    backdrop(uid, '#7dd3fc', '#fef08a') + sun(454, 62, 18) +
      `<path d="M0 246 Q140 230 280 246 T560 242 L560 320 L0 320 Z" fill="#0284c7"/><path d="M0 262 Q140 248 280 262 T560 258" fill="none" stroke="#7dd3fc" stroke-width="5" opacity="0.7"/>` +
      waterDrop(266, 132, 1.05, 19) +
      `<g fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"><path d="M236 218 Q252 190 242 166"/><path d="M286 218 Q302 190 292 166"/><path d="M310 226 Q326 204 318 186"/></g>` +
      `<g fill="#ffffff" opacity="0.75"><circle cx="238" cy="150" r="4"/><circle cx="266" cy="136" r="5"/><circle cx="292" cy="152" r="4"/></g>`,
    backdrop(uid, '#94a3b8', '#cbd5e1') + cloud(168, 70, '#f8fafc', 20) + cloud(262, 58, '#e2e8f0', 20) + cloud(358, 78, '#f1f5f9', 20) +
      `<g fill="#38bdf8"><path d="M128 250 Q124 224 136 200 Q142 228 138 250 Z"/><path d="M238 270 Q232 238 246 210 Q252 244 248 270 Z"/><path d="M366 256 Q360 226 374 198 Q382 232 378 256 Z"/></g>` +
      waterDrop(286, 228, 1.0, 21) +
      `<g fill="#38bdf8"><circle cx="196" cy="160" r="5"/><circle cx="300" cy="150" r="6"/><circle cx="424" cy="170" r="5"/></g>`,
    backdrop(uid, '#bae6fd', '#dcfce7') + sun(474, 58) +
      ground(232, '#86efac', '#4ade80') +
      `<path d="M0 268 Q120 250 260 276 T560 264 L560 320 L0 320 Z" fill="#38bdf8" opacity="0.85"/>` +
      flower(334, 246, '#f472b6', 22, 1.25) +
      `<ellipse cx="334" cy="250" rx="34" ry="7" fill="#16a34a"/>` +
      waterDrop(244, 244, 1.02, 23) +
      `<path d="M180 274 Q260 266 340 280 T500 272" fill="none" stroke="#e0f2fe" stroke-width="4" opacity="0.75"/>`,
  ],

  'meo-mun-tim-mu-do': (uid) => [
    roomBackdrop(uid, '#fef3c7', '#fde68a', '#d6b48c') +
      `<circle cx="300" cy="146" r="68" fill="none" stroke="#f59e0b" stroke-width="5" stroke-dasharray="10 10" opacity="0.8"/>` +
      cat(276, 236, 1.14, false, 63) +
      hot(24, `<text x="352" y="150" font-size="44" font-weight="800" fill="#dc2626">?</text>`) +
      `<g transform="translate(420,214)"><rect x="-28" y="-28" width="56" height="58" rx="8" fill="#f5d0a9" stroke="#b45309" stroke-width="3"/><path d="M-28 0 L28 0" stroke="#b45309" stroke-width="3"/><circle cx="0" cy="6" r="3" fill="#b45309"/></g>`,
    roomBackdrop(uid, '#fef3c7', '#fde68a', '#d6b48c') +
      sofa(168, 208, 1.05, 25) +
      `<path d="M60 244 Q130 260 210 246" fill="none" stroke="#451a03" stroke-width="4" stroke-dasharray="6 8" opacity="0.5"/>` +
      cat(382, 242, 1.06, false, 26) +
      `<path d="M368 224 Q352 222 344 232" fill="none" stroke="#475569" stroke-width="4" stroke-linecap="round"/>`,
    roomBackdrop(uid, '#fef3c7', '#fde68a', '#d6b48c') +
      toyBasket(392, 224, 1.0, 27) +
      redHat(392, 150, 1.12, 28) +
      cat(206, 242, 1.08, false, 29) +
      `<text x="302" y="140" font-size="32" fill="#f59e0b" opacity="0.9">✨</text>` +
      `<polygon points="120,128 125,140 138,141 128,149 131,162 120,154 109,162 112,149 102,141 115,140" fill="#fde047" opacity="0.85"/>`,
    roomBackdrop(uid, '#fef3c7', '#fde68a', '#d6b48c') +
      `<g transform="translate(430,196)"><rect x="-34" y="-76" width="68" height="12" rx="4" fill="#b45309"/><rect x="-34" y="-38" width="68" height="12" rx="4" fill="#b45309"/><rect x="-34" y="0" width="68" height="12" rx="4" fill="#b45309"/><circle cx="-12" cy="-58" r="9" fill="#f472b6"/><circle cx="14" cy="-20" r="9" fill="#38bdf8"/></g>` +
      cat(270, 240, 1.2, true, 30) +
      heartShape(336, 150, 1.4) + starsAround(270, 150, 5, 76),
  ],

  'cay-hat-dau-be-na': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(476, 56) + cloud(84, 38) +
      `<rect x="0" y="246" width="560" height="74" fill="#e7c18b"/><rect x="0" y="240" width="560" height="8" fill="#c9a06b"/>` +
      `<g stroke="#b45309" stroke-width="6"><line x1="0" y1="216" x2="560" y2="216"/><line x1="80" y1="216" x2="80" y2="246"/><line x1="240" y1="216" x2="240" y2="246"/><line x1="400" y1="216" x2="400" y2="246"/></g>` +
      child(206, 250, 1.02, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e' }) +
      pot(344, 186, 0.95, 31) +
      seed(344, 206, 32) +
      `<ellipse cx="344" cy="270" rx="46" ry="7" fill="#7c4d1e" opacity="0.4"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(478, 56) + cloud(82, 38) +
      `<rect x="0" y="246" width="560" height="74" fill="#e7c18b"/><rect x="0" y="240" width="560" height="8" fill="#c9a06b"/>` +
      `<g stroke="#b45309" stroke-width="6"><line x1="0" y1="216" x2="560" y2="216"/><line x1="80" y1="216" x2="80" y2="246"/><line x1="240" y1="216" x2="240" y2="246"/><line x1="400" y1="216" x2="400" y2="246"/></g>` +
      child(196, 250, 1.02, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e' }) +
      wateringCan(286, 198, 0.92, 33) +
      `<g fill="#38bdf8" opacity="0.8"><circle cx="342" cy="216" r="4"/><circle cx="352" cy="232" r="3.4"/><circle cx="338" cy="236" r="3"/></g>` +
      pot(380, 190, 0.9, 31) +
      `<path d="M380 214 Q380 200 384 190" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/><ellipse cx="374" cy="190" rx="10" ry="5" fill="#4ade80"/><ellipse cx="390" cy="188" rx="10" ry="5" fill="#22c55e"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(476, 54) + cloud(80, 36) +
      `<rect x="0" y="256" width="560" height="64" fill="#e7c18b"/><rect x="0" y="250" width="560" height="8" fill="#c9a06b"/>` +
      child(170, 258, 0.98, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e' }) +
      pot(340, 176, 1.0, 31) +
      beanPlant(340, 188, 1.08, 34, 3) +
      `<g fill="#fde047" opacity="0.8"><circle cx="410" cy="110" r="5"/><circle cx="270" cy="96" r="4"/></g>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(474, 56) + cloud(84, 36) +
      `<rect x="0" y="256" width="560" height="64" fill="#e7c18b"/><rect x="0" y="250" width="560" height="8" fill="#c9a06b"/>` +
      child(180, 256, 1.0, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e', armsUp: true }) +
      pot(356, 178, 1.0, 31) +
      `<path d="M356 200 L356 78" stroke="#15803d" stroke-width="10" stroke-linecap="round"/>` +
      `<ellipse cx="322" cy="128" rx="28" ry="12" fill="#22c55e" transform="rotate(-24 322 128)"/><ellipse cx="392" cy="104" rx="28" ry="12" fill="#16a34a" transform="rotate(24 392 104)"/><ellipse cx="318" cy="84" rx="26" ry="11" fill="#22c55e" transform="rotate(-18 318 84)"/>` +
      whiteFlower(356, 146, 1.15, 35) +
      `<text x="430" y="132" font-size="28" fill="#f59e0b">✨</text><text x="270" y="150" font-size="24" fill="#f59e0b">✨</text>`,
  ],

  'gau-con-chiec-o-cau-vong': (uid) => [
    backdrop(uid, '#64748b', '#cbd5e1') + cloud(120, 46, '#e2e8f0', 2) + cloud(400, 62, '#e2e8f0', 2) +
      ground(236, '#4ade80', '#22c55e') +
      `<g stroke="#e0f2fe" stroke-width="3" opacity="0.75"><line x1="84" y1="30" x2="72" y2="76"/><line x1="196" y1="54" x2="184" y2="102"/><line x1="332" y1="26" x2="320" y2="72"/><line x1="466" y1="48" x2="454" y2="94"/><line x1="526" y1="120" x2="516" y2="160"/><line x1="44" y1="140" x2="34" y2="180"/><line x1="404" y1="150" x2="394" y2="190"/></g>` +
      bear(250, 240, 1.08, 36) +
      umbrella(256, 152, 1.05, 37) +
      `<ellipse cx="236" cy="304" rx="60" ry="8" fill="#22c55e" opacity="0.4"/>`,
    backdrop(uid, '#64748b', '#cbd5e1') + cloud(130, 40, '#e2e8f0', 2) +
      ground(240, '#4ade80', '#22c55e') +
      `<g stroke="#e0f2fe" stroke-width="3" opacity="0.75"><line x1="70" y1="34" x2="58" y2="80"/><line x1="232" y1="24" x2="220" y2="70"/><line x1="350" y1="60" x2="338" y2="104"/><line x1="500" y1="30" x2="488" y2="74"/></g>` +
      tree(470, 252, 0.95) +
      bear(206, 242, 1.02, 36) + umbrella(212, 158, 1.0, 37) +
      rabbit(364, 244, 0.96, false, 38) +
      `<path d="M340 210 Q354 202 370 208" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`,
    backdrop(uid, '#64748b', '#cbd5e1') + cloud(120, 42, '#e2e8f0', 2) + cloud(420, 50, '#e2e8f0', 2) +
      ground(242, '#4ade80', '#22c55e') +
      `<g stroke="#e0f2fe" stroke-width="3" opacity="0.7"><line x1="60" y1="40" x2="48" y2="86"/><line x1="164" y1="70" x2="152" y2="114"/><line x1="504" y1="46" x2="492" y2="92"/><line x1="396" y1="98" x2="384" y2="140"/></g>` +
      umbrella(282, 148, 1.22, 39) +
      bear(244, 242, 1.04, 36) +
      rabbit(334, 244, 1.0, true, 40) +
      heartShape(286, 110, 1.3),
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(478, 58) + cloud(80, 38) +
      ground(240, '#86efac', '#4ade80') +
      `<path d="M60 226 A210 150 0 0 1 500 226" fill="none" stroke="#fb7185" stroke-width="12" opacity="0.7"/>` +
      `<path d="M78 238 A192 132 0 0 1 482 238" fill="none" stroke="#facc15" stroke-width="12" opacity="0.7"/>` +
      `<path d="M96 248 A174 114 0 0 1 464 248" fill="none" stroke="#38bdf8" stroke-width="12" opacity="0.7"/>` +
      `<path d="M114 258 A156 96 0 0 1 446 258" fill="none" stroke="#a855f7" stroke-width="12" opacity="0.7"/>` +
      bear(222, 246, 1.02, 36) +
      rabbit(326, 246, 0.98, true, 41) +
      heartShape(274, 164, 1.3) + starsAround(274, 150, 5, 62),
  ],

  'chuyen-tau-dem-soc-nau': (uid) => [
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(468, 58, 26, 42) +
      `<rect x="0" y="252" width="560" height="68" fill="#1e293b"/><path d="M0 268 L560 268" stroke="#94a3b8" stroke-width="3" stroke-dasharray="18 14"/>` +
      `<path d="M0 182 Q140 164 280 182 T560 176" fill="none" stroke="#1e3a5f" stroke-width="12" opacity="0.6"/>` +
      pine(60, 250, 0.85) + pine(520, 250, 0.9) +
      train(392, 248, 0.62, 44) +
      squirrel(156, 244, 1.08, 43) +
      `<g transform="translate(212,226) rotate(-8)"><rect x="-26" y="-16" width="52" height="30" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><path d="M-14 -6 L14 -6 M-14 2 L14 2" stroke="#b45309" stroke-width="2"/></g>`,
    nightBackdrop(uid, '#172554', '#1e3a8a') + moon(478, 56, 24, 42) +
      `<path d="M0 216 Q140 198 280 216 T560 208 L560 320 L0 320 Z" fill="#14532d"/>` +
      pine(40, 236, 0.85) + pine(110, 224, 0.7) + pine(470, 234, 0.85) + pine(520, 222, 0.7) +
      `<rect x="0" y="266" width="560" height="54" fill="#1e293b"/><path d="M0 282 L560 282" stroke="#94a3b8" stroke-width="3" stroke-dasharray="18 14"/>` +
      train(286, 262, 0.9, 45) +
      squirrel(236, 244, 0.55, 46) +
      `<g fill="#fde047" opacity="0.9"><circle cx="90" cy="120" r="4"/><circle cx="150" cy="92" r="3"/><circle cx="420" cy="120" r="3"/></g>`,
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(468, 60, 22, 42) +
      `<rect x="0" y="268" width="560" height="52" fill="#1e293b"/>` +
      `<g fill="#fde047"><circle cx="96" cy="128" r="12" opacity="0.25"/><circle cx="96" cy="128" r="5"/><circle cx="148" cy="176" r="10" opacity="0.25"/><circle cx="148" cy="176" r="4.4"/><circle cx="430" cy="120" r="12" opacity="0.25"/><circle cx="430" cy="120" r="5"/><circle cx="470" cy="170" r="10" opacity="0.25"/><circle cx="470" cy="170" r="4.4"/><circle cx="356" cy="196" r="9" opacity="0.25"/><circle cx="356" cy="196" r="4"/></g>` +
      `<g transform="translate(280,196)"><rect x="-150" y="-78" width="300" height="120" rx="18" fill="#8b5cf6"/><rect x="-122" y="-56" width="88" height="62" rx="10" fill="#fef08a"/><rect x="-14" y="-56" width="88" height="62" rx="10" fill="#fde68a"/><rect x="94" y="-56" width="76" height="62" rx="10" fill="#fef08a"/><circle cx="-118" cy="42" r="18" fill="#fde68a"/><circle cx="118" cy="42" r="18" fill="#fde68a"/></g>` +
      hot(47, `<g><circle cx="96" cy="128" r="25" fill="transparent"/><circle cx="148" cy="176" r="25" fill="transparent"/><circle cx="430" cy="120" r="25" fill="transparent"/><circle cx="470" cy="170" r="25" fill="transparent"/><circle cx="356" cy="196" r="22" fill="transparent"/></g>`) +
      squirrel(240, 224, 0.86, 46) +
      `<path d="M350 210 Q400 150 470 164" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="6 8" opacity="0.7"/>`,
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(470, 54, 22, 42) +
      ground(244, '#14532d', '#166534') +
      pine(60, 250, 0.8) +
      house(160, 248, 0.92, '#dc2626', 48) +
      squirrel(386, 246, 1.12, 49) +
      `<g fill="#fde047"><circle cx="236" cy="204" r="4" opacity="0.6"/><circle cx="262" cy="192" r="3" opacity="0.5"/></g>` +
      heartShape(436, 190, 1.1),
  ],

  'bua-tiec-sinh-nhat-trong-rung': (uid) => [
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(80, 54) + cloud(180, 44) + cloud(420, 38) +
      tree(36, 280, 1.0) + tree(524, 282, 1.0) + ground(238) +
      `<path d="M70 120 Q280 176 490 116" fill="none" stroke="#f59e0b" stroke-width="3"/>` +
      `<g><ellipse cx="130" cy="70" rx="18" ry="22" fill="#f472b6"/><line x1="130" y1="92" x2="130" y2="128" stroke="#78350f" stroke-width="2"/><ellipse cx="310" cy="60" rx="18" ry="22" fill="#38bdf8"/><line x1="310" y1="82" x2="310" y2="146" stroke="#78350f" stroke-width="2"/><ellipse cx="470" cy="78" rx="18" ry="22" fill="#facc15"/><line x1="470" y1="100" x2="470" y2="124" stroke="#78350f" stroke-width="2"/></g>` +
      bear(280, 246, 1.16, 50) +
      `<text x="280" y="300" font-size="30" text-anchor="middle">🎉</text>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(82, 54) + cloud(200, 40) +
      tree(40, 282, 1.0) + tree(522, 282, 0.95) + ground(240) +
      `<g transform="translate(280,238)"><rect x="-118" y="-12" width="236" height="22" rx="8" fill="#d97706"/><rect x="-108" y="10" width="12" height="22" fill="#92400e"/><rect x="96" y="10" width="12" height="22" fill="#92400e"/></g>` +
      rabbit(160, 240, 1.02, true, 51) +
      `<g><path d="M204 212 Q216 190 232 194 Q226 210 204 212 Z" fill="#22c55e"/><circle cx="222" cy="188" r="9" fill="#f472b6"/><circle cx="238" cy="198" r="8" fill="#fde047"/></g>` +
      squirrel(402, 240, 1.02, 52) +
      cake(286, 226, 1.05, 53, 1) +
      `<g fill="#f472b6"><circle cx="270" cy="180" r="3"/><circle cx="300" cy="172" r="3"/></g>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(82, 54) + cloud(420, 40) +
      tree(38, 282, 1.0) + tree(524, 282, 0.95) + ground(240) +
      rabbit(152, 240, 0.98, true, 51) + squirrel(410, 242, 0.98, 52) +
      `<g transform="translate(280,240)"><rect x="-110" y="-10" width="220" height="20" rx="8" fill="#d97706"/></g>` +
      cake(280, 216, 1.08, 53, 3) +
      bear(280, 250, 1.05, 54) +
      `<text x="368" y="182" font-size="28" fill="#f59e0b">🎵</text><text x="196" y="178" font-size="24" fill="#f59e0b">🎉</text>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(480, 54) + cloud(120, 36) +
      tree(36, 282, 0.95) + tree(526, 282, 0.95) + ground(242) +
      bear(186, 244, 0.98, 50) + rabbit(286, 244, 0.98, true, 51) + squirrel(388, 244, 0.98, 52) +
      `<g transform="translate(280,262)"><rect x="-150" y="-10" width="300" height="22" rx="8" fill="#d97706"/></g>` +
      cake(280, 244, 0.78, 53, 0) +
      heartShape(280, 154, 1.5) + heartShape(220, 170, 1.0) + heartShape(336, 168, 1.1) +
      `<text x="280" y="126" font-size="32" text-anchor="middle">🎂🎉</text>`,
  ],

  'vit-con-giup-ga-con-qua-suoi': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(476, 56) + cloud(80, 38) +
      `<rect x="0" y="150" width="212" height="170" fill="#4ade80"/><rect x="348" y="150" width="212" height="170" fill="#4ade80"/>` +
      hot(55, `<path d="M180 150 Q220 200 190 240 Q166 280 210 320 L350 320 Q310 276 342 236 Q376 192 360 150 Z" fill="#38bdf8"/>`) +
      `<path d="M0 290 Q120 274 260 296 T560 288 L560 320 L0 320 Z" fill="#22c55e" opacity="0.65"/>` +
      `<g fill="none" stroke="#e0f2fe" stroke-width="4" opacity="0.7"><path d="M228 196 Q254 184 280 196"/><path d="M270 246 Q300 234 330 246"/><path d="M224 286 Q250 274 276 286"/></g>` +
      chick(116, 242, 1.1, 56) +
      duck(272, 258, 1.08, 57) +
      `<g fill="#22c55e"><circle cx="74" cy="264" r="24"/><circle cx="104" cy="270" r="18"/><circle cx="86" cy="252" r="4" fill="#ef4444"/></g>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(80, 54) + cloud(400, 40) +
      `<rect x="0" y="150" width="190" height="170" fill="#4ade80"/><rect x="372" y="150" width="188" height="170" fill="#4ade80"/>` +
      `<path d="M156 150 Q198 200 170 242 Q146 282 188 320 L386 320 Q344 276 366 236 Q400 192 384 150 Z" fill="#38bdf8"/>` +
      `<g fill="none" stroke="#e0f2fe" stroke-width="4" opacity="0.7"><path d="M208 194 Q238 182 268 194"/><path d="M278 250 Q312 238 346 250"/></g>` +
      chick(112, 242, 1.06, 56) +
      duck(304, 254, 1.1, 57) +
      `<path d="M0 294 Q120 280 250 300 T560 292 L560 320 L0 320 Z" fill="#22c55e" opacity="0.6"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(478, 54) + cloud(84, 38) +
      `<rect x="0" y="150" width="212" height="170" fill="#4ade80"/><rect x="348" y="150" width="212" height="170" fill="#4ade80"/>` +
      `<path d="M180 150 Q220 200 190 240 Q166 280 210 320 L350 320 Q310 276 342 236 Q376 192 360 150 Z" fill="#38bdf8"/>` +
      plankBridge(280, 214, 58) +
      chick(128, 242, 1.05, 56) +
      duck(288, 262, 1.02, 57) +
      `<g fill="#fde047" opacity="0.8"><circle cx="412" cy="236" r="4"/><circle cx="438" cy="252" r="3"/></g>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(78, 54) + cloud(420, 38) +
      `<rect x="0" y="150" width="250" height="170" fill="#4ade80"/><rect x="310" y="150" width="250" height="170" fill="#4ade80"/>` +
      `<path d="M230 150 Q262 200 236 242 Q214 282 250 320 L326 320 Q290 276 318 236 Q346 192 330 150 Z" fill="#38bdf8"/>` +
      `<path d="M0 288 Q140 274 280 296 T560 288 L560 320 L0 320 Z" fill="#22c55e" opacity="0.55"/>` +
      chick(388, 244, 1.08, 56) +
      duck(452, 244, 1.02, 57) +
      heartShape(420, 176, 1.3) +
      `<g fill="#22c55e"><circle cx="52" cy="268" r="24"/><circle cx="84" cy="274" r="18"/><circle cx="66" cy="256" r="4" fill="#ef4444"/></g>`,
  ],

  'cun-bong-chia-bong-cho-meo-con': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(82, 54) + cloud(420, 38) + ground(236) +
      `<g stroke="#f5e6cc" stroke-width="6"><line x1="0" y1="214" x2="560" y2="214"/><line x1="60" y1="214" x2="60" y2="252"/><line x1="180" y1="214" x2="180" y2="252"/><line x1="300" y1="214" x2="300" y2="252"/><line x1="420" y1="214" x2="420" y2="252"/><line x1="520" y1="214" x2="520" y2="252"/></g>` +
      dog(232, 244, 1.12, 59) +
      ball(342, 270, 1.05, 60) +
      `<path d="M342 294 Q360 304 384 294" fill="none" stroke="#22c55e" stroke-width="3" opacity="0.5"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(476, 54) + cloud(96, 38) + ground(236) +
      `<g stroke="#f5e6cc" stroke-width="6"><line x1="0" y1="214" x2="560" y2="214"/><line x1="80" y1="214" x2="80" y2="252"/><line x1="220" y1="214" x2="220" y2="252"/><line x1="360" y1="214" x2="360" y2="252"/><line x1="500" y1="214" x2="500" y2="252"/></g>` +
      dog(186, 244, 1.06, 59) +
      ball(262, 212, 0.94, 60) +
      cat(412, 246, 1.08, false, 61) +
      `<path d="M352 176 Q392 160 430 178" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="6 6" opacity="0.8"/>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(82, 54) + cloud(420, 38) + ground(238) +
      dog(194, 244, 1.06, 62) +
      cat(384, 246, 1.04, false, 61) +
      ball(288, 254, 1.0, 60) +
      `<path d="M256 214 Q280 196 304 214" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>` +
      heartShape(288, 166, 1.2),
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(474, 54) + cloud(100, 38) + ground(240) +
      dog(190, 246, 1.04, 59) +
      cat(394, 246, 1.02, false, 61) +
      ball(286, 178, 0.96, 60) +
      `<g fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="8 10" opacity="0.8"><path d="M240 210 Q270 164 286 182"/><path d="M332 210 Q306 168 288 182"/></g>` +
      `<text x="286" y="108" font-size="30" text-anchor="middle">⚽✨</text>`,
  ],

  'chu-sau-nho-hoa-buom-xinh': (uid) => [
    backdrop(uid, '#bae6fd', '#dcfce7') + sun(474, 54) + cloud(86, 36) +
      branch(50, 150, 510, 176) +
      `<g fill="#16a34a"><ellipse cx="120" cy="194" rx="46" ry="18" transform="rotate(-10 120 194)"/><ellipse cx="308" cy="200" rx="52" ry="20" transform="rotate(6 308 200)"/><ellipse cx="452" cy="214" rx="44" ry="17" transform="rotate(12 452 214)"/></g>` +
      leaf(384, 176, 0.9, 64) +
      caterpillar(246, 170, 1.12, 65) +
      `<g fill="#fde047"><circle cx="420" cy="110" r="4"/><circle cx="200" cy="106" r="3.4"/></g>`,
    backdrop(uid, '#bae6fd', '#dcfce7') + sun(474, 54) + cloud(86, 36) + branch(50, 148, 510, 172) +
      `<g fill="#16a34a"><ellipse cx="136" cy="188" rx="42" ry="17" transform="rotate(-10 136 188)"/><ellipse cx="444" cy="204" rx="46" ry="17" transform="rotate(10 444 204)"/></g>` +
      `<line x1="300" y1="168" x2="300" y2="196" stroke="#78350f" stroke-width="4"/>` +
      cocoon(300, 250, 1.0, 66, false) +
      `<g fill="#fef08a" opacity="0.75"><circle cx="236" cy="240" r="4"/><circle cx="362" cy="238" r="3.4"/></g>`,
    backdrop(uid, '#bae6fd', '#dcfce7') + sun(476, 54) + cloud(86, 36) + branch(50, 148, 510, 172) +
      `<g fill="#16a34a"><ellipse cx="136" cy="188" rx="42" ry="17" transform="rotate(-10 136 188)"/><ellipse cx="444" cy="204" rx="46" ry="17" transform="rotate(10 444 204)"/></g>` +
      `<line x1="300" y1="168" x2="300" y2="196" stroke="#78350f" stroke-width="4"/>` +
      cocoon(300, 250, 1.06, 67, true) +
      `<g fill="#fde047" opacity="0.8"><circle cx="344" cy="206" r="5"/><circle cx="256" cy="220" r="4"/><circle cx="330" cy="296" r="4"/></g>` +
      `<text x="360" y="176" font-size="26">✨</text>`,
    backdrop(uid, '#bae6fd', '#dcfce7') + sun(474, 54) + cloud(90, 34) +
      ground(252, '#86efac', '#4ade80') +
      branch(60, 196, 500, 202) +
      flower(110, 286, '#f472b6', 0, 1.2) + flower(196, 290, '#fde047', 0, 1.1) + flower(438, 288, '#a855f7', 0, 1.2) + flower(494, 280, '#fb7185', 0, 1.0) +
      butterfly(300, 148, 1.12, 68) +
      `<g fill="#fde047" opacity="0.85"><circle cx="180" cy="118" r="5"/><circle cx="420" cy="122" r="4"/></g>`,
  ],

  'ong-vang-di-tim-mat-hoa': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(82, 54) + cloud(400, 38) + ground(244) +
      branch(40, 122, 360, 164) +
      beeHive(176, 166, 1.06, 69) +
      bee(300, 158, 1.1, 70),
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(478, 54) + cloud(84, 36) + ground(246) +
      sunflower(410, 286, 1.08, 71) +
      bee(290, 158, 1.12, 70) +
      `<g fill="#22c55e"><circle cx="64" cy="286" r="24"/><circle cx="98" cy="294" r="18"/></g>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(478, 54) + cloud(84, 36) + ground(248) +
      flower(110, 286, '#a855f7', 72, 1.4) +
      flower(176, 296, '#c084fc', 72, 1.1) +
      flower(424, 290, '#ec4899', 73, 1.4) +
      flower(484, 298, '#f472b6', 73, 1.0) +
      bee(292, 164, 1.12, 70),
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(82, 54) + cloud(420, 38) + ground(250) +
      honeycomb(286, 186, 1.12, 74) +
      bee(164, 160, 1.12, 70) +
      bee(414, 150, 0.96, 70) +
      `<g fill="#fde047" opacity="0.8"><circle cx="200" cy="120" r="4"/><circle cx="360" cy="112" r="3.4"/><circle cx="440" cy="210" r="4"/></g>`,
  ],

  'voi-con-tu-danh-rang-sang-ngoi': (uid) => [
    roomBackdrop(uid, '#e0f2fe', '#f0f9ff', '#bae6fd', '#fef08a') +
      `<g transform="translate(430,138)"><circle cx="0" cy="0" r="42" fill="#f8fafc" stroke="#94a3b8" stroke-width="5"/><ellipse cx="0" cy="0" rx="28" ry="34" fill="#e0f2fe"/><path d="M-12 -18 Q0 -28 14 -20" fill="none" stroke="#fff" stroke-width="4"/></g>` +
      `<g transform="translate(100,218)"><circle cx="0" cy="0" r="26" fill="#ef4444"/><circle cx="0" cy="0" r="19" fill="#fff7ed"/><path d="M0 0 L0 -13 M0 0 L10 4" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/></g>` +
      elephant(286, 246, 1.02, 75) +
      `<g fill="#fde047" opacity="0.8"><circle cx="424" cy="88" r="4"/><circle cx="84" cy="104" r="3"/></g>`,
    roomBackdrop(uid, '#e0f2fe', '#f0f9ff', '#bae6fd', '#fef08a') +
      elephant(214, 248, 1.0, 75) +
      hot(76, `<g transform="translate(392,178)"><rect x="-74" y="-8" width="150" height="16" rx="8" fill="#0ea5e9"/><rect x="58" y="-16" width="44" height="14" rx="6" fill="#f8fafc"/><rect x="60" y="-28" width="32" height="12" rx="5" fill="#38bdf8"/></g>`) +
      hot(77, `<g transform="translate(392,132)"><circle cx="0" cy="0" r="24" fill="transparent"/><rect x="-22" y="-14" width="44" height="14" rx="5" fill="#f472b6"/><path d="M-22 -14 Q-14 -28 -8 -16 Q0 -30 8 -16 Q16 -28 22 -14 Z" fill="#f9a8d4"/></g>`) +
      `<g fill="#fff" opacity="0.9"><circle cx="330" cy="132" r="8"/><circle cx="356" cy="118" r="11"/><circle cx="388" cy="104" r="7"/></g>`,
    roomBackdrop(uid, '#e0f2fe', '#f0f9ff', '#bae6fd', '#fef08a') +
      elephant(278, 250, 1.04, 75) +
      `<g fill="#ffffff" opacity="0.92"><circle cx="222" cy="220" r="16"/><circle cx="252" cy="202" r="20"/><circle cx="288" cy="214" r="17"/><circle cx="324" cy="198" r="15"/><circle cx="348" cy="220" r="12"/></g>` +
      `<g fill="#7dd3fc" opacity="0.7"><circle cx="234" cy="228" r="8"/><circle cx="302" cy="196" r="9"/><circle cx="358" cy="204" r="7"/></g>` +
      `<g transform="translate(392,184) rotate(18)"><rect x="-58" y="-8" width="116" height="14" rx="7" fill="#0ea5e9"/><rect x="42" y="-16" width="36" height="12" rx="5" fill="#f8fafc"/></g>`,
    roomBackdrop(uid, '#e0f2fe', '#f0f9ff', '#bae6fd', '#fef08a') +
      `<g transform="translate(420,144)"><circle cx="0" cy="0" r="62" fill="#f8fafc" stroke="#94a3b8" stroke-width="6"/><ellipse cx="0" cy="0" rx="42" ry="50" fill="#e0f2fe"/><path d="M-20 -28 Q0 -42 22 -30" fill="none" stroke="#fff" stroke-width="6"/></g>` +
      elephant(236, 250, 1.02, 75) +
      `<polygon points="420,64 426,78 440,79 429,88 432,102 420,94 408,102 411,88 400,79 414,78" fill="#fef08a"/>` +
      starsAround(330, 158, 5, 48, '#fde047') +
      `<text x="468" y="116" font-size="26">✨</text>`,
  ],

  'be-bo-rua-tay-truoc-khi-an': (uid) => [
    backdrop(uid, '#fef3c7', '#e0f2fe') +
      `<rect x="0" y="250" width="560" height="70" fill="#fde68a"/><rect x="0" y="244" width="560" height="8" fill="#eab308"/>` +
      sandcastle(336, 256, 1.1, 78) +
      child(190, 246, 1.06, { girl: false, dress: '#60a5fa' }) +
      hot(79, `<g transform="translate(170,218)"><circle cx="0" cy="0" r="34" fill="transparent"/><ellipse cx="-12" cy="0" rx="16" ry="12" fill="#fed7aa"/><ellipse cx="12" cy="-2" rx="16" ry="12" fill="#fed7aa"/><g fill="#d97706"><circle cx="-16" cy="-4" r="4"/><circle cx="-4" cy="4" r="3"/><circle cx="12" cy="-6" r="4"/><circle cx="20" cy="4" r="3"/></g></g>`) +
      `<path d="M390 244 L420 200 M420 244 L390 200" stroke="#d97706" stroke-width="4" opacity="0.5"/>`,
    roomBackdrop(uid, '#fef3c7', '#fff7ed', '#fde68a', '#fef08a') +
      sink(340, 232, 1.0, 80) +
      `<g fill="#e0f2fe" opacity="0.9"><circle cx="246" cy="180" r="16"/><circle cx="278" cy="152" r="22"/><circle cx="326" cy="132" r="14"/><circle cx="372" cy="118" r="18"/><circle cx="416" cy="148" r="11"/><circle cx="288" cy="204" r="10"/></g>` +
      `<g fill="#fbcfe8" opacity="0.8"><circle cx="332" cy="158" r="7"/><circle cx="396" cy="180" r="8"/></g>` +
      `<path d="M352 150 Q336 176 356 196" fill="none" stroke="#7dd3fc" stroke-width="6" stroke-linecap="round" opacity="0.8"/>` +
      child(186, 246, 1.06, { girl: false, dress: '#60a5fa', armsUp: true }),
    roomBackdrop(uid, '#fef3c7', '#fff7ed', '#fde68a', '#fef08a') +
      hot(81, `<g transform="translate(320,196)"><rect x="-78" y="-58" width="156" height="92" rx="16" fill="#fde047" stroke="#eab308" stroke-width="5"/><path d="M-58 -22 Q0 -38 58 -22 M-58 4 Q0 -12 58 4" fill="none" stroke="#facc15" stroke-width="4"/><circle cx="-32" cy="-52" r="7" fill="#facc15"/><circle cx="32" cy="-52" r="7" fill="#facc15"/></g>`) +
      child(170, 248, 1.06, { girl: false, dress: '#60a5fa', armsUp: true }) +
      `<g fill="#e0f2fe"><circle cx="286" cy="122" r="10"/><circle cx="320" cy="98" r="14"/><circle cx="366" cy="108" r="9"/></g>` +
      `<text x="382" y="152" font-size="24">✨</text>`,
    roomBackdrop(uid, '#fef3c7', '#fff7ed', '#fde68a', '#fef08a') +
      `<g transform="translate(280,236)"><rect x="-150" y="-12" width="300" height="26" rx="10" fill="#b45309"/><rect x="-138" y="14" width="12" height="44" fill="#78350f"/><rect x="126" y="14" width="12" height="44" fill="#78350f"/></g>` +
      bowl(340, 222, 1.1, 82) +
      child(188, 250, 1.06, { girl: false, dress: '#60a5fa' }) +
      `<text x="336" y="166" font-size="30" text-anchor="middle">🍚🥢😋</text>` +
      `<g fill="#e0f2fe"><circle cx="120" cy="196" r="8"/><circle cx="108" cy="224" r="5"/></g>`,
  ],

  'chuyen-thuyen-giay-tren-dong-suoi': (uid) => [
    roomBackdrop(uid, '#e0f2fe', '#f0f9ff', '#d6b48c', '#fef08a') +
      `<g transform="translate(280,238)"><rect x="-170" y="-18" width="340" height="28" rx="10" fill="#b45309"/><rect x="-154" y="10" width="16" height="44" fill="#78350f"/><rect x="138" y="10" width="16" height="44" fill="#78350f"/></g>` +
      `<g transform="translate(180,206)"><polygon points="-56,0 0,-34 56,0" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/><path d="M0 -34 L0 0 M-28 -17 L28 -17" stroke="#d97706" stroke-width="2"/></g>` +
      paperBoat(352, 190, 0.95, 83) +
      child(150, 246, 1.0, { girl: true, dress: '#f9a8d4' }),
    backdrop(uid, '#bae6fd', '#e0f2fe') + sun(474, 54) + cloud(86, 38) +
      `<path d="M0 196 Q140 176 280 198 T560 192 L560 320 L0 320 Z" fill="#4ade80"/>` +
      `<path d="M130 196 Q180 236 156 274 Q138 302 184 320 L382 320 Q330 284 358 248 Q392 212 372 196 Z" fill="#38bdf8"/>` +
      `<g fill="none" stroke="#e0f2fe" stroke-width="4" opacity="0.75"><path d="M206 226 Q236 214 266 226"/><path d="M250 264 Q286 252 322 264"/></g>` +
      paperBoat(286, 250, 0.98, 83) +
      `<g fill="#22c55e"><circle cx="70" cy="268" r="26"/><circle cx="100" cy="276" r="18"/></g>`,
    backdrop(uid, '#bae6fd', '#e0f2fe') + sun(82, 54) + cloud(420, 36) +
      `<path d="M0 196 Q140 176 280 198 T560 192 L560 320 L0 320 Z" fill="#4ade80"/>` +
      `<path d="M140 196 Q190 236 166 274 Q148 302 194 320 L402 320 Q350 284 378 248 Q412 212 392 196 Z" fill="#38bdf8"/>` +
      paperBoat(224, 244, 0.96, 83) +
      goldfish(402, 266, 1.12, 84) +
      `<g fill="none" stroke="#e0f2fe" stroke-width="4" opacity="0.7"><path d="M260 286 Q292 274 324 286"/><path d="M150 232 Q180 220 210 232"/></g>`,
    backdrop(uid, '#bae6fd', '#e0f2fe') + sun(82, 54) + cloud(420, 36) +
      `<path d="M0 196 Q140 176 280 198 T560 192 L560 320 L0 320 Z" fill="#4ade80"/>` +
      `<path d="M0 244 Q140 222 280 246 T560 238 L560 320 L0 320 Z" fill="#38bdf8"/>` +
      `<ellipse cx="424" cy="286" rx="86" ry="22" fill="#16a34a"/>` +
      `<g fill="#f472b6"><ellipse cx="378" cy="262" rx="20" ry="34" transform="rotate(-26 378 262)"/><ellipse cx="436" cy="258" rx="20" ry="34" transform="rotate(26 436 258)"/><ellipse cx="408" cy="246" rx="18" ry="36"/></g>` +
      `<circle cx="408" cy="262" r="11" fill="#fde047"/>` +
      paperBoat(186, 250, 0.96, 85) +
      `<g fill="#22c55e"><circle cx="50" cy="274" r="24"/><circle cx="82" cy="280" r="16"/></g>`,
  ],

  'khinh-khi-cau-cua-cao-nho': (uid) => [
    backdrop(uid, '#7dd3fc', '#fef9c3') + sun(470, 56) + cloud(74, 50) + ground(254) +
      `<g fill="#facc15"><circle cx="120" cy="282" r="8"/><circle cx="164" cy="296" r="7"/><circle cx="454" cy="286" r="8"/><circle cx="496" cy="300" r="6"/></g>` +
      hot(86, fox(256, 250, 0.92, 0) + balloon(256, 194, 0.95, 0)) +
      `<path d="M120 262 Q160 240 206 226" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="6 8" opacity="0.8"/>`,
    backdrop(uid, '#7dd3fc', '#e0f2fe') + sun(82, 50) + cloud(120, 134, '#ffffff', 2) + cloud(424, 84, '#ffffff', 2) +
      `<path d="M0 246 Q140 228 280 248 T560 240 L560 320 L0 320 Z" fill="#facc15"/>` +
      `<g fill="#f59e0b" opacity="0.85"><circle cx="90" cy="268" r="7"/><circle cx="160" cy="288" r="6"/><circle cx="240" cy="272" r="8"/><circle cx="330" cy="292" r="6"/><circle cx="420" cy="270" r="7"/><circle cx="500" cy="288" r="6"/></g>` +
      `<g fill="#22c55e" opacity="0.7"><path d="M30 300 Q60 286 90 300 Z"/><path d="M280 306 Q310 292 340 306 Z"/><path d="M450 304 Q480 290 510 304 Z"/></g>` +
      hot(87, `<path d="M0 250 Q140 230 280 250 T560 242" fill="none" stroke="#f97316" stroke-width="20" opacity="0.5"/>`) +
      balloon(288, 172, 0.9, 86) +
      fox(288, 178, 0.52, 0),
    backdrop(uid, '#7dd3fc', '#e0f2fe') + sun(78, 52) +
      cloud(110, 80, '#ffffff', 2) + cloud(420, 100, '#ffffff', 2) + cloud(230, 44, '#f8fafc', 2) +
      hot(88, `<g fill="#1e293b"><path d="M330 150 Q342 136 356 144 Q346 150 348 158 Q338 152 330 150 Z"/><path d="M374 142 Q386 128 400 136 Q390 142 392 150 Q382 144 374 142 Z"/><path d="M302 168 Q314 154 328 162 Q318 168 320 176 Q310 170 302 168 Z"/><path d="M410 160 Q422 146 436 154 Q426 160 428 168 Q418 162 410 160 Z"/></g>`) +
      balloon(270, 178, 0.86, 86) +
      fox(270, 184, 0.5, 0) +
      `<path d="M360 196 Q420 176 490 188" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" opacity="0.7"/>` +
      `<g fill="#fde047" opacity="0.8"><circle cx="170" cy="120" r="4"/><circle cx="470" cy="124" r="4"/></g>`,
    backdrop(uid, '#7dd3fc', '#fef9c3') + sun(478, 56) + cloud(90, 48) +
      `<path d="M0 220 Q150 190 300 216 T560 206 L560 320 L0 320 Z" fill="#4ade80"/>` +
      `<path d="M0 262 Q150 238 300 264 T560 252 L560 320 L0 320 Z" fill="#22c55e"/>` +
      hot(86, fox(270, 252, 0.9, 0) + balloon(270, 190, 0.92, 0)) +
      `<g fill="#f472b6"><circle cx="110" cy="286" r="7"/><circle cx="154" cy="300" r="6"/><circle cx="450" cy="288" r="7"/><circle cx="492" cy="302" r="6"/></g>` +
      heartShape(340, 132, 1.2) + starsAround(300, 140, 5, 66),
  ],

  'cay-khe-ngot-cua-nguoi-em': (uid) => [
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(478, 54) + cloud(86, 36) + ground(246) +
      house(120, 252, 0.9, '#b91c1c') +
      `<path d="M244 246 Q250 170 238 110" fill="none" stroke="#5b3a22" stroke-width="18" stroke-linecap="round"/>` +
      `<g fill="#16a34a"><circle cx="238" cy="94" r="56"/><circle cx="186" cy="120" r="38"/><circle cx="292" cy="118" r="38"/><circle cx="238" cy="148" r="34"/></g>` +
      `<g fill="#facc15"><polygon points="196,110 200,120 210,122 202,128 205,138 196,132 187,138 190,128 182,122 192,120"/><polygon points="282,104 286,114 296,116 288,122 291,132 282,126 273,132 276,122 268,116 278,114"/></g>` +
      hot(89, `<g transform="translate(238,112)"><circle cx="0" cy="0" r="40" fill="transparent"/></g>`) +
      child(368, 250, 1.02, { girl: false, dress: '#86efac' }) +
      wateringCan(432, 216, 0.86, 90),
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(80, 54) + cloud(420, 36) + ground(248) +
      house(112, 254, 0.86, '#b91c1c') +
      `<path d="M304 248 Q312 164 300 100" fill="none" stroke="#5b3a22" stroke-width="20" stroke-linecap="round"/>` +
      `<g fill="#16a34a"><circle cx="300" cy="88" r="64"/><circle cx="238" cy="116" r="44"/><circle cx="366" cy="116" r="44"/><circle cx="300" cy="152" r="42"/></g>` +
      `<g fill="#f8fafc" opacity="0.8"><circle cx="256" cy="72" r="5"/><circle cx="330" cy="62" r="4"/><circle cx="364" cy="94" r="5"/></g>` +
      starFruit(256, 140, 0.9, 91) + starFruit(306, 100, 0.9, 91) + starFruit(352, 148, 0.9, 91) + starFruit(292, 168, 0.85, 91) +
      `<g fill="#fde047" opacity="0.8"><circle cx="196" cy="180" r="5"/><circle cx="422" cy="170" r="4"/></g>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(80, 54) + cloud(420, 34) + ground(250) +
      `<path d="M288 250 Q296 170 284 112" fill="none" stroke="#5b3a22" stroke-width="18" stroke-linecap="round"/>` +
      `<g fill="#16a34a"><circle cx="284" cy="100" r="52"/><circle cx="230" cy="126" r="36"/><circle cx="338" cy="124" r="36"/></g>` +
      starFruit(238, 148, 0.82, 91) + starFruit(304, 116, 0.82, 91) + starFruit(352, 160, 0.8, 91) +
      bigBird(176, 188, 1.0, 92) +
      child(430, 252, 1.0, { girl: false, dress: '#86efac' }) +
      `<path d="M404 200 Q432 190 454 204" fill="none" stroke="#fff7ed" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(478, 54) + cloud(86, 36) + ground(252) +
      `<path d="M120 252 Q128 184 116 132" fill="none" stroke="#5b3a22" stroke-width="14" stroke-linecap="round"/>` +
      `<g fill="#16a34a"><circle cx="116" cy="120" r="44"/><circle cx="72" cy="146" r="28"/><circle cx="162" cy="144" r="28"/></g>` +
      starFruit(100, 152, 0.75, 91) + starFruit(154, 170, 0.72, 91) +
      bigBird(292, 188, 0.86, 92) +
      giftBag(392, 232, 1.06, 93) +
      child(212, 252, 1.02, { girl: false, dress: '#86efac' }) +
      heartShape(348, 154, 1.25) + `<g fill="#fde047" opacity="0.85"><circle cx="100" cy="200" r="5"/><circle cx="440" cy="150" r="4"/></g>`,
  ],

  'chu-cuoi-va-cay-da-trung-thu': (uid) => [
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(280, 112, 58, 94, true) +
      `<g fill="#14532d" opacity="0.9"><rect x="44" y="248" width="10" height="72" rx="4"/><rect x="92" y="238" width="10" height="82" rx="4"/><rect x="470" y="246" width="10" height="74" rx="4"/><rect x="514" y="256" width="10" height="64" rx="4"/></g>` +
      `<path d="M0 274 Q140 256 280 276 T560 268 L560 320 L0 320 Z" fill="#15803d"/>` +
      `<g fill="#fef08a"><circle cx="120" cy="70" r="4"/><circle cx="410" cy="88" r="4"/><circle cx="180" cy="140" r="3"/><circle cx="472" cy="170" r="3"/></g>` +
      `<circle cx="280" cy="112" r="94" fill="#fde047" opacity="0.18"/>`,
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(472, 64, 32, 94, true) +
      `<path d="M0 272 Q140 254 280 274 T560 266 L560 320 L0 320 Z" fill="#15803d"/>` +
      `<g fill="#16a34a" opacity="0.85"><rect x="36" y="252" width="9" height="54" rx="4"/><rect x="70" y="246" width="9" height="60" rx="4"/><rect x="500" y="252" width="9" height="54" rx="4"/></g>` +
      starLantern(150, 208, 0.82, 95) +
      starLantern(280, 190, 0.95, 95) +
      starLantern(410, 208, 0.82, 95) +
      child(178, 272, 0.9, { girl: true, dress: '#f9a8d4', armsUp: true }) +
      child(280, 276, 0.94, { girl: false, dress: '#60a5fa' }) +
      child(382, 272, 0.9, { girl: true, dress: '#fda4af', armsUp: true }) +
      `<g fill="#fde047" opacity="0.85"><circle cx="90" cy="150" r="4"/><circle cx="460" cy="150" r="4"/><circle cx="220" cy="124" r="3"/></g>`,
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(360, 120, 62, 94, true) +
      `<path d="M0 276 Q140 258 280 278 T560 270 L560 320 L0 320 Z" fill="#14532d"/>` +
      banyanWithCuoi(360, 224, 1.0, 96) +
      `<g fill="#fef08a"><circle cx="110" cy="80" r="4"/><circle cx="190" cy="58" r="3"/><circle cx="500" cy="96" r="4"/></g>` +
      child(150, 276, 0.88, { girl: false, dress: '#fde68a', armsUp: true }) +
      `<path d="M150 206 Q210 170 286 190" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="6 8" opacity="0.7"/>`,
    nightBackdrop(uid, '#1e1b4b', '#312e81') + moon(468, 58, 26, 94, true) +
      `<path d="M0 250 Q140 232 280 252 T560 244 L560 320 L0 320 Z" fill="#15803d"/>` +
      mooncakeTray(280, 256, 1.02, 97) +
      `<g fill="#16a34a" opacity="0.85"><rect x="30" y="230" width="9" height="58" rx="4"/><rect x="526" y="238" width="9" height="50" rx="4"/></g>` +
      child(120, 272, 0.86, { girl: true, dress: '#f9a8d4' }) +
      child(450, 274, 0.86, { girl: false, dress: '#60a5fa' }) +
      `<g fill="#fde047" opacity="0.85"><circle cx="100" cy="130" r="4"/><circle cx="440" cy="130" r="4"/><circle cx="210" cy="98" r="3"/></g>` +
      heartShape(280, 152, 1.3),
  ],

  'be-na-biet-noi-loi-xin-loi': (uid) => [
    roomBackdrop(uid, '#fef3c7', '#fffbeb', '#fde68a', '#fef08a') +
      blocks(286, 240, 1.02, 98) +
      child(410, 246, 1.02, { girl: false, dress: '#86efac', hair: '#2f3e2e' }) +
      `<text x="280" y="94" font-size="28" text-anchor="middle">✨</text>`,
    roomBackdrop(uid, '#fef3c7', '#fffbeb', '#fde68a', '#fef08a') +
      blocks(286, 240, 1.02, 99, undefined, true) +
      child(420, 246, 1.0, { girl: false, dress: '#86efac', hair: '#2f3e2e' }) +
      child(128, 244, 0.98, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e' }) +
      `<path d="M150 262 Q190 250 232 264" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.75"/>` +
      `<g fill="#94a3b8"><circle cx="330" cy="262" r="3.5"/><circle cx="360" cy="270" r="3"/></g>`,
    roomBackdrop(uid, '#fef3c7', '#fffbeb', '#fde68a', '#fef08a') +
      child(206, 246, 1.04, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e' }, 100) +
      child(354, 246, 1.02, { girl: false, dress: '#86efac', hair: '#2f3e2e' }, 101) +
      `<path d="M254 196 Q280 178 306 196" fill="none" stroke="#fb7185" stroke-width="5" stroke-linecap="round"/>` +
      heartShape(280, 150, 1.35) +
      `<g fill="#fde047" opacity="0.85"><circle cx="180" cy="130" r="4"/><circle cx="390" cy="140" r="4"/></g>`,
    roomBackdrop(uid, '#fef3c7', '#fffbeb', '#fde68a', '#fef08a') +
      blocks(280, 242, 1.12, 102, ['#3b82f6', '#22c55e', '#ef4444', '#facc15']) +
      child(180, 248, 1.0, { girl: true, dress: '#f9a8d4', hair: '#4b2e1e', armsUp: true }) +
      child(388, 248, 1.0, { girl: false, dress: '#86efac', hair: '#2f3e2e', armsUp: true }) +
      `<text x="280" y="92" font-size="30" text-anchor="middle">🎉✨</text>` +
      heartShape(120, 150, 1.1) + heartShape(450, 154, 1.1),
  ],

  'gau-con-hit-tho-khi-hoi-gian': (uid) => [
    backdrop(uid, '#e0f2fe', '#fef9c3') + sun(480, 54) + cloud(88, 34) +
      `<rect x="0" y="248" width="560" height="72" fill="#d6b48c"/><rect x="0" y="242" width="560" height="8" fill="#b08a5a"/>` +
      bear(212, 242, 1.08, 104) +
      hot(103, `<g transform="translate(372,232)"><ellipse cx="0" cy="-8" rx="62" ry="22" fill="#ef4444"/><rect x="-44" y="-44" width="52" height="34" rx="8" fill="#fca5a5"/><circle cx="-36" cy="16" r="15" fill="#334155"/><circle cx="36" cy="16" r="15" fill="#334155"/><circle cx="-36" cy="16" r="6" fill="#cbd5e1"/><circle cx="36" cy="16" r="6" fill="#cbd5e1"/><circle cx="70" cy="16" r="12" fill="#334155"/></g>`) +
      `<g fill="#94a3b8"><circle cx="456" cy="264" r="6"/><circle cx="476" cy="278" r="5"/></g>`,
    backdrop(uid, '#e0f2fe', '#fef9c3') + cloud(96, 36) + cloud(448, 44) +
      `<rect x="0" y="252" width="560" height="68" fill="#d6b48c"/><rect x="0" y="246" width="560" height="8" fill="#b08a5a"/>` +
      bear(280, 250, 1.16, 104) +
      `<g fill="#fb7185" opacity="0.55"><circle cx="250" cy="222" r="12"/><circle cx="310" cy="222" r="12"/></g>` +
      `<path d="M232 190 Q224 176 232 162 M328 190 Q336 176 328 162" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>` +
      `<g transform="translate(460,238)"><ellipse cx="0" cy="-8" rx="48" ry="18" fill="#ef4444"/><rect x="-34" y="-36" width="38" height="26" rx="7" fill="#fca5a5"/><circle cx="-28" cy="12" r="12" fill="#334155"/><circle cx="28" cy="12" r="12" fill="#334155"/></g>`,
    backdrop(uid, '#bae6fd', '#fef9c3') + sun(476, 54) + cloud(90, 36) +
      ground(252, '#86efac', '#4ade80') +
      bear(248, 248, 1.12, 105) +
      `<g transform="translate(388,246)"><rect x="-5" y="-44" width="10" height="46" fill="#15803d"/><circle cx="-14" cy="-54" r="13" fill="#f472b6"/><circle cx="14" cy="-54" r="13" fill="#f472b6"/><circle cx="0" cy="-66" r="13" fill="#f472b6"/><circle cx="0" cy="-54" r="9" fill="#fde047"/></g>` +
      `<g fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round" opacity="0.85"><path d="M292 168 Q330 142 372 156"/><path d="M292 190 Q336 172 382 184"/><path d="M292 212 Q330 198 366 208"/></g>` +
      hot(106, `<g fill="#fff" opacity="0.9"><circle cx="286" cy="164" r="7"/><circle cx="306" cy="148" r="9"/><circle cx="330" cy="146" r="6"/></g>`) +
      `<text x="180" y="132" font-size="26">🌬️</text>`,
    backdrop(uid, '#bae6fd', '#fef3c7') + sun(478, 54) + cloud(88, 36) +
      ground(252, '#86efac', '#4ade80') +
      bear(212, 248, 1.08, 104) +
      hot(107, `<g transform="translate(384,246)"><ellipse cx="0" cy="-10" rx="66" ry="24" fill="#22c55e"/><rect x="-46" y="-48" width="56" height="36" rx="9" fill="#4ade80"/><circle cx="-38" cy="14" r="16" fill="#334155"/><circle cx="38" cy="14" r="16" fill="#334155"/><circle cx="-38" cy="14" r="6" fill="#cbd5e1"/><circle cx="38" cy="14" r="6" fill="#cbd5e1"/><circle cx="70" cy="14" r="13" fill="#334155"/></g>`) +
      `<path d="M300 254 Q340 236 374 246" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="8 8" opacity="0.8"/>` +
      starsAround(384, 210, 5, 74) + heartShape(130, 152, 1.15),
  ],
};

export function renderPictureFrame(storyId, frameIdx = 0) {
  const uid = `${storyId}-${frameIdx}-${++svgUidSeq}`;
  const builder = SCENE_BUILDERS[storyId];
  let inner = '';
  if (builder) {
    const frames = builder(uid);
    inner = frames[frameIdx] || frames[0] || '';
  } else {
    inner = backdrop(uid, '#bae6fd', '#fef9c3') + ground(240);
  }
  return `<svg viewBox="0 0 560 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa truyện ${esc(storyId)} - tranh ${frameIdx + 1}" data-story="${esc(storyId)}" data-frame="${frameIdx}">
    ${inner}
  </svg>`;
}

export function getPictureSceneIds() {
  return Object.keys(SCENE_BUILDERS);
}
