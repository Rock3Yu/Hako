const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  clear: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
  rain: svg('<path d="M7 14a4 4 0 0 1 .4-8A5.2 5.2 0 0 1 17.3 7.6 3.3 3.3 0 0 1 17 14z"/><path d="M8.5 17.5 7.5 20M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5"/>'),
  snow: svg('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.8 4.6 12 6.6l2.2-2M9.8 19.4l2.2-2 2.2 2M4.6 11.2l2.7-.9-.6-2.8M19.4 12.8l-2.7.9.6 2.8M4.6 12.8l2.7.9-.6 2.8M19.4 11.2l-2.7-.9.6-2.8"/>'),
  dusk: svg('<path d="M7 16a5 5 0 0 1 10 0M3 16h18M8 20h8M12 5v3M5 9l1.6 1.6M19 9l-1.6 1.6"/>'),
  night: svg('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'),
  on: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  off: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),
  fold: svg('<path d="m7 10 5 5 5-5"/>'),
};
const key = (k) => `<kbd aria-hidden="true">${k}</kbd>`;
const FOLD = 'hako-fold';
const NAMES = { clear: '晴', rain: '雨', dusk: '黄昏', night: '夜' };

export function createUI({ places, onPlace, onMood, onMute }) {
  const nav = document.getElementById('switch'), keys = Object.keys(NAMES);
  const button = (html, label, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; return b; };
  const moods = keys.map((k, i) => button(ICON[k] + key(i + 1), `${NAMES[k]}（${i + 1}）`, () => onMood(k), 'mood'));
  const mute = button(ICON.on + key('M'), '静音（M）', () => toggle(), 'mute');
  const toggle = () => { const m = onMute(); mute.innerHTML = (m ? ICON.off : ICON.on) + key('M'); mute.title = m ? '打开声音（M）' : '静音（M）'; mute.setAttribute('aria-label', mute.title); mute.setAttribute('aria-pressed', m); };
  const spots = places.map((p, i) => button(`<span>${p.label}</span>${key(i + 5)}`, `${p.title}（${i + 5}）`, () => onPlace(p.id), 'place'));
  // 收起后只留一个小箭头，按键照常可用；浏览器记住上次的选择
  const fold = button(ICON.fold + key('H'), '', () => setFold(!nav.classList.contains('folded')), 'fold');
  const setFold = (f, save = true) => {
    nav.classList.toggle('folded', f); fold.title = f ? '显示控件（H）' : '隐藏控件（H）'; fold.setAttribute('aria-label', fold.title); fold.setAttribute('aria-expanded', !f);
    if (save) try { localStorage.setItem(FOLD, f ? '1' : ''); } catch { /* 隐私模式下不记 */ }
  };
  let folded = false; try { folded = localStorage.getItem(FOLD) === '1'; } catch { /* 同上 */ }
  setFold(folded, false);
  const group = (label, ...items) => { const d = document.createElement('div'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', label); d.append(...items); return d; };
  nav.append(group('氛围', ...moods), document.createElement('i'), group('地点', ...spots), document.createElement('i'), group('声音和显示', mute, fold));
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const i = '1234'.indexOf(e.key); if (e.key.length === 1 && i >= 0) onMood(keys[i]); const j = '5678'.indexOf(e.key); if (e.key.length === 1 && places[j]) onPlace(places[j].id); if (e.repeat) return; const c = e.key.toLowerCase(); if (c === 'm') toggle(); if (c === 'h') setFold(!nav.classList.contains('folded')); });
  const rgb = (c) => { const n = c.getHex(); return `${n >> 16} ${(n >> 8) & 255} ${n & 255}`; };
  return {
    place(id) {
      spots.forEach((b, i) => b.setAttribute('aria-pressed', places[i].id === id));
      const wet = moods[1], snow = places.find((p) => p.id === id)?.weather === 'snow'; wet.innerHTML = ICON[snow ? 'snow' : 'rain'] + key(2); wet.title = `${snow ? '雪' : '雨'}（2）`; wet.setAttribute('aria-label', wet.title);
    },
    mood(key) { moods.forEach((b, i) => b.setAttribute('aria-pressed', keys[i] === key)); },
    apply(m) { const s = document.documentElement.style; s.setProperty('--ink', rgb(m.ui.ink)); s.setProperty('--paper', rgb(m.ui.paper)); },
  };
}
