'use strict';
{
const $ = (s, el = document) => el.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

/* ---------- Gambar ---------- */
const INK = '#1d2747';
const ACCESSORIES = [
  { need: 25, name: 'topi', art: `<g transform="translate(0 20)"><path d="M84 44q46-52 92 0z" fill="#2a6fdb" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M170 44h40" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>` },
  { need: 75, name: 'kacamata', art: `<g fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="6"><circle cx="104" cy="111" r="21"/><circle cx="156" cy="111" r="21"/><path d="M125 109h10"/></g>` },
  { need: 150, name: 'syal', art: `<path d="M84 168q46 26 92 0l4 16q-50 28-100 0z" fill="#f0483e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M152 184l8 34h-20l-6-30z" fill="#f0483e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` },
  { need: 300, name: 'medali', art: `<path d="M112 160l18 26 18-26" fill="none" stroke="#2a6fdb" stroke-width="9"/><circle cx="130" cy="196" r="17" fill="#ffd24a" stroke="${INK}" stroke-width="6"/>` },
  { need: 500, name: 'mahkota', art: `<g transform="translate(0 20)"><path d="M90 44 84 2l26 20 20-26 20 26 26-20-6 42z" fill="#ffd24a" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>` },
];
/* Raut: calm, happy, atau think. Dengan `head`, hanya kepalanya yang tampak. */
const mascot = (mood = 'calm', head = false) => {
  const eyes = {
    calm: '<circle cx="106" cy="112" r="8"/><circle cx="154" cy="112" r="8"/>',
    happy: `<g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"><path d="M95 114q11-14 22 0M143 114q11-14 22 0"/></g>`,
    think: '<circle cx="112" cy="105" r="8"/><circle cx="160" cy="105" r="8"/>',
  }[mood];
  const mouth = { calm: 'M116 134q7 9 14 0q7 9 14 0', happy: 'M114 132h32q-3 22-16 22t-16-22z', think: 'M122 141h16' }[mood];
  const arms = mood === 'happy' ? 'M94 186 60 152M166 186l34-34' : 'M98 188 84 214M162 188l32-14';
  const body = `<ellipse cx="130" cy="238" rx="74" ry="7" fill="${INK}" opacity=".16"/>
  <g fill="none" stroke-linecap="round"><path d="M164 222q48 6 42-34" stroke="${INK}" stroke-width="26"/><path d="M164 222q48 6 42-34" stroke="#ff8a3c" stroke-width="13"/></g>
  <path d="M96 156Q74 236 100 236H160Q186 236 164 156z" fill="#ff8a3c" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M112 178q18-10 36 0 8 44-18 46-26-2-18-46z" fill="#ffe3cb"/>
  ${mood === 'happy' ? '' : `<g transform="translate(200 158) rotate(20)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-7-34H7V22L0 36-7 22z" fill="#3567cf"/><path d="M-7-34H7v-10H-7z" fill="${INK}"/></g>`}
  <g fill="none" stroke-linecap="round"><path d="${arms}" stroke="${INK}" stroke-width="27"/><path d="${arms}" stroke="#ff8a3c" stroke-width="14"/></g>`;
  return `<svg viewBox="${head ? '56 22 148 154' : '-4 -2 268 252'}">${head ? '' : body}
  <path d="M76 114 72 42l38 24q20-5 40 0l38-24-4 72q0 54-54 54T76 114z" fill="#ff8a3c" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
  <path d="m82 58 14 10-13 12zM178 58l-14 10 13 12z" fill="#ffc7a1"/><path d="M130 68v16M116 70v10M144 70v10" stroke="#d9641c" stroke-width="6" stroke-linecap="round"/><ellipse cx="130" cy="138" rx="26" ry="20" fill="#ffe3cb"/>
  <g fill="${INK}">${eyes}<path d="M123 122h14l-7 8z"/></g>
  <path d="${mouth}" fill="${mood === 'happy' ? '#a8324a' : 'none'}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M94 134 68 130M94 143l-24 5M166 134l26-4M166 143l24 5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${ACCESSORIES[store.settings.wear]?.art ?? ''}</svg>`;
};
const starRow = (n) => `<svg class="stars" viewBox="0 0 72 24" role="img" aria-label="${n} dari 3 bintang">${[0, 1, 2].map((i) => `<path transform="translate(${i * 24})" d="m12 1.5 3.2 6.9 7.3.9-5.4 5.1 1.5 7.4L12 18l-6.6 3.8 1.5-7.4L1.5 9.3l7.3-.9z" fill="${i < n ? 'var(--star)' : 'none'}" stroke="${i < n ? 'var(--star)' : 'currentColor'}" stroke-width="1.8" stroke-linejoin="round"/>`).join('')}</svg>`;
/* Bentuk dan warna sama-sama berbeda, jadi tetap terbaca oleh yang buta warna. */
const SHAPES = [
  ['lingkaran', '#f0483e', '<circle cx="12" cy="12" r="9"/>'],
  ['segitiga', '#2f8f3a', '<path d="M12 3 22 21H2z"/>'],
  ['kotak', '#2a6fdb', '<path d="M4 4h16v16H4z"/>'],
  ['bintang', '#d98a00', '<path d="m12 1.5 3.2 6.9 7.3.9-5.4 5.1 1.5 7.4L12 18l-6.6 3.8 1.5-7.4L1.5 9.3l7.3-.9z"/>'],
  ['hati', '#e0449a', '<path d="M12 21.5C-4 11 4 1 12 7.5 20 1 28 11 12 21.5z"/>'],
  ['bulan', '#8453c9', '<path d="M16 2a10.5 10.5 0 1 0 5.5 15A9.5 9.5 0 0 1 16 2z"/>'],
];
const shape = (v) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${SHAPES[v - 1][1]}">${SHAPES[v - 1][2]}</svg>`;
const CAT = `<g stroke="${INK}" stroke-width=".7" stroke-linejoin="round"><path d="M-3-.5-2.8-3.8-.8-2.5H.8L2.8-3.8 3-.5A3 3 0 0 1-3-.5z" fill="#ff8a3c"/><path d="M-1-.2v.1M1-.2v.1" stroke-linecap="round"/></g>`;
const HOUSE = `<g stroke="${INK}" stroke-width=".7" stroke-linejoin="round"><path d="M-2.7-.5h5.4v4h-5.4z" fill="#fff"/><path d="M-3.6-.3 0-3.7 3.6-.3z" fill="#f0483e"/><path d="M-.8 3.5V1.2H.8v2.3z" fill="#2a6fdb"/></g>`;
const art = {
  sudoku: () => {
    const v = [1, 2, 0, 4, 3, 0, 1, 2, 2, 1, 4, 0, 0, 3, 2, 1];
    return `<rect x="55" y="15" width="130" height="130" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M87.5 15v130M152.5 15v130M55 47.5h130M55 112.5h130" stroke="#b9c1d6" stroke-width="2"/><path d="M120 15v130M55 80h130" stroke="${INK}" stroke-width="4"/>` +
      v.map((n, i) => n ? `<g transform="translate(${60.5 + i % 4 * 32.5} ${20.5 + (i >> 2) * 32.5}) scale(.9)">${shape(n).replace('<svg', '<svg width="24" height="24"')}</g>` : '').join('');
  },
  crossmath: () => {
    const cells = ['3', '+', '4', '=', '7', '+', '', '', '', '−', '5', '', '', '', '2', '=', '', '', '', '=', '8', '−', '3', '=', '5'];
    return `<rect x="55" y="15" width="130" height="130" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>` + cells.map((c, i) => {
      const x = 58 + i % 5 * 25, y = 18 + Math.floor(i / 5) * 25, pen = i === 2 || i === 20;
      return c && `<rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="${pen ? '#1f4fb5' : '#eceae4'}" fill-opacity="${pen ? .16 : 1}"/><text x="${x + 12}" y="${y + 18}" font-size="17" font-weight="700" text-anchor="middle" fill="${pen ? '#1f4fb5' : INK}">${c}</text>`;
    }).join('');
  },
  kata: () => {
    const rows = ['KSUBI', 'AEMTO', 'NGLAR', 'BAPEK', 'IRUNS'];
    return `<rect x="55" y="15" width="130" height="130" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="84" y="19" width="22" height="122" rx="11" fill="#1f4fb5" fill-opacity=".1" stroke="#1f4fb5" stroke-width="4"/><g font-size="17" font-weight="800" fill="${INK}" text-anchor="middle">` +
      rows.map((r, y) => [...r].map((ch, x) => `<text x="${70 + x * 25}" y="${36 + y * 25}">${ch}</text>`).join('')).join('') +
      `</g>`;
  },
  rute: () => `<rect x="55" y="15" width="130" height="130" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M75 37h45v44H77v44h86V81" fill="none" stroke="#1f4fb5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M98 59H55M142 15v88H98M142 59h22" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g transform="translate(76 37) scale(4)">${CAT}</g><g transform="translate(163 82) scale(4.2)">${HOUSE}</g>`,
};

/* ---------- Data tersimpan ---------- */
const KEY = 'petak-v1', OLD_KEY = 'otak-segar-v1'; // Nama lama game, dibaca sekali agar kemajuan tidak hilang.
const store = {
  settings: { big: false, sound: true, timer: false, errors: true, theme: 'auto', pictures: true, wear: -1 },
  level: {}, saves: {}, done: {},
  career: { open: 1, start: 0, stars: {} }, days: { count: 0, last: '' }, records: {}, name: Math.floor(Math.random() * 96),
};
try {
  const old = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)) || {};
  Object.assign(store.settings, old.settings);
  for (const k of ['level', 'saves', 'done', 'career', 'days', 'records']) Object.assign(store[k], old[k]);
  store.name = old.name ?? store.name;
} catch { /* Data rusak atau penyimpanan diblokir: mulai dari awal. */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* Tetap bisa bermain tanpa simpanan. */ } };
const today = () => new Date().toDateString();

/* ---------- Suara ---------- */
let audio;
const TUNES = { tap: [[440, 0]], good: [[523, 0], [784, .08]], bad: [[262, 0]], win: [[523, 0], [659, .12], [784, .24], [1047, .36]] };
function sound(name) {
  if (name === 'good') mood('happy');
  if (name === 'bad') mood('think');
  if (!store.settings.sound) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    for (const [freq, at] of TUNES[name]) {
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + at;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(.09, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .22);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + .24);
    }
  } catch { /* Perangkat tanpa suara. */ }
}

/* ---------- Keadaan bersama ---------- */
const board = $('#board'), controls = $('#controls');
/* Jenis permainan: bebas, karier (Petualangan), atau vs (Tanding). */
let mode = { kind: 'bebas' };
let page = 'home', cur = null, request = 0;
const say = (text) => { $('#status').textContent = text; };
const levelOf = (g) => store.level[g] ?? 0;
const slot = (g) => mode.kind === 'karier' ? `L${mode.level}` : `${g}:${levelOf(g)}`;
const hintsUsed = () => cur.hints ? `${cur.hints} jawaban dibuka` : 'Tanpa membuka jawaban';

let moodTimer;
function mood(name) {
  $('#buddy').innerHTML = mascot(name, true);
  clearTimeout(moodTimer);
  if (name !== 'calm') moodTimer = setTimeout(mood, 2400, 'calm');
}

/* Petunjuk dua tahap: arahan dulu (gratis), jawaban hanya bila diminta lagi. */
let clue = false, idle = 0;
function setClue(on) {
  clue = on;
  $('[data-act=hint]').textContent = on ? 'Buka jawaban' : 'Petunjuk';
}
/* Dipanggil setiap papan berubah. */
function moved() {
  idle = 0;
  setClue(false);
  const count = mode.kind !== 'vs' && GAMES[page].count?.();
  $('#progress').replaceChildren(...(count ? [meter(count[0] / count[1], 'Kemajuan soal ini'), el('span', { textContent: `${count[0]}/${count[1]}` })] : []));
}
function nudge() {
  if (mode.kind === 'vs' || clue || cur.nudged || ++idle < 60) return;
  cur.nudged = true;
  mood('think');
  say(mode.kind === 'karier' ? 'Buntu? Tekan Petunjuk. Arahan tidak mengurangi bintang' : 'Buntu? Tekan Petunjuk untuk dapat arahan');
}
const showErrors = () => store.settings.errors && mode.kind !== 'vs';

function popup(title, body, actions, picture = '') {
  const pop = $('#popup');
  $('#pop-title').textContent = title;
  $('#pop-text').replaceChildren(typeof body === 'string' ? el('p', { textContent: body }) : body);
  $('#pop-art').innerHTML = picture;
  $('#pop-art').hidden = !picture;
  $('#pop-actions').replaceChildren(...actions.map(([label, run], i) => el('button', {
    className: i ? 'btn' : 'btn main', textContent: label, onclick: () => { pop.close(); run?.(); },
  })));
  if (!pop.open) pop.showModal();
}

function confetti() {
  const colors = ['#1f4fb5', '#7f9fdc', '#d3920f', '#e8e6e0', '#22242a', '#1f4fb5'];
  $('#confetti').replaceChildren(...Array.from({ length: 48 }, (_, i) => {
    const bit = el('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 6]};animation-delay:${Math.random() * .7}s;--x:${Math.random() * 160 - 80}px`;
    return bit;
  }));
  setTimeout(() => $('#confetti').replaceChildren(), 3600);
}

/* Jaga tantangan tetap pas: tawarkan naik bila lancar, turun bila berat. */
function otherLevel() {
  const now = levelOf(page), names = GAMES[page].levels, hints = cur.hints ?? 0;
  const to = !hints && now < names.length - 1 ? now + 1 : hints >= 3 && now > 0 ? now - 1 : now;
  return to === now ? [] : [[`Coba ${names[to]}`, () => { store.level[page] = to; save(); drawLevels(); load(); }]];
}

function win(title, text, extra = []) {
  cur.done = true;
  if (mode.kind === 'vs') return Vs.finish();
  const d = store.done[page] ||= { total: 0, last: '' };
  d.total++;
  d.last = today();
  if (store.days.last !== today()) { store.days.count++; store.days.last = today(); }
  if (mode.kind === 'karier') [title, text, extra] = careerWin(title, text, extra);
  save();
  sound('win');
  confetti();
  const time = store.settings.timer ? `. Waktu ${clock(cur.time)}` : '';
  const next = mode.kind === 'karier' ? [] : [['Main lagi', () => load(true)], ...(extra.length ? [] : otherLevel()), ['Ke beranda', () => { location.hash = ''; }]];
  const body = el('div', {}, el('p', { textContent: text + time }));
  if (mode.kind === 'karier' && mode.level < LEVELS) {
    const at = mode.level % WORLD || WORLD, w = worldOf(mode.level);
    body.append(meter(at / WORLD, `Kemajuan dunia ${WORLDS[w - 1]}`), el('p', { textContent: at === WORLD ? `Berikutnya ${GAMES[gameOf(mode.level + 1)].title}` : `Berikutnya ${GAMES[gameOf(mode.level + 1)].title}. ${WORLD - at} level lagi sampai ${WORLDS[w] ?? 'akhir'}` }));
  }
  popup(title, body, [...extra, ...next], mascot('happy') + (mode.kind === 'karier' ? starRow(mode.stars) : ''));
}

/* ---------- Sudoku ---------- */
const usePics = () => store.settings.pictures && cur.p.n <= 6;
const face = (v) => usePics() ? shape(v) : String(v);
const nameOf = (v) => usePics() ? SHAPES[v - 1][0] : String(v);

const sudoku = {
  title: 'Sudoku', about: 'Tiap baris, kolom, dan blok tanpa isi kembar',
  levels: ['Mungil 4×4', 'Sedang 6×6', 'Besar 9×9', 'Ahli 9×9'],
  help: ['Isi semua kotak. Dalam satu baris, kolom, atau blok bergaris tebal, tidak boleh ada yang kembar', 'Ketuk kotak, lalu pilih isinya', 'Catatan: tulis beberapa kemungkinan dalam satu kotak', 'Papan ketik: panah, angka, Backspace, N untuk catatan, Ctrl+Z untuk urungkan'],
  start: (p) => ({ v: [...p.clues], notes: p.clues.map(() => 0), sel: p.clues.indexOf(0), undo: [] }),
  touched: () => cur.undo.length > 0,
  progress: () => cur.v.filter((v, i) => v && !cur.p.clues[i]).length / cur.p.clues.filter((v) => !v).length,
  answer: () => cur.v,
  count: () => [cur.v.filter((v, i) => v && !cur.p.clues[i] && (v === cur.p.solution[i] || !showErrors())).length, cur.p.clues.filter((v) => !v).length],
  draw() {
    const { n, boxH, boxW } = cur.p;
    const grid = el('div', { className: 'grid sud' });
    grid.style.setProperty('--n', n);
    grid.append(...cur.v.map((_, i) => {
      const r = Math.floor(i / n), c = i % n;
      const cell = el('button', { className: 'cell', onclick: () => { cur.sel = i; this.paint(); } });
      if (c % boxW === boxW - 1 && c < n - 1) cell.classList.add('r');
      if (r % boxH === boxH - 1 && r < n - 1) cell.classList.add('b');
      return cell;
    }));
    board.replaceChildren(grid);

    const pad = el('div', { className: n === 4 ? 'pad four' : 'pad' }, ...Array.from({ length: n }, (_, k) => {
      const b = el('button', { className: 'btn', innerHTML: face(k + 1), onclick: () => this.put(k + 1) });
      return b;
    }));
    const row = el('div', { className: 'row' },
      el('button', { className: 'btn', textContent: 'Hapus', onclick: () => this.put(0) }),
      el('button', { className: 'btn', id: 'undo', textContent: 'Urungkan', onclick: () => this.undo() }),
      el('button', { className: 'btn', id: 'notes', textContent: 'Catatan', onclick: () => this.toggleNotes() }));
    if (n <= 6) row.append(el('button', {
      className: 'btn', textContent: usePics() ? 'Pakai angka' : 'Pakai gambar',
      onclick: () => { store.settings.pictures = !store.settings.pictures; save(); this.draw(); },
    }));
    controls.replaceChildren(pad, row);
    this.paint();
    if (!cur.done) say('Pilih kotak, lalu isinya');
  },
  paint() {
    const { n, boxH, boxW, clues, solution } = cur.p, s = cur.sel;
    const at = (i) => [Math.floor(i / n), i % n];
    const [sr, sc] = at(s);
    [...board.firstChild.children].forEach((cell, i) => {
      const [r, c] = at(i), v = cur.v[i];
      const bad = showErrors() && v !== 0 && v !== solution[i];
      const near = r === sr || c === sc || (Math.floor(r / boxH) === Math.floor(sr / boxH) && Math.floor(c / boxW) === Math.floor(sc / boxW));
      cell.classList.toggle('given', clues[i] !== 0);
      cell.classList.toggle('peer', near && i !== s);
      cell.classList.toggle('same', v !== 0 && v === cur.v[s]);
      cell.classList.toggle('bad', bad);
      cell.classList.toggle('sel', i === s);
      cell.tabIndex = i === s ? 0 : -1;
      const marks = Array.from({ length: n }, (_, k) => k + 1).filter((k) => cur.notes[i] >> k & 1);
      cell.innerHTML = v ? face(v) : marks.length ? `<span class="notes">${marks.map((k) => `<span>${face(k)}</span>`).join('')}</span>` : '';
      const what = v ? nameOf(v) + (clues[i] ? ', soal' : bad ? ', salah' : '') : marks.length ? `catatan ${marks.map(nameOf).join(', ')}` : 'kosong';
      cell.setAttribute('aria-label', `Baris ${r + 1} kolom ${c + 1}, ${what}`);
    });
    $('#undo').disabled = !cur.undo.length || cur.done;
    $('#notes').setAttribute('aria-pressed', !!cur.noting);
    controls.querySelectorAll('.pad .btn').forEach((b, k) => {
      const left = Math.max(0, n - cur.v.filter((x, i) => x === k + 1 && (x === solution[i] || !showErrors())).length);
      b.disabled = !left;
      b.dataset.left = left || '';
      b.setAttribute('aria-label', `Isi ${nameOf(k + 1)}, sisa ${left}`);
    });
    moved();
  },
  remember() {
    cur.undo.push([[...cur.v], [...cur.notes]]);
    if (cur.undo.length > 60) cur.undo.shift();
  },
  put(v) {
    const i = cur.sel, { n, boxH, boxW, clues, solution } = cur.p;
    if (cur.done || v > n) return;
    if (clues[i]) return say('Kotak ini bagian dari soal');
    if (v === 0 ? !cur.v[i] && !cur.notes[i] : !cur.noting && cur.v[i] === v) return;
    this.remember();
    if (v && cur.noting) {
      cur.v[i] = 0;
      cur.notes[i] ^= 1 << v;
      sound('tap');
    } else {
      cur.v[i] = v;
      cur.notes[i] = 0;
      if (v) {
        const r = Math.floor(i / n), c = i % n;
        cur.notes = cur.notes.map((m, j) => {
          const y = Math.floor(j / n), x = j % n;
          const near = y === r || x === c || (Math.floor(y / boxH) === Math.floor(r / boxH) && Math.floor(x / boxW) === Math.floor(c / boxW));
          return near ? m & ~(1 << v) : m;
        });
      }
      const wrong = showErrors() && v && v !== solution[i];
      sound(wrong ? 'bad' : 'tap');
      say(wrong ? 'Belum pas, coba yang lain' : '');
    }
    this.after();
    if (v && cur.v[i] === v && !cur.done && showErrors()) this.praise(i);
  },
  /* Sorot baris, kolom, atau blok yang baru saja lengkap. */
  praise(i) {
    const { n, boxH, boxW, solution } = cur.p, cells = [...board.firstChild.children];
    const row = (j) => Math.floor(j / n), col = (j) => j % n;
    const box = (j) => Math.floor(row(j) / boxH) * n + Math.floor(col(j) / boxW);
    const full = [['Baris', row], ['Kolom', col], ['Blok', box]].map(([name, of]) => [name, cells.map((_, j) => j).filter((j) => of(j) === of(i))])
      .filter(([, group]) => group.every((j) => cur.v[j] === solution[j]));
    cells.forEach((c) => c.classList.remove('glow'));
    if (!full.length) return;
    void board.offsetWidth;
    full.forEach(([, group]) => group.forEach((j) => cells[j].classList.add('glow')));
    sound('good');
    const names = full.map(([name], k) => k ? name.toLowerCase() : name);
    say(`${names.length > 1 ? `${names.slice(0, -1).join(', ')} dan ${names.at(-1)}` : names[0]} selesai`);
  },
  after() {
    this.paint();
    save();
    if (cur.v.includes(0)) return;
    const wrong = cur.v.filter((v, i) => v !== cur.p.solution[i]).length;
    if (wrong) say(mode.kind === 'vs' ? 'Masih ada kotak yang salah' : `${wrong} kotak masih salah`);
    else win('Sudoku selesai', hintsUsed());
  },
  undo() {
    if (cur.done || !cur.undo.length) return;
    [cur.v, cur.notes] = cur.undo.pop();
    say('');
    this.paint();
    save();
  },
  toggleNotes() {
    cur.noting = !cur.noting;
    say(cur.noting ? 'Mode catatan aktif' : 'Mode catatan mati');
    this.paint();
  },
  look() {
    const { n, boxH, boxW, solution } = cur.p;
    const wrong = cur.v.findIndex((v, i) => v && v !== solution[i]);
    const options = (i) => {
      const r = Math.floor(i / n), c = i % n, used = new Set();
      cur.v.forEach((v, j) => {
        const y = Math.floor(j / n), x = j % n;
        if (y === r || x === c || (Math.floor(y / boxH) === Math.floor(r / boxH) && Math.floor(x / boxW) === Math.floor(c / boxW))) used.add(v);
      });
      return Array.from({ length: n }, (_, k) => k + 1).filter((k) => !used.has(k));
    };
    if (wrong >= 0) cur.sel = wrong;
    else cur.sel = cur.v.map((v, i) => [i, v ? 99 : options(i).length]).sort((a, b) => a[1] - b[1])[0][0];
    this.paint();
    const left = options(cur.sel);
    say(wrong >= 0 ? 'Isi kotak ini belum pas' : left.length === 1 ? 'Coba kotak ini, pilihannya tinggal satu' : `Coba kotak ini. Yang masih mungkin: ${left.map(nameOf).join(', ')}`);
    return true;
  },
  hint() {
    const { solution } = cur.p;
    let i = cur.sel;
    if (cur.v[i] === solution[i]) i = cur.v.findIndex((v, j) => v !== solution[j]);
    cur.sel = i;
    cur.noting = false;
    this.put(solution[i]);
    if (!cur.done && !cur.v.every((v) => v)) say(`Kotak ini ${nameOf(solution[i])}`);
  },
  key(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') return this.undo(), true;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const { n } = cur.p, d = ARROWS[e.key];
    if (d !== undefined) {
      cur.sel = shift(n, cur.sel, d);
      this.paint();
      board.firstChild.children[cur.sel].focus();
    } else if (/^[1-9]$/.test(e.key)) this.put(+e.key);
    else if (['Backspace', 'Delete', '0'].includes(e.key)) this.put(0);
    else if (e.key.toLowerCase() === 'n') this.toggleNotes();
    else return false;
    return true;
  },
};

/* Arah: 0 atas, 1 kanan, 2 bawah, 3 kiri */
const ARROWS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
function shift(n, i, d) {
  const r = Math.floor(i / n) + [-1, 0, 1, 0][d], c = i % n + [0, 1, 0, -1][d];
  return r < 0 || c < 0 || r >= n || c >= n ? i : r * n + c;
}
function cellAt(e, n) {
  const box = board.firstChild.getBoundingClientRect();
  const clamp = (x) => Math.max(0, Math.min(n - 1, Math.floor(x * n)));
  return clamp((e.clientY - box.top) / box.height) * n + clamp((e.clientX - box.left) / box.width);
}

/* ---------- Cari Kata ---------- */
const kata = {
  title: 'Cari Kata', about: 'Temukan semua kata di papan huruf',
  levels: ['Mudah', 'Sedang', 'Sulit'],
  help: ['Temukan semua kata di daftar', 'Geser dari huruf pertama ke huruf terakhir, atau ketuk keduanya', 'Mudah: mendatar dan menurun', 'Sedang: ditambah miring', 'Sulit: semua arah, termasuk terbalik', 'Papan ketik: panah untuk pindah, Enter di huruf pertama dan terakhir'],
  start: () => ({ found: [] }),
  touched: () => cur.found.length > 0,
  progress: () => cur.found.length / cur.p.words.length,
  answer: () => cur.p.words.flatMap((w) => [w.cells[0], w.cells.at(-1)]),
  draw() {
    const { n, letters, theme } = cur.p;
    this.anchor = this.end = null;
    this.drag = false;
    const grid = el('div', { className: 'grid kata' });
    grid.style.setProperty('--n', n);
    grid.append(...[...letters].map((ch, i) => {
      const cell = el('button', { className: 'cell', textContent: ch, tabIndex: i ? -1 : 0 });
      cell.setAttribute('aria-label', `${ch}, baris ${Math.floor(i / n) + 1} kolom ${i % n + 1}`);
      // Klik dari papan ketik atau pembaca layar; sentuhan ditangani di bawah.
      cell.onclick = (e) => { if (e.detail === 0) this.tap(i); };
      return cell;
    }));
    grid.onpointerdown = (e) => {
      if (cur.done || e.button) return;
      grid.setPointerCapture(e.pointerId);
      this.previous = this.anchor;
      this.anchor = this.end = cellAt(e, n);
      this.drag = true;
      this.lines();
    };
    grid.onpointermove = (e) => {
      if (!this.drag) return;
      this.end = this.snap(this.anchor, cellAt(e, n));
      this.lines();
    };
    grid.onpointerup = () => {
      if (!this.drag) return;
      this.drag = false;
      const from = this.anchor, to = this.end;
      if (from !== to) {
        this.anchor = null;
        this.check(from, to);
      } else {
        this.anchor = this.previous;
        this.tap(to);
      }
    };
    grid.onpointercancel = () => { this.drag = false; this.anchor = null; this.lines(); };
    board.replaceChildren(grid);
    board.insertAdjacentHTML('afterbegin', `<svg class="lines" viewBox="0 0 ${n} ${n}" aria-hidden="true"></svg>`);
    board.append(board.firstChild.nextSibling); // Huruf berada di atas garis.
    controls.replaceChildren(el('ul', { className: 'words', ariaLabel: 'Daftar kata' }));
    this.list();
    this.lines();
    if (!cur.done) say(`Tema ${theme}, ${cur.p.words.length} kata${mode.secret ? '. Daftar hanya menampilkan huruf depan' : ''}`);
  },
  list() {
    moved();
    $('.words').replaceChildren(...cur.p.words.map((w) => {
      const secret = mode.secret && !cur.done && !cur.found.includes(w.word);
      const li = el('li', { textContent: secret ? w.word[0] + ' _'.repeat(w.word.length - 1) : w.word });
      if (secret) li.setAttribute('aria-label', `Kata tersembunyi, huruf depan ${w.word[0]}, ${w.word.length} huruf`);
      if (cur.found.includes(w.word)) {
        li.className = 'found';
        li.setAttribute('aria-label', `${w.word}, sudah ditemukan`);
      }
      return li;
    }));
  },
  lines() {
    const { n, words } = cur.p;
    const loop = (a, b, kind = '') => {
      const [x1, y1, x2, y2] = [a % n, Math.floor(a / n), b % n, Math.floor(b / n)].map((x) => x + .5);
      const long = Math.hypot(x2 - x1, y2 - y1) + .78, turn = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      return `<rect class="${kind}" x="-.39" y="-.39" width="${long}" height=".78" rx=".39" transform="translate(${x1} ${y1}) rotate(${turn})"/>`;
    };
    const found = cur.found.map((name) => {
      const { cells } = words.find((w) => w.word === name);
      return loop(cells[0], cells.at(-1));
    });
    if (this.anchor !== null) found.push(loop(this.anchor, this.end ?? this.anchor, 'draft'));
    $('.lines').innerHTML = found.join('');
  },
  snap(from, to) {
    const { n } = cur.p, r = Math.floor(from / n), c = from % n;
    const dr = Math.floor(to / n) - r, dc = to % n - c;
    if (!dr && !dc) return from;
    const turn = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
    const y = Math.round(Math.sin(turn)), x = Math.round(Math.cos(turn));
    let len = Math.max(Math.abs(dr), Math.abs(dc));
    const inside = (k) => r + y * k >= 0 && r + y * k < n && c + x * k >= 0 && c + x * k < n;
    while (!inside(len)) len--;
    return (r + y * len) * n + c + x * len;
  },
  tap(i) {
    if (cur.done) return;
    const from = this.anchor;
    if (from === null) {
      this.anchor = this.end = i;
      sound('tap');
      say('Pilih huruf terakhir');
    } else {
      this.anchor = null;
      if (from === i) say('Pilihan batal');
      else if (this.snap(from, i) === i) return this.check(from, i);
      else {
        this.anchor = this.end = i;
        say('Huruf pertama dipindah. Pilih huruf terakhir');
      }
    }
    this.lines();
  },
  check(from, to) {
    idle = 0;
    const hit = cur.p.words.find(({ cells }) => (cells[0] === from && cells.at(-1) === to) || (cells[0] === to && cells.at(-1) === from));
    if (hit && !cur.found.includes(hit.word)) {
      cur.found.push(hit.word);
      board.querySelectorAll('.hint, .zone').forEach((c) => c.classList.remove('hint', 'zone'));
      sound('good');
      save();
      this.list();
      const left = cur.p.words.length - cur.found.length;
      say(`${hit.word} ketemu${left ? `, sisa ${left}` : ''}`);
      if (!left) win('Semua kata ketemu', hintsUsed());
    } else {
      mood('think');
      say(hit ? 'Kata ini sudah ketemu' : 'Bukan kata di daftar');
    }
    this.lines();
  },
  count: () => [cur.found.length, cur.p.words.length],
  look() {
    const { n, words } = cur.p, { word, cells } = words.find((x) => !cur.found.includes(x.word));
    const name = mode.secret ? 'Kata itu' : word, all = $('.kata').children;
    if (all[cells[0]].classList.contains('hint')) {
      const dr = Math.sign(Math.floor(cells.at(-1) / n) - Math.floor(cells[0] / n)), dc = Math.sign(cells.at(-1) % n - cells[0] % n);
      say(`${name} berjalan ke ${[dc && (dc > 0 ? 'kanan' : 'kiri'), dr && (dr > 0 ? 'bawah' : 'atas')].filter(Boolean).join(' ')}`);
      return false;
    }
    const row = Math.floor(cells[0] / n);
    [...all].forEach((c, i) => c.classList.toggle('zone', Math.floor(i / n) === row));
    say(mode.secret ? 'Satu kata dimulai di baris yang ditandai' : `${word} dimulai di baris yang ditandai`);
    return true;
  },
  hint() {
    const w = cur.p.words.find((x) => !cur.found.includes(x.word));
    const cell = $('.kata').children[w.cells[0]];
    board.querySelectorAll('.hint, .zone').forEach((c) => c.classList.remove('hint', 'zone'));
    void cell.offsetWidth;
    cell.classList.add('hint');
    say(mode.secret ? `Satu kata dimulai dari huruf ${w.word[0]} yang dilingkari` : `${w.word} dimulai dari huruf ${w.word[0]} yang dilingkari`);
  },
  key(e) {
    const d = ARROWS[e.key], cells = [...$('.kata').children];
    if (d === undefined || e.ctrlKey || e.metaKey || e.altKey) return false;
    const now = Math.max(0, cells.findIndex((c) => c.tabIndex === 0)), next = shift(cur.p.n, now, d);
    cells[now].tabIndex = -1;
    cells[next].tabIndex = 0;
    cells[next].focus();
    if (this.anchor !== null) { this.end = this.snap(this.anchor, next); this.lines(); }
    return true;
  },
};

/* ---------- Cari Rute ---------- */
const rute = {
  title: 'Cari Rute', about: 'Antar kucing ke rumah lewat jalan terpendek',
  levels: ['Mudah', 'Sedang', 'Sulit'],
  help: ['Antar kucing ke rumah dengan langkah sesedikit mungkin', 'Geser di sepanjang jalan, atau pakai tombol panah', 'Mundur menghapus jejak, jadi langkahnya tidak dihitung', 'Kebanyakan labirin punya lebih dari satu jalan'],
  start: (p) => ({ path: [p.start] }),
  touched: () => cur.path.length > 1,
  progress: () => Math.max(0, 1 - cur.p.distance[cur.path.at(-1)] / cur.p.distance[cur.p.start]),
  answer: () => cur.path,
  draw() {
    const { n, doors, goal } = cur.p;
    let walls = '';
    doors.forEach((d, i) => {
      const x = i % n * 10, y = Math.floor(i / n) * 10;
      if (!(d & 2) && i % n < n - 1) walls += `M${x + 10} ${y}v10`;
      if (!(d & 4) && y < (n - 1) * 10) walls += `M${x} ${y + 10}h10`;
    });
    board.innerHTML = `<svg class="maze" viewBox="0 0 ${n * 10} ${n * 10}" role="img" aria-label="Labirin ${n} kali ${n}"><polyline class="trail"/><path class="wall" d="${walls}"/><g id="dots"></g><g transform="translate(${this.xy(goal)})">${HOUSE}</g><g id="cat">${CAT}</g></svg>`;
    const svg = board.firstChild;
    let active = false;
    svg.onpointerdown = (e) => { if (e.button) return; active = true; svg.setPointerCapture(e.pointerId); this.toward(cellAt(e, n)); };
    svg.onpointermove = (e) => { if (active) this.toward(cellAt(e, n)); };
    svg.onpointerup = svg.onpointercancel = () => { active = false; };
    const names = ['Naik', 'Kanan', 'Turun', 'Kiri'];
    controls.replaceChildren(
      el('div', { className: 'dpad' }, ...names.map((label, d) => {
        const b = el('button', { className: 'btn', onclick: () => this.step(d) });
        b.dataset.dir = d;
        b.setAttribute('aria-label', label);
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21 19H3z" fill="currentColor" transform="rotate(${d * 90} 12 12)"/></svg>`;
        return b;
      })),
      el('div', { className: 'row' }, el('button', { className: 'btn', textContent: 'Ulang dari awal', onclick: () => this.restart() })));
    this.paint();
    if (!cur.done) say('Geser atau pakai panah');
  },
  xy: (i) => `${i % cur.p.n * 10 + 5} ${Math.floor(i / cur.p.n) * 10 + 5}`,
  paint() {
    $('.trail').setAttribute('points', cur.path.map(this.xy).join(' '));
    const [x, y] = this.xy(cur.path.at(-1)).split(' ');
    $('#cat').style.transform = `translate(${x}px,${y}px)`;
    moved();
  },
  restart() {
    cur.path = [cur.p.start];
    cur.done = false;
    if (mode.kind !== 'vs') store.saves[slot('rute')] = cur;
    $('#dots').innerHTML = '';
    this.paint();
    save();
    say('Kembali ke awal');
  },
  step(d, quiet) {
    const { n, doors, goal, start, distance } = cur.p, here = cur.path.at(-1);
    if (cur.done) return false;
    if (!(doors[here] >> d & 1)) {
      if (!quiet) { sound('bad'); say('Terhalang tembok'); }
      return false;
    }
    const next = shift(n, here, d), seen = cur.path.indexOf(next);
    if (seen >= 0) cur.path.length = seen + 1; // Kembali ke jejak lama: putaran dihapus.
    else cur.path.push(next);
    $('#dots').innerHTML = '';
    this.paint();
    const steps = cur.path.length - 1, best = distance[start];
    say(`${steps} langkah`);
    if (next === goal) {
      if (steps === best) win('Rute terpendek', `${steps} langkah. ${hintsUsed()}`);
      else win('Kucing sampai rumah', `${steps} langkah. Yang terpendek ${best} langkah`, [['Cari rute lain', () => this.restart()]]);
    } else save();
    return true;
  },
  toward(target) {
    const { n } = cur.p;
    let moved = false;
    while (!cur.done && cur.path.at(-1) !== target) {
      const here = cur.path.at(-1);
      const dr = Math.floor(target / n) - Math.floor(here / n), dc = target % n - here % n;
      const v = dr && [dr < 0 ? 0 : 2], h = dc && [dc < 0 ? 3 : 1];
      const order = (Math.abs(dr) > Math.abs(dc) ? [v, h] : [h, v]).filter(Boolean);
      if (!order.some(([d]) => this.step(d, true))) break;
      moved = true;
    }
    if (moved && !cur.done) sound('tap');
  },
  look() {
    const { distance, start } = cur.p, steps = cur.path.length - 1;
    const onTrack = steps + distance[cur.path.at(-1)] === distance[start];
    say(onTrack ? `Sejauh ini sudah di rute terpendek, ${distance[cur.path.at(-1)]} langkah lagi` : 'Ada jalan yang lebih pendek. Coba mundur dulu');
    return true;
  },
  hint() {
    const { n, doors, distance } = cur.p;
    let at = cur.path.at(-1), dots = '';
    for (let k = 0; k < 5 && distance[at] > 1; k++) {
      at = [0, 1, 2, 3].filter((d) => doors[at] >> d & 1).map((d) => shift(n, at, d)).find((j) => distance[j] < distance[at]);
      const [x, y] = this.xy(at).split(' ');
      dots += `<circle class="dot" cx="${x}" cy="${y}" r="1.6"/>`;
    }
    $('#dots').innerHTML = dots;
    say('Ikuti titik biru');
  },
  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const d = ARROWS[e.key] ?? { w: 0, d: 1, s: 2, a: 3 }[e.key.toLowerCase()];
    if (d === undefined) return false;
    if (this.step(d) && !cur.done) sound('tap');
    return true;
  },
};

/* ---------- Crossmath ---------- */
const crossmath = {
  title: 'Crossmath', about: 'Isi angka sampai semua hitungan mendatar dan menurun benar',
  levels: ['Mudah', 'Sedang', 'Sulit'],
  help: ['Isi kotak kosong sampai semua hitungan benar, mendatar dan menurun', 'Ketuk kotak kosong, lalu pilih angka di bawah papan', 'Setiap angka hanya bisa dipakai sebanyak yang tersedia', 'Mulai dari hitungan yang tinggal punya satu kotak kosong', 'Papan ketik: panah, angka, Backspace, Ctrl+Z untuk urungkan'],
  start: (p) => ({ v: p.solution.map(() => 0), sel: 0, undo: [] }),
  touched: () => cur.v.some(Boolean),
  progress: () => cur.v.filter(Boolean).length / cur.v.length,
  answer: () => cur.v,
  count: () => [cur.v.filter((v, i) => v && (v === cur.p.solution[i] || !showErrors())).length, cur.v.length],
  draw() {
    const { n, cells, pool } = cur.p;
    this.spots = cells.flatMap((c, i) => c === '?' ? [i] : []);
    // Tanda = di baris genap milik hitungan mendatar, sisanya menurun.
    this.lines = cells.flatMap((c, i) => {
      const step = Math.floor(i / n) % 2 ? n : 1;
      return c === '=' ? [[i - 3 * step, i - step, i + step]] : [];
    });
    const grid = el('div', { className: 'grid mat' });
    grid.style.setProperty('--n', n);
    grid.append(...cells.map((c, i) => {
      if (c !== '?') return el('span', { className: `cell${!c ? ' void' : /\d/.test(c) ? ' given' : ' sign'}`, textContent: c });
      const k = this.spots.indexOf(i);
      return el('button', { className: 'cell blank', onclick: () => { cur.sel = k; this.paint(); } });
    }));
    board.replaceChildren(grid);

    this.tiles = [...pool].sort((a, b) => a - b);
    controls.replaceChildren(
      el('div', { className: 'pad tiles', role: 'group', ariaLabel: 'Angka tersedia' }, ...this.tiles.map((v) => el('button', { className: 'btn', textContent: v, onclick: () => this.put(v) }))),
      el('div', { className: 'row' },
        el('button', { className: 'btn', textContent: 'Hapus', onclick: () => this.put(0) }),
        el('button', { className: 'btn', id: 'undo', textContent: 'Urungkan', onclick: () => this.undo() })));
    this.paint();
    if (!cur.done) say('Pilih kotak kosong, lalu angkanya');
  },
  valueAt(i) {
    const k = this.spots.indexOf(i);
    return k < 0 ? +cur.p.cells[i] : cur.v[k];
  },
  paint() {
    const { n, solution } = cur.p, cells = board.firstChild.children, here = this.spots[cur.sel];
    const near = new Set(this.lines.filter((l) => l.includes(here)).flatMap(([a, b, c]) => [a, (a + b) / 2, b, (b + c) / 2, c]));
    [...cells].forEach((cell, i) => cell.classList.toggle('peer', near.has(i) && i !== here));
    this.spots.forEach((i, k) => {
      const v = cur.v[k], bad = showErrors() && v !== 0 && v !== solution[k];
      cells[i].textContent = v || '';
      cells[i].classList.toggle('bad', bad);
      cells[i].classList.toggle('sel', k === cur.sel);
      cells[i].tabIndex = k === cur.sel ? 0 : -1;
      cells[i].setAttribute('aria-label', `Baris ${Math.floor(i / n) + 1} kolom ${i % n + 1}, ${v ? v + (bad ? ', salah' : '') : 'kosong'}`);
    });
    controls.querySelectorAll('.tiles .btn').forEach((b, k) => {
      const same = this.tiles.slice(0, k).filter((v) => v === this.tiles[k]).length;
      b.disabled = cur.v.filter((v) => v === this.tiles[k]).length > same;
    });
    $('#undo').disabled = !cur.undo.length || cur.done;
    moved();
  },
  left: (v) => cur.p.pool.filter((x) => x === v).length - cur.v.filter((x) => x === v).length,
  put(v) {
    const k = cur.sel;
    if (cur.done || cur.v[k] === v || (v && this.left(v) < 1)) return;
    cur.undo.push([...cur.v]);
    if (cur.undo.length > 60) cur.undo.shift();
    cur.v[k] = v;
    const wrong = v && showErrors() && v !== cur.p.solution[k];
    sound(wrong ? 'bad' : 'tap');
    say(wrong ? 'Belum pas, coba yang lain' : '');
    const mine = this.lines.filter((l) => l.includes(this.spots[k]));
    const full = mine.filter((l) => l.every((i) => this.valueAt(i)));
    // Pindah ke kotak kosong berikutnya di hitungan yang sama.
    if (v && !wrong) {
      const next = mine.flat().map((i) => this.spots.indexOf(i)).find((j) => j >= 0 && !cur.v[j]);
      if (next !== undefined) cur.sel = next;
    }
    this.after();
    if (v && !wrong && !cur.done && showErrors()) this.praise(full);
  },
  /* Sorot hitungan yang baru saja lengkap dan benar. */
  praise(lines) {
    const right = lines.filter((l) => l.every((i) => { const k = this.spots.indexOf(i); return k < 0 || cur.v[k] === cur.p.solution[k]; }));
    const cells = [...board.firstChild.children];
    cells.forEach((c) => c.classList.remove('glow'));
    if (!right.length) return;
    void board.offsetWidth;
    right.forEach(([a, b, c]) => [a, (a + b) / 2, b, (b + c) / 2, c].forEach((i) => cells[i].classList.add('glow')));
    sound('good');
    say(right.length > 1 ? 'Dua hitungan benar' : 'Hitungan benar');
  },
  after() {
    this.paint();
    save();
    if (cur.v.includes(0)) return;
    const wrong = cur.v.filter((v, k) => v !== cur.p.solution[k]).length;
    if (wrong) say(mode.kind === 'vs' ? 'Masih ada kotak yang salah' : `${wrong} kotak masih salah`);
    else win('Crossmath selesai', hintsUsed());
  },
  undo() {
    if (cur.done || !cur.undo.length) return;
    cur.v = cur.undo.pop();
    say('');
    this.paint();
    save();
  },
  look() {
    const wrong = cur.v.findIndex((v, k) => v && v !== cur.p.solution[k]);
    const empty = (l) => l.filter((i) => !this.valueAt(i));
    const line = this.lines.filter((l) => empty(l).length).sort((a, b) => empty(a).length - empty(b).length)[0];
    if (wrong >= 0) cur.sel = wrong;
    else cur.sel = this.spots.indexOf(empty(line)[0]);
    this.paint();
    say(wrong >= 0 ? 'Isi kotak ini belum pas' : empty(line).length === 1 ? 'Coba kotak ini, hitungannya tinggal kurang satu angka' : 'Coba mulai dari hitungan ini');
    return true;
  },
  hint() {
    const { solution } = cur.p;
    let k = cur.sel;
    if (cur.v[k] === solution[k]) k = cur.v.findIndex((v, j) => v !== solution[j]);
    const v = solution[k];
    cur.sel = k;
    if (!this.left(v)) cur.v[cur.v.findIndex((x, j) => x === v && solution[j] !== v)] = 0; // Angkanya terpakai di tempat yang salah.
    this.put(v);
    if (!cur.done && cur.v.includes(0)) say(`Kotak itu ${v}`);
  },
  key(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') return this.undo(), true;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const { n } = cur.p, d = ARROWS[e.key];
    if (d !== undefined) {
      const at = (k) => [Math.floor(this.spots[k] / n), this.spots[k] % n], [r, c] = at(cur.sel);
      const far = (k) => { const [y, x] = at(k), go = [r - y, x - c, y - r, c - x][d]; return go > 0 ? go + 3 * Math.abs(d % 2 ? y - r : x - c) : Infinity; };
      const next = this.spots.map((_, k) => k).sort((a, b) => far(a) - far(b))[0];
      if (far(next) < Infinity) cur.sel = next;
      this.paint();
      board.firstChild.children[this.spots[cur.sel]].focus();
    } else if (/^\d$/.test(e.key)) this.type(e.key);
    else if (['Backspace', 'Delete'].includes(e.key)) this.put(0);
    else return false;
    return true;
  },
  /* Angka dua digit: tunggu sebentar bila ketikan masih bisa berlanjut. */
  type(digit) {
    clearTimeout(this.typing);
    this.typed = (this.typed ?? '') + digit;
    const text = this.typed, game = cur;
    const place = () => { this.typed = ''; if (cur === game && this.left(+text) > 0) this.put(+text); };
    if (this.tiles.some((v) => this.left(v) > 0 && String(v) !== text && String(v).startsWith(text))) this.typing = setTimeout(place, 800);
    else place();
  },
};

const GAMES = { sudoku, crossmath, kata, rute };

/* ---------- Alur halaman ---------- */
async function load(fresh) {
  const g = page, key = slot(g), ticket = ++request;
  if (!fresh && store.saves[key] && !store.saves[key].done) {
    cur = store.saves[key];
    board.classList.remove('loading');
    return GAMES[g].draw();
  }
  cur = null;
  board.classList.add('loading');
  say('Memuat soal');
  try {
    const res = await fetch(mode.kind === 'karier' ? `/api/petualangan?level=${mode.level}` : `/api/${g}?level=${levelOf(g)}`);
    if (!res.ok) throw new Error(res.status);
    const p = await res.json();
    if (ticket !== request) return; // Pemain sudah pindah ke permainan lain.
    cur = store.saves[key] = { p, time: 0, done: false, ...GAMES[g].start(p) };
    board.classList.remove('loading');
    save();
    GAMES[g].draw();
  } catch {
    if (ticket !== request) return;
    board.replaceChildren();
    controls.replaceChildren();
    say('');
    popup('Soal gagal dimuat', 'Server tidak menjawab. Periksa apakah program Petak masih berjalan', [['Coba lagi', () => load(true)], ['Ke beranda', () => { location.hash = ''; }]]);
  }
}

function drawLevels() {
  $('#panel').hidden = mode.kind === 'bebas';
  $('#levels').hidden = mode.kind !== 'bebas';
  if (mode.kind !== 'bebas') return;
  $('#levels').classList.toggle('three', GAMES[page].levels.length === 3);
  $('#levels').replaceChildren(...GAMES[page].levels.map((name, i) => {
    const b = el('button', {
      className: 'btn', textContent: name,
      onclick: () => { if (levelOf(page) === i) return; store.level[page] = i; save(); drawLevels(); $('#levels').children[i].focus(); load(); },
    });
    b.setAttribute('aria-pressed', levelOf(page) === i);
    return b;
  }));
}

function drawHome() {
  drawSheet();
  drawBanners();
  $('#tiles').replaceChildren(...Object.entries(GAMES).map(([id, g]) => {
    const saved = store.saves[slot(id)], d = store.done[id];
    const going = saved && !saved.done && (cur = saved, g.touched());
    const state = going ? 'Lanjutkan' : d?.last === today() ? 'Sudah dimainkan hari ini' : d ? `${d.total} soal selesai` : 'Belum pernah dimainkan';
    const a = el('a', { href: `#${id}` });
    a.innerHTML = `<svg viewBox="50 10 140 140" aria-hidden="true">${art[id]()}</svg>`;
    a.append(el('div', {}, el('h3', { textContent: g.title }), el('p', { textContent: g.about })), el('span', { className: going ? 'state going' : 'state', textContent: state }));
    return a;
  }));
  cur = null;
}

/* ---------- Petualangan ---------- */
const LEVELS = 500, WORLD = 25;
const ORDER = ['sudoku', 'kata', 'rute']; // Sama dengan `game()` di src/career.rs.
const gameOf = (level) => ORDER[(level - 1) % 3];
const WORLDS = ['Kebun', 'Pantai', 'Hutan', 'Sawah', 'Sungai', 'Desa', 'Pasar', 'Gunung', 'Danau', 'Gua', 'Padang', 'Kota', 'Pelabuhan', 'Pulau', 'Samudra', 'Awan', 'Bulan', 'Planet', 'Bintang', 'Galaksi'];
/* Langit, bukit jauh, bukit dekat, jalan. */
const LANDS = [
  ['#bfe9ff', '#8fd18a', '#5fb36a', '#fff3cf'], ['#a8e4f7', '#5cc3e0', '#ffe09a', '#fffaf0'], ['#d5f0c9', '#5fa968', '#38814f', '#f4e3b8'],
  ['#ffe7ad', '#b9d25a', '#8db83f', '#fff8dc'], ['#ffd3bd', '#f39a7c', '#5bb7cf', '#fff3e6'],
];
const NIGHTS = [['#2c3a78', '#5267b5', '#7f93dc', '#ffe9a8'], ['#3b2a63', '#7352a8', '#a883d6', '#ffe0f0']];
const worldOf = (level) => Math.ceil(level / WORLD);
const starsOf = (level) => store.career.stars[level] ?? 0;
const finished = () => Object.keys(store.career.stars).length;
const totalStars = () => Object.values(store.career.stars).reduce((a, b) => a + b, 0);
const nextLevel = () => Math.min(store.career.open, LEVELS);
const isSecret = (level) => gameOf(level) === 'kata' && level > 150 && level % 2 === 0;
let shownWorld = 1, streak = 0;

function careerWin(title, text, extra) {
  const { level } = mode, hints = cur.hints ?? 0;
  let stars = hints === 0 ? 3 : hints <= 2 ? 2 : 1;
  if (page === 'rute') {
    const steps = cur.path.length - 1, best = cur.p.distance[cur.p.start];
    stars = Math.min(stars, steps === best ? 3 : steps <= best * 1.25 ? 2 : 1);
  }
  const before = finished();
  mode.stars = stars;
  store.career.stars[level] = Math.max(stars, starsOf(level));
  store.career.open = Math.max(store.career.open, Math.min(level + 1, LEVELS));
  delete store.saves[slot(page)];
  drawPanel();

  const gift = ACCESSORIES.findIndex((a) => before < a.need && finished() >= a.need);
  if (gift >= 0) {
    store.settings.wear = gift;
    text = `${ACCESSORIES[gift].need} level selesai. Maskot dapat ${ACCESSORIES[gift].name}`;
  } else if (level === LEVELS) text = 'Ini level terakhir';
  else if (level % WORLD === 0) text = `Dunia ${WORLDS[worldOf(level) - 1]} selesai. Berikutnya ${WORLDS[worldOf(level)]}`;

  const onward = ['Level berikutnya', () => { location.hash = `level-${level + 1}`; }];
  const map = ['Peta', () => { location.hash = 'petualangan'; }];
  // Titik berhenti alami: setiap lima level, pilihan utama adalah beristirahat.
  if (++streak % 5 === 0) {
    text += `. Sudah ${streak} level tanpa jeda. Kemajuan tersimpan`;
    return [`Level ${level} selesai`, text, [['Berhenti dulu', () => { location.hash = ''; }], ...(level < LEVELS ? [onward] : [map])]];
  }
  return [`Level ${level} selesai`, text, [...(level < LEVELS ? [onward] : []), ...extra, map]];
}

function drawPanel() {
  if (mode.kind !== 'karier') return;
  const { level } = mode;
  const goal = page === 'rute' ? '3 bintang: rute terpendek, tanpa membuka jawaban' : '3 bintang: tanpa membuka jawaban';
  $('#panel').replaceChildren(el('h2', { textContent: `Level ${level}` }), el('p', { textContent: `Dunia ${WORLDS[worldOf(level) - 1]}${level % WORLD === 0 ? ', level terakhir' : ''}. ${goal}` }));
  $('#panel').insertAdjacentHTML('beforeend', starRow(starsOf(level)));
}

function meter(value, label) {
  const m = el('div', { className: 'meter' }, el('i'));
  m.firstChild.style.transform = `scaleX(${value})`;
  m.setAttribute('role', 'progressbar');
  m.setAttribute('aria-valuenow', Math.round(value * 100));
  m.setAttribute('aria-label', label);
  return m;
}

function landscape(w) {
  const night = w > 16, [sky, far, near] = night ? NIGHTS[w % 2] : LANDS[(w - 1) % 5];
  const k = (w * 37) % 40, sun = 15 + (w * 23) % 70;
  const dots = night ? Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 37 + w * 11) % 100}" cy="${(i * 53 + w * 7) % 62}" r="${.25 + i % 3 * .15}" fill="#fff"/>`).join('')
    : [18, 62].map((x, i) => `<g fill="#fff" opacity=".85" transform="translate(${(x + k) % 85} ${10 + i * 13})"><circle r="4"/><circle cx="5" cy="-2" r="5"/><circle cx="11" r="4"/><path d="M0 0h11v4H0z"/></g>`).join('');
  return `<svg class="land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="${sky}" d="M0 0h100v100H0z"/><circle cx="${sun}" cy="14" r="7" fill="${night ? '#fdf3c8' : '#ffd24a'}"/>${dots}
  <path fill="${far}" d="M0 ${50 + k / 8}Q${18 + k / 3} ${28 + k / 5} 46 48T100 ${38 + k / 6}V100H0z"/><path fill="${near}" d="M0 76Q${26 + k / 2} ${56 + k / 6} 58 74T100 66V100H0z"/></svg>`;
}

const ICONS = {
  sudoku: '<path d="M3 3h18v18H3zM12 3v18M3 12h18"/>',
  kata: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  rute: '<path d="M4 20V9h9v6h7V4"/>',
};
const icon = (g) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[g]}</svg>`;

function drawMap() {
  const w = shownWorld, first = (w - 1) * WORLD + 1, now = nextLevel();
  const spot = (i) => {
    const row = Math.floor(i / 5), k = i % 5, col = row % 2 ? 4 - k : k;
    return [11 + col * 19.5, 89 - row * 19 + [1.5, -1.5, 1.5, -1.5, 1.5][col]];
  };
  const map = $('#world'), road = w > 16 ? NIGHTS[w % 2][3] : LANDS[(w - 1) % 5][3];
  const points = Array.from({ length: WORLD }, (_, i) => spot(i).join(' ')).join(' ');
  map.innerHTML = `${landscape(w)}<svg class="land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="${points}" stroke="${road}" stroke-width="10" vector-effect="non-scaling-stroke"/></g></svg>`;
  map.append(...Array.from({ length: WORLD }, (_, i) => {
    const level = first + i, g = gameOf(level), stars = starsOf(level), locked = level > store.career.open;
    const node = el(locked ? 'span' : 'a', { className: `node${locked ? ' locked' : ''}${level === now && !stars ? ' now' : ''}${level % WORLD === 0 ? ' peak' : ''}` });
    if (!locked) node.href = `#level-${level}`;
    [node.style.left, node.style.top] = spot(i).map((x) => `${x}%`);
    node.innerHTML = `<b>${level}</b>${stars ? starRow(stars) : icon(g)}`;
    node.setAttribute('role', locked ? 'img' : 'link');
    node.setAttribute('aria-label', `Level ${level}, ${GAMES[g].title}, ${locked ? 'belum terbuka' : stars ? `${stars} bintang` : 'siap dimainkan'}`);
    return node;
  }));

  const done = Array.from({ length: WORLD }, (_, i) => starsOf(first + i)).filter(Boolean).length;
  const nav = el('div', { className: 'worldnav' });
  for (const [step, label, sign] of [[-1, 'Dunia sebelumnya', '‹'], [1, 'Dunia berikutnya', '›']]) {
    const b = el('button', { className: 'btn', textContent: sign, disabled: w + step < 1 || w + step > WORLDS.length, onclick: () => { shownWorld += step; drawMap(); $('.worldnav').children[step < 0 ? 0 : 2].focus(); } });
    b.setAttribute('aria-label', label);
    nav.append(b);
  }
  nav.firstChild.after(el('div', {}, el('h2', { textContent: WORLDS[w - 1] }), el('p', { textContent: `Dunia ${w} dari ${WORLDS.length}` })));
  const gift = ACCESSORIES.find((a) => a.need > finished());
  const facts = [[totalStars(), 'Bintang'], [finished(), 'Level selesai'], [store.days.count, 'Hari bermain']];
  $('#trip-info').replaceChildren(nav, meter(done / WORLD, 'Kemajuan dunia ini'),
    el('p', { textContent: done === WORLD ? 'Dunia ini selesai' : `${done} dari ${WORLD} level selesai` }),
    el('a', { className: 'btn main big', href: `#level-${now}`, textContent: `Main level ${now}` }),
    el('dl', { className: 'facts' }, ...facts.map(([n, t]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: n })))));
  $('#gift').textContent = gift ? `${gift.need - finished()} level lagi, maskot dapat ${gift.name}` : 'Semua hiasan maskot sudah didapat';
  drawMascot();
}

function chooseStart() {
  const pick = (level) => () => {
    store.career.start = level;
    store.career.open = Math.max(store.career.open, level);
    shownWorld = worldOf(level);
    save();
    drawMap();
  };
  popup('Pilih level awal', 'Level sebelum titik ini tetap terbuka',
    [['Level 1, mudah', pick(1)], ['Level 101, sedang', pick(101)], ['Level 251, sulit', pick(251)]], mascot());
}

function drawMascot() {
  const won = ACCESSORIES.filter((a) => finished() >= a.need).length, m = $('#mascot');
  m.innerHTML = mascot();
  m.disabled = !won;
  m.setAttribute('aria-label', won ? 'Ganti hiasan maskot' : 'Maskot Petak');
  m.onclick = () => {
    store.settings.wear = store.settings.wear + 1 >= won ? -1 : store.settings.wear + 1;
    save();
    sound('tap');
    drawMascot();
  };
}

/* Halaman buku teka-teki: PETAK, KATA, dan RUTE dilingkari bolpoin. */
function drawSheet() {
  const rows = ['NUBELIPADS', 'RPETAKMUNG', 'IDESOARULE', 'PANULTEUOK', 'SILORAIGTU', 'MENDUPANAE', 'BULINKESTR'];
  const x = (c) => 48 + c * 38, y = (r) => 50 + r * 38;
  const loop = (r, c, len, turn) => `<rect x="-16" y="-16" width="${len + 32}" height="32" rx="16" transform="translate(${x(c)} ${y(r)}) rotate(${turn})"/>`;
  $('#sheet').innerHTML = `<svg viewBox="0 -58 464 398"><g transform="translate(278 -72) scale(.62)">${mascot('calm', true).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><rect x="10" y="14" width="420" height="314" rx="6" fill="${INK}" opacity=".07"/><rect x="8" y="10" width="420" height="312" rx="4" fill="#fdfcf9" stroke="${INK}" stroke-opacity=".14"/>
  <g font-size="20" font-weight="500" fill="#22242a" text-anchor="middle">${rows.map((row, r) => [...row].map((ch, c) => `<text x="${x(c)}" y="${y(r) + 7}">${ch}</text>`).join('')).join('')}</g>
  <g fill="#1f4fb5" fill-opacity=".07" stroke="#1f4fb5" stroke-width="2.5">${loop(1, 1, 152, 0)}${loop(1, 5, 114, 90)}${loop(2, 6, 114 * Math.SQRT2, 45)}</g>
  <g transform="translate(410 268) rotate(-76)"><path d="M6 12h150v5H6z" fill="${INK}" opacity=".12"/><path d="M0 0 22-8v16z" fill="#d9dbe0"/><path d="M0 0 7-2.6v5.2z" fill="#1f4fb5"/><path d="M22-8h112V8H22z" fill="#1f4fb5"/><path d="M22-8h112v5H22z" fill="#4c78d2"/><path d="M22 4h112v4H22z" fill="#183f93"/><path d="M134-9h26a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-26z" fill="#22242a"/><path d="M112-13h44v4h-44z" fill="#c4c7ce"/></g></svg>`;
}

function drawBanners() {
  const now = nextLevel(), started = finished() > 0;
  const start = $('#start');
  start.href = store.career.start ? `#level-${now}` : '#petualangan';
  start.textContent = started ? `Lanjut level ${now}` : 'Mulai Petualangan';
  const to = WORLD - (now - 1) % WORLD;
  if (started) $('#lead').textContent = `${to} level lagi untuk menyelesaikan dunia ${WORLDS[worldOf(now) - 1]}`;
  const banner = (href, picture, title, text, ...more) => {
    const a = el('a', { className: 'card banner', href });
    a.innerHTML = `<div class="pic" aria-hidden="true">${picture}</div>`;
    a.append(el('div', { className: 'txt' }, el('h2', { textContent: title }), el('p', { textContent: text }), ...more));
    return a;
  };
  $('#banners').replaceChildren(
    banner('#petualangan', landscape(worldOf(now)).replace('"none"', '"xMidYMid slice"'), 'Petualangan', started ? `Level ${now} dari ${LEVELS}, dunia ${WORLDS[worldOf(now) - 1]}` : '500 level, makin lama makin sulit', meter(finished() / LEVELS, 'Kemajuan petualangan')),
    banner('#tanding', `<div class="duel"><svg viewBox="-54 -26 108 56"><g transform="translate(-25 2) scale(6)">${CAT}</g><g transform="translate(25 2) scale(6)">${CAT.replace('#ff8a3c', '#8d95a5')}</g></svg></div>`, 'Tanding', '2 sampai 4 pemain, soal sama, adu cepat'));
}

/* ---------- Lanjut di perangkat lain ---------- */
/* Kemajuan ditulis di dalam tautan, di belakang tanda #, jadi tidak pernah terkirim ke server. */
const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const recordsOf = (g) => GAMES[g].levels.map((_, i) => `${g}:${i}`);
const LINKED = [...ORDER, 'crossmath'], OLD_RECORDS = ORDER.flatMap(recordsOf), RECORDS = [...OLD_RECORDS, ...recordsOf('crossmath')];
const checksum = (text) => [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt()) % 46656, 7).toString(36).padStart(3, '0');

function packProgress() {
  const { career, days, done, records, settings } = store;
  let stars = '';
  for (let level = 1; level <= LEVELS; level += 3) stars += DIGITS[starsOf(level) * 16 + starsOf(level + 1) * 4 + starsOf(level + 2)];
  const numbers = [career.open, career.start, days.count, settings.wear + 1, ...ORDER.map((g) => done[g]?.total ?? 0), ...OLD_RECORDS.map((k) => Math.round(records[k] ?? 0)),
    done.crossmath?.total ?? 0, ...recordsOf('crossmath').map((k) => Math.round(records[k] ?? 0))]; // Tambahan selalu di belakang, supaya tautan lama tetap terbaca.
  const text = `1.${stars.replace(/A+$/, '')}.${numbers.map((n) => n.toString(36)).join('.')}`;
  return `${text}.${checksum(text)}`;
}

/* Kosong bila tautan terpotong atau rusak. */
function unpackProgress(code) {
  const cut = code.lastIndexOf('.'), text = code.slice(0, cut);
  const [version, stars, ...rest] = text.split('.'), numbers = rest.map((n) => parseInt(n, 36));
  if (version !== '1' || code.slice(cut + 1) !== checksum(text) || ![7 + OLD_RECORDS.length, 8 + RECORDS.length].includes(numbers.length) || !numbers.every((n) => n >= 0 && n < 1e9) || !/^[\w-]{0,167}$/.test(stars)) return null;
  const got = { stars: {}, open: Math.max(1, Math.min(numbers[0], LEVELS)), start: Math.min(numbers[1], LEVELS), days: numbers[2], wear: numbers[3] - 1, done: [...numbers.slice(4, 7), numbers[7 + OLD_RECORDS.length] ?? 0], records: [...numbers.slice(7, 7 + OLD_RECORDS.length), ...numbers.slice(8 + OLD_RECORDS.length)] };
  [...stars].forEach((ch, i) => [16, 4, 1].forEach((unit, k) => {
    const n = Math.floor(DIGITS.indexOf(ch) / unit) % 4, level = i * 3 + k + 1;
    if (n && level <= LEVELS) got.stars[level] = n;
  }));
  return got;
}

/* Yang terbaik dari kedua perangkat dipakai, jadi tidak ada yang berkurang. */
function mergeProgress(got) {
  const { career, days, done, records, settings } = store;
  for (const [level, n] of Object.entries(got.stars)) career.stars[level] = Math.max(n, starsOf(level));
  career.open = Math.max(career.open, got.open);
  career.start ||= got.start;
  days.count = Math.max(days.count, got.days);
  LINKED.forEach((g, i) => { if (got.done[i]) done[g] = { last: '', ...done[g], total: Math.max(done[g]?.total ?? 0, got.done[i]) }; });
  RECORDS.forEach((k, i) => { if (got.records[i]) records[k] = Math.min(records[k] ?? Infinity, got.records[i]); });
  const won = ACCESSORIES.filter((a) => finished() >= a.need).length;
  settings.wear = Math.min(Math.max(settings.wear, got.wear), won - 1);
  save();
}

function shareProgress() {
  $('#settings').close();
  const link = `${location.origin}/#lanjut-${packProgress()}`;
  const field = el('input', { readOnly: true, value: link, onclick: (e) => e.target.select() });
  field.setAttribute('aria-label', 'Tautan kemajuan');
  const send = el('button', { className: 'btn main', textContent: navigator.share ? 'Kirim tautan' : 'Salin tautan', onclick: async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Kemajuan Petak', url: link });
      else { await navigator.clipboard.writeText(link); send.textContent = 'Tersalin'; }
    } catch (e) { if (e.name !== 'AbortError') { field.select(); send.textContent = 'Salin manual'; } }
  } });
  const local = /^(localhost|127\.|\[::1\])/.test(location.host);
  popup('Lanjut di perangkat lain', el('div', { className: 'transfer' },
    el('p', { textContent: 'Kirim tautan ini ke dirimu sendiri, lalu buka di HP atau komputer lain. Simpan juga sebagai cadangan' }), field, send,
    el('p', { className: 'note', textContent: local ? 'Tautan ini hanya bisa dibuka di komputer ini' : 'Isinya kemajuan sampai saat ini. Setelah main lagi, buat tautan baru' })), [['Tutup']]);
  $('#pop-actions .btn').classList.remove('main');
}

function resumeProgress(code) {
  history.replaceState(null, '', location.pathname); // Muat ulang halaman tidak menawarkan lagi.
  const got = unpackProgress(code);
  if (!got) return popup('Tautan tidak lengkap', 'Salin ulang seluruh tautan dari perangkat lamamu', [['Tutup']]);
  const levels = Object.keys(got.stars).length, stars = Object.values(got.stars).reduce((a, b) => a + b, 0);
  popup('Lanjutkan permainanmu di sini?', `${levels} level selesai, ${stars} bintang${finished() ? '. Digabung dengan kemajuan di perangkat ini, yang terbaik dipakai' : ''}`,
    [['Lanjutkan', () => { mergeProgress(got); location.hash = 'petualangan'; }], ['Batal']], mascot('happy'));
}

/* ---------- Tanding ---------- */
const ANIMALS = ['Kucing', 'Gajah', 'Panda', 'Kelinci', 'Komodo', 'Penyu', 'Rusa', 'Beruang', 'Merak', 'Lumba', 'Badak', 'Kancil'];
const MOODS = ['Ceria', 'Cerdik', 'Santai', 'Gembira', 'Tangkas', 'Ramah', 'Teliti', 'Berani'];
const playerName = (n) => `${ANIMALS[n % 12]} ${MOODS[Math.floor(n / 12) % 8]}`;
const STICKERS = ['Halo', 'Ayo', 'Keren', 'Lagi dong'];

const Vs = {
  room: null, state: null, info: null,

  async post(action, data = {}) {
    let res;
    try {
      res = await fetch(`/api/vs/${action}`, { method: 'POST', body: new URLSearchParams(data).toString().replaceAll('%2C', ',') });
    } catch { throw Object.assign(new Error('Sambungan ke server terputus'), { offline: true }); }
    if (!res.ok) throw Object.assign(new Error(await res.text()), { status: res.status });
    return res.json();
  },

  menu() {
    const code = el('input', { id: 'code', inputMode: 'numeric', maxLength: 6, placeholder: '6 angka', autocomplete: 'off' });
    code.oninput = () => { code.value = code.value.replace(/\D/g, ''); };
    const name = el('b', { textContent: playerName(store.name) });
    const join = el('form', { onsubmit: (e) => { e.preventDefault(); if (code.value.length === 6) location.hash = `ruang-${code.value}`; else code.focus(); } },
      el('label', { htmlFor: 'code', textContent: 'Kode ruang' }), el('div', { className: 'row' }, code, el('button', { className: 'btn', textContent: 'Masuk' })));
    const card = (title, text, label, run) => el('section', { className: 'card' }, el('h2', { textContent: title }), el('p', { textContent: text }), el('button', { className: 'btn', textContent: label, onclick: run }));
    $('#arena').replaceChildren(
      el('p', { className: 'whoami' }, 'Namamu ', name, ' ', el('button', { className: 'btn quiet', textContent: 'Ganti nama', onclick: () => { store.name = Math.floor(Math.random() * 96); name.textContent = playerName(store.name); save(); } })),
      el('div', { className: 'cards menu' },
        el('section', { className: 'card' }, el('h2', { textContent: 'Lawan teman' }), el('p', { textContent: 'Buat ruang dan bagikan kodenya. Maksimal 4 orang' }), el('button', { className: 'btn main', textContent: 'Buat ruang', onclick: () => this.enter('buat') }), join),
        card('Lawan acak', 'Dipasangkan dengan pemain lain yang sedang menunggu', 'Cari lawan', () => this.enter('cepat')),
        card('Lawan robot', 'Kecepatan robot menyesuaikan tingkat soal', 'Lawan robot', () => this.enter('buat', true))),
      el('p', { className: 'note', textContent: 'Tidak ada obrolan. Nama dan sapaan dipilih dari daftar' }));
  },

  async enter(action, robot, code) {
    if (this.busy) return;
    this.busy = true;
    try {
      const room = await this.post(action, { name: store.name, ...(code && { code }) });
      if (robot) await this.post('robot', room);
      this.room = room;
      try { sessionStorage.setItem('petak-ruang', JSON.stringify(room)); } catch { /* Tidak bisa lanjut setelah muat ulang. */ }
      if (location.hash !== `#ruang-${room.code}`) location.hash = `ruang-${room.code}`;
      else this.open(room.code);
    } catch (e) {
      popup('Gagal masuk ruang', e.message, [['Tutup', () => { location.hash = 'tanding'; }]]);
    } finally { this.busy = false; }
  },

  /* Membuka ruang dari alamat: lanjutkan bila sudah terdaftar, selain itu bergabung. */
  open(code) {
    let known = this.room;
    if (!known) try { known = JSON.parse(sessionStorage.getItem('petak-ruang')); } catch { /* Belum pernah masuk. */ }
    if (known?.code !== code) return this.enter('gabung', false, code);
    this.room = known;
    this.state = null;
    this.round = this.round ?? 0;
    this.since = Date.now();
    this.fetchInfo();
    this.loop(this.ticket = {});
  },

  async fetchInfo() {
    try { this.info ??= await (await fetch('/api/info')).json(); if (this.state?.phase === 'tunggu') this.lobby(true); } catch { /* Tautan memakai alamat halaman ini. */ }
  },

  leave() {
    if (!this.room) return;
    this.post('keluar', this.room).catch(() => { /* Server akan menghapusnya sendiri. */ });
    this.room = this.state = this.ticket = null;
    this.round = 0;
    clearInterval(this.counting);
    try { sessionStorage.removeItem('petak-ruang'); } catch { /* Tidak ada yang perlu dihapus. */ }
  },

  async loop(ticket) {
    let failures = 0;
    while (this.ticket === ticket) {
      try {
        await this.send('kabar');
        failures = 0;
      } catch (e) {
        if (this.ticket !== ticket) return;
        if (!e.offline && e.status !== 429 && !(e.status >= 500)) { // Gangguan sesaat, termasuk dari tunnel: coba lagi.
          this.ticket = null;
          this.leave();
          return popup('Ruang sudah ditutup', e.message, [['Kembali', () => { location.hash = 'tanding'; }]]);
        }
        if (++failures === 4) say('Sambungan terputus, mencoba lagi');
      }
      await new Promise((done) => setTimeout(done, 1000));
    }
  },

  async send(action, extra = {}) {
    const { room, ticket } = this, data = { ...room, have: this.round, ...extra };
    if (cur && mode.kind === 'vs') {
      data.progress = Math.round(GAMES[page].progress() * 100);
      if (this.answer) data.answer = this.answer;
    }
    const state = await this.post(action, data);
    if (this.ticket === ticket && ticket) this.show(state);
  },
  act(action, extra) {
    this.send(action, extra).catch((e) => popup('Gagal', e.message, [['Tutup']]));
  },

  show(state) {
    const old = this.state;
    this.state = state;
    if (state.phase === 'tunggu') {
      if (old?.phase !== 'tunggu') {
        cur = null;
        this.answer = null;
        $('#popup').close();
        display('tanding');
      }
      return this.lobby(JSON.stringify(old?.players) !== JSON.stringify(state.players) || old?.game !== state.game || old?.level !== state.level);
    }
    if (state.puzzle) this.begin(state);
    this.panel();
    const me = state.players.find((p) => p.me);
    const mine = me.time !== null;
    const over = state.phase === 'selesai';
    controls.hidden = over || mine || me.gaveUp;
    if (mine && !this.told) {
      this.told = true;
      this.answer = null;
      sound('win');
      say('Jawaban benar');
      if (this.rank(me) === 1) confetti();
      this.best = this.record(state, me.time);
      if (!over) popup(this.rank(me) === 1 ? 'Kamu tercepat' : `Kamu urutan ${this.rank(me)}`,
        `Waktu ${clock(Math.round(me.time / 1000))}${this.best}. Pemain lain masih bermain`, [['Tunggu hasil akhir'], ['Keluar ruang', () => { location.hash = 'tanding'; }]], mascot('happy'));
    } else if ((state.phase === 'selesai' || me.gaveUp) && !mine && cur && !cur.done) {
      cur.done = true;
      say(me.gaveUp ? 'Kamu menyerah di ronde ini' : 'Waktu ronde habis');
    }
    if (over) this.result(me);
  },

  rank(me) {
    return 1 + this.state.players.filter((p) => p.time !== null && p.time < me.time).length;
  },

  /* Hasil akhir, muncul sekali begitu semua selesai. Ajakan pemain lain diperbarui di tempat. */
  result(me) {
    const want = this.state.players.filter((p) => p.ready && !p.me).map((p) => playerName(p.name));
    const invite = want.length ? `${want.join(' dan ')} mau main lagi` : '';
    if (this.ended) {
      if (this.invite.textContent !== invite) this.invite.textContent = invite;
      return;
    }
    this.ended = true;
    this.invite = el('p', { textContent: invite });
    this.invite.setAttribute('role', 'status');
    const list = el('ol', { className: 'race' }, ...this.standing().map(([p, i]) => {
      const li = this.row(p, i);
      li.append(el('span', { className: 'num', textContent: this.score(p) }));
      return li;
    }));
    const first = me.time !== null && this.rank(me) === 1;
    popup(me.time === null ? 'Ronde selesai' : first ? 'Kamu tercepat' : `Kamu urutan ${this.rank(me)}`,
      el('div', {}, ...(this.best ? [el('p', { textContent: `Waktu ${clock(Math.round(me.time / 1000))}${this.best}` })] : []), list, this.invite),
      this.onward(me), mascot(me.time === null ? 'calm' : 'happy'));
  },

  /* Langkah setelah ronde: tuan rumah juga bisa mengganti permainan. */
  onward(me) {
    return [['Main lagi', () => this.act('siap')], ...(me.host ? [['Ganti permainan', () => this.act('lagi')]] : []), ['Keluar ruang', () => { location.hash = 'tanding'; }]];
  },

  standing() {
    return this.state.players.map((p, i) => [p, i]).sort(([a], [b]) => (a.time ?? Infinity) - (b.time ?? Infinity) || b.progress - a.progress);
  },
  score: (p) => p.time !== null ? clock(Math.round(p.time / 1000)) : p.gaveUp ? 'menyerah' : p.away ? 'terputus' : `${p.progress}%`,

  /* Bandingkan dengan diri sendiri, bukan hanya dengan lawan. */
  record(state, time) {
    const key = `${state.game}:${state.level}`, old = store.records[key];
    if (!old || time < old) { store.records[key] = time; save(); }
    return !old ? '' : time < old ? ', rekor barumu' : `. Rekormu ${clock(Math.round(old / 1000))}`;
  },

  finish() {
    this.answer = GAMES[page].answer().join(',');
    say('Memeriksa jawaban');
    this.act('kabar');
  },

  begin(state) {
    this.round = state.round;
    this.told = this.ended = false;
    this.best = '';
    controls.hidden = false;
    this.answer = null;
    page = state.game;
    mode = { kind: 'vs' };
    $('#popup').close();
    display('game');
    const start = () => {
      cur = { p: state.puzzle, time: 0, done: false, ...GAMES[page].start(state.puzzle) };
      GAMES[page].draw();
      sound('good');
    };
    clearInterval(this.counting);
    if (state.waitMs < 200) return start();
    cur = null;
    controls.replaceChildren();
    say('Bersiap');
    const end = Date.now() + state.waitMs, big = el('div', { className: 'count' });
    board.replaceChildren(big);
    const count = () => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) { clearInterval(this.counting); return start(); }
      if (big.textContent !== String(left)) { big.textContent = left; sound('tap'); }
    };
    count();
    this.counting = setInterval(count, 100);
  },

  row(p, i) {
    const li = el('li', {}, el('span', { className: 'who', textContent: p.bot ? 'Robot' : p.me ? 'Kamu' : playerName(p.name) }));
    if (p.me) li.className = 'me';
    else li.style.setProperty('--c', 'var(--muted)');
    const key = `${p.name}-${i}`, seen = (this.stickers ??= {});
    if (p.sticker[1] && seen[key]?.n !== p.sticker[1]) seen[key] = { n: p.sticker[1], until: Date.now() + 4000 };
    if (seen[key]?.until > Date.now()) li.append(el('span', { className: 'bubble', textContent: STICKERS[p.sticker[0]] }));
    return li;
  },

  panel() {
    const { players, phase } = this.state, me = players.find((p) => p.me);
    const order = phase === 'selesai' ? this.standing() : players.map((p, i) => [p, i]);
    const list = el('ol', { className: 'race' }, ...order.map(([p, i]) => {
      const li = this.row(p, i);
      li.append(el('span', { className: 'num', textContent: this.score(p) }), meter(p.progress / 100, `Kemajuan ${p.bot ? 'robot' : playerName(p.name)}`));
      return li;
    }));
    const foot = el('div', { className: 'row' });
    if (phase === 'selesai') {
      if (me.ready) foot.append(el('p', { textContent: `Menunggu ${players.filter((p) => !p.bot && !p.ready).map((p) => playerName(p.name)).join(' dan ')} setuju main lagi` }));
      foot.append(...this.onward(me).slice(me.ready ? 1 : 0).map(([label, run]) => el('button', { className: label === 'Main lagi' ? 'btn main' : 'btn', textContent: label, onclick: run })));
    }
    else if (me.time === null && !me.gaveUp && cur) foot.append(el('button', { className: 'btn', textContent: 'Menyerah', onclick: () => popup('Menyerah di ronde ini?', 'Kamu tetap di ruang dan bisa ikut ronde berikutnya', [['Lanjut main'], ['Menyerah', () => this.act('cukup')]]) }));
    if (phase !== 'selesai' && (me.time !== null || me.gaveUp)) foot.append(el('p', { textContent: 'Menunggu pemain lain' }));
    // Selama bermain sapaan disembunyikan supaya perhatian tetap ke soal.
    this.swap($('#panel'), list, foot, ...(phase === 'selesai' || me.time !== null || me.gaveUp ? [this.greetings()] : []));
  },

  /* Hanya ganti isi bila berubah, supaya fokus dan ketukan tidak hilang tiap detik. */
  swap(box, ...nodes) {
    const next = el('div', {}, ...nodes);
    if (box.dataset.look === next.innerHTML && box.childElementCount) return;
    const index = [...box.querySelectorAll('button')].indexOf(document.activeElement);
    box.dataset.look = next.innerHTML;
    box.replaceChildren(...nodes);
    if (index >= 0) box.querySelectorAll('button')[index]?.focus();
  },

  greetings() {
    return el('div', { className: 'says', role: 'group', ariaLabel: 'Kirim sapaan' }, ...STICKERS.map((text, id) => el('button', { className: 'btn', textContent: text, onclick: () => this.act('sapa', { id }) })));
  },

  lobby() {
    const s = this.state, me = s.players.find((p) => p.me), local = /^(localhost|127\.|\[::1\])/.test(location.host);
    const base = local ? this.info?.lan : location.origin, link = `${base}/#ruang-${s.code}`;
    const nodes = [];
    if (s.public) {
      const slow = Date.now() - this.since > 20000;
      nodes.push(el('section', { className: 'card center' }, el('h2', { textContent: 'Mencari lawan' }),
        el('p', { textContent: slow ? 'Belum ada pemain lain' : 'Permainan mulai begitu ada pemain lain' }),
        ...(slow ? [el('button', { className: 'btn main', textContent: 'Lawan robot', onclick: () => { this.leave(); this.enter('buat', true); } })] : [])));
      return this.swap($('#arena'), ...nodes);
    }
    const share = el('section', { className: 'card center' }, el('h2', { textContent: 'Kode ruang' }), el('p', { className: 'code', textContent: `${s.code.slice(0, 3)} ${s.code.slice(3)}` }));
    if (base) {
      const field = el('input', { readOnly: true, id: 'link', onclick: (e) => e.target.select() });
      field.setAttribute('value', link);
      field.setAttribute('aria-label', 'Tautan ruang');
      share.append(field, el('button', { className: 'btn', textContent: 'Salin tautan', onclick: async (e) => {
        try { await navigator.clipboard.writeText(link); e.target.textContent = 'Tersalin'; } catch { $('#link').select(); e.target.textContent = 'Salin manual'; }
      } }));
    } else share.append(el('p', { textContent: 'Ruang ini hanya bisa dibuka di komputer ini. Agar teman bisa masuk, jalankan game dengan --lan. Untuk lewat internet, lihat README.' }));

    const pick = (label, id, options, value, change) => {
      const box = el('select', { id, disabled: !me.host, onchange: () => change(box.value) }, ...options.map(([v, t]) => {
        const o = el('option', { value: v, textContent: t });
        if (String(value) === String(v)) o.setAttribute('selected', '');
        return o;
      }));
      return el('label', { className: 'opt' }, el('span', { textContent: label }), box);
    };
    const robot = s.players.some((p) => p.bot);
    const setup = el('section', { className: 'card' }, el('h2', { textContent: 'Permainan' }),
      pick('Jenis', 'vs-game', Object.keys(GAMES).map((g) => [g, GAMES[g].title]), s.game, (game) => this.act('atur', { game, level: 0 })),
      pick('Tingkat', 'vs-level', GAMES[s.game].levels.map((t, i) => [i, t]), s.level, (level) => this.act('atur', { game: s.game, level })));
    const people = el('section', { className: 'card' }, el('h2', { textContent: `Pemain (${s.players.length} dari 4)` }), el('ol', { className: 'race' }, ...s.players.map((p, i) => {
      const li = this.row(p, i);
      li.append(el('span', { className: 'num', textContent: p.host ? 'tuan rumah' : p.away ? 'terputus' : 'siap' }));
      return li;
    })), this.greetings());
    if (me.host) {
      const alone = s.players.length < 2;
      people.append(el('div', { className: 'row' },
        el('button', { className: 'btn main', textContent: alone ? 'Menunggu pemain lain' : 'Mulai', disabled: alone, onclick: () => this.act('mulai') }),
        el('button', { className: 'btn', textContent: robot ? 'Keluarkan robot' : 'Tambah robot', onclick: () => this.act('robot') })));
    } else people.append(el('p', { textContent: 'Menunggu tuan rumah memulai' }));
    nodes.push(el('div', { className: 'cards' }, share, setup, people));
    this.swap($('#arena'), ...nodes);
  },
};

/* ---------- Perpindahan halaman ---------- */
function display(name) {
  document.body.dataset.page = name === 'game' ? page : name;
  for (const id of ['home', 'game', 'peta', 'tanding']) $(`#${id}`).hidden = id !== name;
  document.title = { home: 'Petak', peta: 'Petualangan | Petak', tanding: 'Tanding | Petak' }[name] ?? `${GAMES[page].title} | Petak`;
  if (name === 'game') {
    const { kind } = mode, back = $('#back');
    $('#title').textContent = GAMES[page].title;
    back.textContent = { karier: 'Peta', vs: 'Keluar' }[kind] ?? 'Beranda';
    back.href = { karier: '#petualangan', vs: '#tanding' }[kind] ?? '#';
    $('[data-act=hint]').hidden = kind === 'vs';
    $('[data-act=new]').hidden = kind !== 'bebas';
    $('[data-act=ulang]').hidden = kind !== 'karier';
    board.replaceChildren();
    controls.replaceChildren();
    controls.hidden = false;
    $('#panel').replaceChildren();
    drawLevels();
    mood('calm');
    drawPanel();
    tick();
  }
  scrollTo(0, 0);
}

function go(first) {
  const id = location.hash.slice(1), level = +id.match(/^level-(\d+)$/)?.[1], code = id.match(/^ruang-(\d{6})$/)?.[1];
  request++;
  cur = null;
  board.classList.remove('loading');
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  if (Vs.room && Vs.room.code !== code) Vs.leave();
  mode = { kind: 'bebas' };
  page = 'home';

  if (Object.hasOwn(GAMES, id)) {
    page = id;
    display('game');
    load();
  } else if (level >= 1 && level <= store.career.open) {
    page = gameOf(level);
    mode = { kind: 'karier', level, secret: isSecret(level) };
    display('game');
    load();
  } else if (id === 'petualangan' || level) {
    shownWorld = worldOf(nextLevel());
    display('peta');
    drawMap();
    if (!store.career.start) chooseStart();
  } else if (id === 'tanding' || code) {
    display('tanding');
    if (code) {
      $('#arena').replaceChildren(el('p', { textContent: 'Membuka ruang' }));
      delete $('#arena').dataset.look;
      Vs.open(code);
    } else Vs.menu();
  } else {
    display('home');
    drawHome();
  }
  if (first !== true) $('main:not([hidden]) h1').focus();
  if (id.startsWith('lanjut-')) resumeProgress(id.slice(7));
}

const ACTIONS = {
  mulaiDari: chooseStart,
  pindah: shareProgress,
  settings: () => $('#settings').showModal(),
  help: () => popup('Cara main', el('ul', {}, ...GAMES[page].help.map((t) => el('li', { textContent: t }))), [['Tutup']]),
  hint: () => { if (cur && !cur.done) {
    if (!clue) return setClue(GAMES[page].look());
    cur.hints = (cur.hints ?? 0) + 1;
    GAMES[page].hint();
    setClue(false);
  } },
  ulang: () => { if (cur) popup('Ulang level ini?', 'Isian dihapus, bintang tetap', [['Lanjut main'], ['Ulang', () => load(true)]]); },
  new: () => {
    if (!cur || cur.done || !GAMES[page].touched()) return load(true);
    popup('Ganti dengan soal baru?', 'Isian yang sekarang dihapus', [['Lanjut main'], ['Soal baru', () => load(true)]]);
  },
};
document.addEventListener('click', (e) => ACTIONS[e.target.closest?.('[data-act]')?.dataset.act]?.());
document.addEventListener('keydown', (e) => {
  if (!cur || cur.done || $('dialog[open]')) return;
  if (GAMES[page].key(e)) e.preventDefault();
});

/* ---------- Pengaturan ---------- */
const dark = matchMedia('(prefers-color-scheme: dark)');
function applySettings() {
  const s = store.settings, root = document.documentElement;
  root.toggleAttribute('data-big', s.big);
  root.dataset.theme = s.theme === 'auto' ? (dark.matches ? 'dark' : 'light') : s.theme;
  $('#timer').hidden = !s.timer;
}
for (const k of ['big', 'sound', 'timer', 'errors', 'theme']) {
  const input = $(`#opt-${k}`), prop = k === 'theme' ? 'value' : 'checked';
  input[prop] = store.settings[k];
  input.onchange = () => {
    store.settings[k] = input[prop];
    save();
    applySettings();
    if (k === 'errors' && cur && ['sudoku', 'crossmath'].includes(page)) GAMES[page].paint();
  };
}
dark.addEventListener('change', applySettings);

/* ---------- Waktu dan jeda istirahat ---------- */
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const tick = () => { $('#timer').textContent = clock(cur?.time ?? 0); };
let session = 0;
setInterval(() => {
  if (!cur || cur.done || document.hidden || $('dialog[open]')) return;
  cur.time++;
  nudge();
  tick();
  if (++session % 1200 === 0) say('Sudah 20 menit bermain');
  if (session % 10 === 0) save();
}, 1000);
addEventListener('pagehide', save);

new ResizeObserver(() => {
  const n = cur?.p.n || 9;
  board.style.setProperty('--cell', `${board.clientWidth / n}px`);
}).observe(board);
new MutationObserver(() => {
  if (cur) board.style.setProperty('--cell', `${board.clientWidth / cur.p.n}px`);
}).observe(board, { childList: true });

applySettings();
addEventListener('hashchange', go);
go(true);
}
