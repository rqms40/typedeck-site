import { Letters, shape } from '/letters.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

// weight and track suit each font as a heading. trait is what it brings to a pair.
const FONTS = {
  'Instrument Serif': { track: -.015, trait: 'is tall and narrow, with sharp contrast' },
  'Fraunces': { weight: 600, track: -.025, trait: 'is soft and warm, with heavy curves' },
  'Playfair Display': { weight: 600, track: -.015, trait: 'has fine hairlines and strong stems' },
  'Newsreader': { weight: 500, track: -.02, trait: 'is steady and bookish' },
  'Cormorant Garamond': { weight: 500, track: -.02, trait: 'is light, sharp and old in style' },
  'Lora': { weight: 600, track: -.02, trait: 'has brushed curves and sturdy serifs' },
  'Syne': { weight: 700, track: -.03, trait: 'is wide and a little strange' },
  'Bricolage Grotesque': { weight: 700, track: -.03, trait: 'is chunky, with odd little notches' },
  'Oswald': { weight: 500, trait: 'is tall, tight and loud' },
  'Space Grotesk': { weight: 600, track: -.03, trait: 'is geometric, with a few quirks' },
  'Inter': { weight: 600, track: -.035, trait: 'is plain, with tall lowercase letters' },
  'DM Sans': { weight: 600, track: -.03, trait: 'is round and quiet' },
  'Plus Jakarta Sans': { weight: 600, track: -.03, trait: 'is open and friendly' },
  'Montserrat': { weight: 600, track: -.03, trait: 'is wide and even' },
  'JetBrains Mono': { weight: 600, track: -.05, trait: 'gives every letter the same width' },
  'Jost': { weight: 500, track: -.02, trait: 'is built from circles and straight lines' },
  'Belleza': { trait: 'swells gently, like a drawn line' },
  'Cinzel': { weight: 500, trait: 'has the capitals of a stone inscription' },
  'Ms Madi': { script: 1 }, 'Square Peg': { script: 1 }, 'Sacramento': { script: 1 }, 'Allura': { script: 1 },
  'Great Vibes': { script: 1 }, 'Kaushan Script': { script: 1 }, 'Mr Dafoe': { script: 1 }, 'Pacifico': { script: 1 },
  'Dancing Script': { script: 1, weight: 600 }, 'Caveat': { script: 1, weight: 600 },
  'Lato': { track: -.02, trait: 'is calm and neutral' },
  'Josefin Sans': { weight: 500, trait: 'is slim and vintage' },
  'Instrument Sans': { weight: 600, track: -.03, trait: 'is crisp and compact' },
  'Glacial Indifference': { track: -.02, trait: 'is round and cool' },
  'Kanit': { track: -.02, trait: 'is squared off and sporty' },
};
const HEADLINE = ['Instrument Serif', 'Fraunces', 'Playfair Display', 'Newsreader', 'Cormorant Garamond', 'Lora', 'Syne', 'Bricolage Grotesque', 'Oswald', 'Space Grotesk', 'Cinzel', 'Kanit'];
const TEXT = ['Inter', 'DM Sans', 'Plus Jakarta Sans', 'Space Grotesk', 'Montserrat', 'Instrument Sans', 'Jost', 'Lora', 'JetBrains Mono'];
const COLOURS = {
  Cobalt: ['#183DE0', '#FFFFFF', '#DCE4FF', '#0D1A55'], Midnight: ['#0D1429', '#FFFFFF', '#DFE3EC', '#0D1429'],
  Plum: ['#42184F', '#FBEFFF', '#EBD7F2', '#34103F'], Forest: ['#143C2F', '#F0F7EC', '#D6E6D3', '#0F2E24'],
  Clay: ['#A63F28', '#FFF4EE', '#F8DACB', '#5A1D10'], Marigold: ['#F2B632', '#2A1C00', '#FFF0C9', '#3A2800'],
  Rose: ['#F1C4CB', '#4A1220', '#FBEBED', '#4A1220'], Black: ['#000000', '#FFFFFF', '#EDEDED', '#000000'],
};
// The two glossy letters, on each palette's deep colour.
const GLOSS = {
  Cobalt: ['#FF4A1F', '#FFFFFF'], Midnight: ['#FFB800', '#4F7BFF'], Plum: ['#FFB800', '#FF6F9F'], Forest: ['#FF6A3D', '#FBE9C8'],
  Clay: ['#FFBE0B', '#FFE9DC'], Marigold: ['#FF3560', '#183DE0'], Rose: ['#D81E5B', '#FFFFFF'], Black: ['#FF4A1F', '#1FD472'],
};
const PAIRS = [
  ['Instrument Serif', 'Inter', 'Cobalt'], ['Fraunces', 'Space Grotesk', 'Clay'], ['Playfair Display', 'DM Sans', 'Forest'],
  ['Oswald', 'Lora', 'Marigold'], ['Bricolage Grotesque', 'DM Sans', 'Plum'], ['Newsreader', 'Plus Jakarta Sans', 'Midnight'],
  ['Cormorant Garamond', 'Montserrat', 'Rose'], ['Syne', 'Inter', 'Black'],
];

const state = { headline: 'Instrument Serif', text: 'Inter', colour: 'Cobalt' };
const press = (group, on) => { for (const b of group.children) b.setAttribute('aria-pressed', b === on || b.dataset.id === on); };
const make = (html, id, act) => {
  const b = document.createElement('button');
  b.type = 'button'; b.innerHTML = html; b.dataset.id = id; b.addEventListener('click', act);
  return b;
};

/* The pair in 3D */
const slug = (name) => ({ 'Plus Jakarta Sans': 'plus-jakarta' })[name] || name.toLowerCase().replaceAll(' ', '-');
const able = 'DecompressionStream' in window && !!document.createElement('canvas').getContext('webgl');
const duo = able && new Letters($('#duo')), solo = able && new Letters($('#solo'));
if (!able) { $('.plain').hidden = false; $('#duo').hidden = true; $('.solo').hidden = true; }
function hold() {
  if (!able) return;
  const { headline, text, colour } = state, [a, g] = GLOSS[colour];
  duo.show([
    { name: 'a-' + slug(headline), colour: a, at: [-.86, .55, 0], size: 1.52, tilt: [.12, .42, .13] },
    { name: 'g-' + slug(text), colour: g, at: [1.28, -.86, -.7], size: 1.4, tilt: [.1, -.42, -.12] },
  ]).catch(() => {});
  $('#duo').setAttribute('aria-label', `A glossy letter a in ${headline} and a letter g in ${text}. Drag to spin them.`);
  $('#solo-name').textContent = headline;
  if (near) solo.show([{ name: 'a-' + slug(headline), colour: '#1F47FF', at: [0, 0, 0], size: 1.98, tilt: [.14, .5, .1] }]).catch(() => {});
}
let near = false;

/* The pair */
const h1 = $('h1'), box = $('.fit');
function fit() {
  const width = box.clientWidth, height = box.clientHeight;
  let low = 36, high = 340;
  while (high - low > 1) {
    const size = (low + high) / 2;
    h1.style.fontSize = size + 'px';
    if (h1.scrollWidth <= width + 1 && h1.offsetHeight * 1.06 <= height) low = size; else high = size;
  }
  h1.style.fontSize = low * .97 + 'px';
}
function seam() { $('.pair').style.setProperty('--seam', $('.pale').offsetHeight + 'px'); }

function paint() {
  const { headline, text, colour } = state, f = FONTS[headline], c = COLOURS[colour];
  const set = (k, v) => root.style.setProperty(k, v);
  set('--display', `"${headline}"`); set('--display-weight', f.weight || 400); set('--display-track', (f.track || 0) + 'em');
  set('--text', `"${text}"`);
  document.body.style.wordSpacing = text === 'Plus Jakarta Sans' ? '.07em' : '';
  ['--deep', '--on-deep', '--pale', '--on-pale'].forEach((k, i) => set(k, c[i]));
  const pick = $('#headline-font');
  if (![...pick.options].some((o) => o.value === headline)) pick.add(new Option(headline, headline));
  pick.value = headline; $('#text-font').value = text;
  $('#why').textContent = headline === text
    ? `${text} sets both, so size and weight have to do all the work.`
    : f.script ? `${headline} is a script, so it needs room and few words. ${text} ${FONTS[text].trait}, and carries the rest.`
    : `${headline} ${f.trait}. ${text} ${FONTS[text].trait}, so each has a clear job.`;
  press($('.swatches'), colour); press($('.wall'), headline);
  seam(); fit(); hold(); tint();
}

/* The browser's own bars take the colour of the section behind them. */
let under = $('.deep');
function tint() {
  const c = getComputedStyle(under).backgroundColor;
  document.body.style.backgroundColor = c; $('meta[name=theme-color]').content = c;
}
const bars = new IntersectionObserver((seen) => {
  for (const e of seen) if (e.isIntersecting) under = e.target;
  tint();
}, { rootMargin: '0px 0px -99% 0px' });
document.querySelectorAll('.deep, .pale, main > section, .end').forEach((s) => bars.observe(s));

const ready = (...names) => Promise.race([
  Promise.all(names.map((n) => document.fonts.load(`${FONTS[n].weight || 400} 40px "${n}"`))),
  new Promise((done) => setTimeout(done, 1500)),
]);
let turn = 0;
async function change(next, from) {
  Object.assign(state, next);
  const mine = ++turn;
  await ready(state.headline, state.text);
  if (mine !== turn) return;
  if (!from || !document.startViewTransition || still.matches) return paint();
  const r = from.getBoundingClientRect();
  root.style.setProperty('--x', r.x + r.width / 2 + 'px'); root.style.setProperty('--y', r.y + r.height / 2 + 'px');
  document.startViewTransition(paint).finished.catch(() => {});
}

HEADLINE.forEach((n) => $('#headline-font').add(new Option(n, n)));
TEXT.forEach((n) => $('#text-font').add(new Option(n, n)));
$('#headline-font').addEventListener('change', (e) => change({ headline: e.target.value }));
$('#text-font').addEventListener('change', (e) => change({ text: e.target.value }));
for (const [name, c] of Object.entries(COLOURS)) {
  const b = make(`<span class="vh">${name}</span>`, name, () => change({ colour: name }, b));
  b.style.setProperty('--a', c[0]); b.style.setProperty('--b', c[2]);
  $('.swatches').append(b);
}
let at = 0;
$('.shuffle').addEventListener('click', (e) => {
  at = (at + 1) % PAIRS.length;
  const [headline, text, colour] = PAIRS[at], b = e.currentTarget;
  change({ headline, text, colour }, b);
  const [h, t] = PAIRS[(at + 1) % PAIRS.length]; ready(h, t);
  if (able) for (const n of ['a-' + slug(h), 'g-' + slug(t)]) shape(n).catch(() => {});
});

/* Typefaces. Their files load only when the wall is close. */
for (const name of Object.keys(FONTS)) {
  const b = make(name, name, () => change({ headline: name }));
  if (FONTS[name].script) b.style.fontSize = '1.15em';
  $('.wall').append(b);
}
new IntersectionObserver(([e], me) => {
  if (!e.isIntersecting) return;
  me.disconnect(); near = true; hold();
  for (const b of $('.wall').children) { b.style.fontFamily = `"${b.dataset.id}"`; b.style.fontWeight = FONTS[b.dataset.id].script ? 400 : 500; }
}, { rootMargin: '700px' }).observe($('.wall'));
/* Stage */
const SCENES = {
  Meadow: '1C0B22 2A0F33 1A0A20 4B1652 5C2068 3A1346 6B4A1F 7E2A86 4A3A1C', Dusk: '0E1238 171747 0B0F2E 2C1F5C 4A2563 241A50 A34A3C C76A3A 7A2F4A',
  Ocean: '031A2B 052B40 02141F 06455A 0A5A6B 053A52 042536 0A6A73 031C2C', Ember: '0C0807 140C09 0A0706 2A130A 4A1F0C 1E0E08 8A3A10 B8560F 5A240C',
  Aurora: '04121A 0A2A2E 07101E 0C4A42 13635A 1C2452 081A26 2C2A6B 0A1220', Royal: '0A1140 1635C4 0B1450 0C1A66 183DE0 0D1A5C 070C2C 12268F 080E34',
  Dawn: 'FCE3D2 FBD3C6 F6D9E2 FFEEDC FCE0D0 F3D2E0 FFF6EA FFE9D4 FBE4E6', Mist: 'E9EDF3 DDE4EE EEF1F6 F5F7FA E6ECF4 D9E2EE FFFFFF F0F3F8 E4EAF2',
};
const READY = [
  { main: 'Jost', script: 'Kaushan Script', weight: 300, size: 1.05 },
  { main: 'Belleza', script: 'Ms Madi', track: .16, caps: 1, size: 1.75 },
  { main: 'Montserrat', script: 'Sacramento', weight: 300, size: 1.5 },
  { main: 'Oswald', script: 'Mr Dafoe', weight: 500, caps: 1, size: 1.3 },
  { main: 'Cinzel', script: 'Allura', track: .04, size: 1.5 },
  { main: 'Inter', script: 'Instrument Serif', weight: 500, size: 1.2 },
  { main: 'Cormorant Garamond', script: 'Great Vibes', weight: 500, size: 1.15 },
  { main: 'Plus Jakarta Sans', script: 'Caveat', weight: 600, size: 1.35, accent: 600 },
];
const slide = $('#slide'), board = $('#board'), words = $('#words'), verse = $('#verse');
let accents = new Set([6]), scene;

function fitWords() {
  let low = 14, high = board.clientWidth * .13;
  while (high - low > .5) {
    const size = (low + high) / 2;
    words.style.fontSize = size + 'px';
    const area = words.getBoundingClientRect(), rows = new Set([...words.children].map((w) => w.offsetTop));
    const wide = Math.max(0, ...[...words.children].map((w) => w.offsetWidth));
    if (rows.size * size * 1.3 <= area.height && wide <= area.width) low = size; else high = size;
  }
  words.style.fontSize = low * .94 + 'px';
}
function write() {
  words.replaceChildren(...$('#own').value.trim().split(/\s+/).filter(Boolean).map((w, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = w; b.setAttribute('aria-pressed', accents.has(i));
    b.addEventListener('click', () => {
      accents.has(i) ? accents.delete(i) : accents.add(i);
      b.setAttribute('aria-pressed', accents.has(i)); fitWords();
    });
    return b;
  }));
  fitWords();
}
$('#own').addEventListener('input', () => {
  const n = $('#own').value.trim().split(/\s+/).length;
  accents = new Set([n - 1]); write();
});
async function setReady(p) {
  const s = (k, v) => slide.style.setProperty(k, v);
  await Promise.race([Promise.all([document.fonts.load(`${p.weight || 400} 40px "${p.main}"`), document.fonts.load(`${p.accent || 400} 40px "${p.script}"`)]), new Promise((r) => setTimeout(r, 1500))]);
  s('--main', `"${p.main}"`); s('--main-weight', p.weight || 400); s('--main-track', (p.track || 0) + 'em'); s('--main-case', p.caps ? 'uppercase' : 'none');
  s('--script', `"${p.script}"`); s('--script-weight', p.accent || 400); s('--script-size', p.size + 'em'); s('--script-n', p.size);
  press($('.ready'), p.main + p.script); fitWords();
}
READY.forEach((p) => {
  const b = make(`<span style="font-family:'${p.main}';font-weight:${p.weight || 400}">${p.main}</span> <span style="font-family:'${p.script}';font-weight:${p.accent || 400};font-size:1.2em;line-height:1;margin-left:.12em">${p.script}</span>`, p.main + p.script, () => setReady(p));
  $('.ready').append(b);
});
for (const [name, hex] of Object.entries(SCENES)) {
  const h = hex.split(' ').map((x) => '#' + x);
  const b = make(`<i></i><span class="vh">${name}</span>`, name, () => setScene(name));
  b.style.setProperty('--a', h[1]); b.style.setProperty('--b', h[4]); b.style.setProperty('--c', h[7]);
  $('.scenes').append(b);
}
function setScene(name) {
  scene = SCENES[name].split(' ').map((x) => [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)));
  const pale = name === 'Dawn' || name === 'Mist';
  slide.style.backgroundColor = '#' + SCENES[name].split(' ')[1]; if (under === slide) tint();
  slide.style.setProperty('--on-slide', pale ? '#0D1429' : '#fff'); slide.style.setProperty('--shade', pale ? 0 : .35);
  press($('.scenes'), name); draw(performance.now());
}
// A soft three by three mesh of colours that drifts slowly.
const canvas = slide.querySelector('canvas'), ctx = canvas.getContext('2d'), pixels = ctx.createImageData(canvas.width, canvas.height);
function draw(now) {
  const { width: W, height: H } = canvas, t = now / 5200, ease = (v) => v * v * (3 - 2 * v);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x / (W - 1), py = y / (H - 1);
    const u = Math.min(1.9999, Math.max(0, 2 * (px + .09 * Math.sin(t + py * 3.1)))), v = Math.min(1.9999, Math.max(0, 2 * (py + .09 * Math.cos(t * .8 + px * 2.7))));
    const i = u | 0, j = v | 0, a = ease(u - i), b = ease(v - j), k = j * 3 + i, o = (y * W + x) * 4;
    for (let c = 0; c < 3; c++) {
      const top = scene[k][c] * (1 - a) + scene[k + 1][c] * a, low = scene[k + 3][c] * (1 - a) + scene[k + 4][c] * a;
      pixels.data[o + c] = top * (1 - b) + low * b + (Math.random() - .5) * 1.5;
    }
    pixels.data[o + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}
let seen = false, last = 0;
function tick(now) {
  if (!seen || still.matches) return;
  if (now - last > 40) { draw(now); last = now; }
  requestAnimationFrame(tick);
}
new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; requestAnimationFrame(tick); } else if (!e.isIntersecting) seen = false; }).observe(slide);

let spot = { x: 50, y: 88 }, grip;
function place(x, y) {
  const w = verse.offsetWidth / board.clientWidth * 50, h = verse.offsetHeight / board.clientHeight * 50;
  spot = { x: Math.min(100 - w, Math.max(w, x)), y: Math.min(100 - h, Math.max(h, y)) };
  if (Math.abs(spot.x - 50) < 1.5) spot.x = 50;
  verse.style.setProperty('--vx', spot.x + '%'); verse.style.setProperty('--vy', spot.y + '%');
}
verse.addEventListener('pointerdown', (e) => { verse.setPointerCapture(e.pointerId); grip = { x: e.clientX, y: e.clientY, from: { ...spot } }; });
verse.addEventListener('pointermove', (e) => { if (grip) place(grip.from.x + (e.clientX - grip.x) / board.clientWidth * 100, grip.from.y + (e.clientY - grip.y) / board.clientHeight * 100); });
for (const end of ['pointerup', 'pointercancel']) verse.addEventListener(end, () => { grip = null; });
verse.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
  if (step) { e.preventDefault(); place(spot.x + step[0], spot.y + step[1]); }
});

/* Train: questions from the app. The first slide of each is the good one. */
const s = (text, font, size, more = '') => `<span style="font-family:'${font}';font-size:${size}cqw;${more}">${text}</span>`;
const i = (text, font, size, more = '') => `<i style="font-style:normal;font-weight:400;font-family:'${font}';font-size:${size}em;line-height:.8;letter-spacing:0;text-transform:none;${more}">${text}</i>`;
const QUIZ = [
  { ask: 'Which slide has one clear star?', on: 'radial-gradient(circle at 50% 45%,#183DE0,#0A1140 90%)',
    good: s('Amazing ' + i('grace', 'Allura', 1.65), 'Montserrat', 9.5, 'font-weight:300'), bad: s('Amazing ' + i('grace', 'Great Vibes', 1.35), 'Pacifico', 9.5),
    why: 'Two showy fonts compete. Let one be special and keep the other plain.', names: ['Amazing in Montserrat, grace in Allura', 'Amazing in Pacifico, grace in Great Vibes'] },
  { ask: 'Which survives a dim projector?', on: 'linear-gradient(#171747,#4A2563 60%,#A34A3C)', swap: 1,
    good: s('Shine Your light', 'Montserrat', 9, 'font-weight:600'), bad: s('Shine Your light', 'Montserrat', 9, 'font-weight:100'),
    why: 'Very thin strokes vanish from a distance. Medium or heavier holds up on a big, dim screen.', names: ['Heavy letters', 'Very thin letters'] },
  { ask: 'Which script is set correctly?', on: 'radial-gradient(circle at 50% 70%,#0A6A73,#031A2B 95%)',
    good: s('Your ' + i('grace', 'Sacramento', 1.75), 'Lato', 10), bad: s('Your ' + i('grace', 'Sacramento', 1.55, 'letter-spacing:.28em'), 'Lato', 10),
    why: 'Script letters join up. Adding space between them breaks the joins.', names: ['Joined script', 'Script with space between the letters'] },
];
let asked = 0;
function askNext() {
  const q = QUIZ[asked % QUIZ.length], group = $('.answers');
  $('#ask').textContent = q.ask; $('#verdict').textContent = ''; $('#next').hidden = true;
  const answer = (good) => {
    const b = make(good ? q.good : q.bad, good ? 'good' : 'bad', () => {
      for (const a of group.children) a.className = a.dataset.id === 'good' ? 'right' : 'faded';
      $('#verdict').textContent = (good ? 'Yes. ' : 'Not this one. ') + q.why; $('#next').hidden = false;
    });
    b.style.background = q.on; b.setAttribute('aria-label', q.names[good ? 0 : 1]);
    return b;
  };
  group.replaceChildren(...(q.swap ? [answer(false), answer(true)] : [answer(true), answer(false)]));
}
$('#next').addEventListener('click', () => { asked++; askNext(); $('.answers button').focus({ preventScroll: true }); });

setScene('Meadow'); write(); setReady(READY[0]); place(50, 88); askNext(); paint();
document.fonts.ready.then(() => { seam(); fit(); fitWords(); });
let wait;
addEventListener('resize', () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => { seam(); fit(); fitWords(); place(spot.x, spot.y); }); });
