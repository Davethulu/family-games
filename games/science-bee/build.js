/*
 * Checks questions.json, then writes science-bee-standalone.html (the game with
 * the questions inside it). Run it after changing questions.json or index.html:
 *
 *   node build.js
 */
const fs = require('fs');
const path = require('path');
const at = f => path.join(__dirname, f);

const GUIDE = {
  'White Set': ['Respiratory system', 'Yeast', 'E. coli', 'Flower', 'Albinism', 'Coronaviruses', 'Mercury', 'Eclipse', 'Taurus', 'Nebula',
    'Rubber', 'Nickel', 'Magnesium', 'Acid', 'Caffeine', 'Geothermal energy', 'Centrifuge', 'Limestone', 'River delta', 'Weather front', 'Beach',
    'Iceberg', 'Ocean current', 'Ozone', 'Probability', 'Möbius strip', 'Graph', 'Nuclear fission', 'Inertia',
    // Terms for Further Study
    'Circuit', 'Photosynthesis', 'Ceratopsia', 'Arthritis', 'Big Bounce', 'Rube Goldberg', 'Margaret Hamilton', 'Cement', 'Scurvy', 'Gregor Mendel',
    'Python', 'Waggle dance', 'Algal bloom', 'Shepherd moon', 'Scientific method', 'Baleen', 'Plum pudding model', 'Andromeda',
    'Exxon Valdez oil spill', 'States of matter', 'Hippocrates', 'Project Gemini', 'Badlands', 'Tyndall effect', 'CFCs', 'Hans Lippershey',
    'Mond process', 'Anders Johan Lexell', 'Gulf Stream', 'Eye'],
};
const CATEGORIES = ['Biology & Anatomy', 'Astronomy', 'Chemistry', 'Engineering', 'Earth Science', 'Math', 'Physics', 'Scientists & Discovery'];
const SOURCES = ['study-guide', 'further-study', 'extra'];

const errors = [], warnings = [];
let questions;
try { questions = JSON.parse(fs.readFileSync(at('questions.json'), 'utf8')); }
catch (e) { console.error('questions.json is not valid JSON: ' + e.message); process.exit(1); }

const words = s => s.trim().split(/\s+/).length;
const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ids = new Set(), clueText = new Map();
for (const q of questions) {
  const id = q.id || '(no id)';
  const bad = m => errors.push(id + ': ' + m), warn = m => warnings.push(id + ': ' + m);
  if (!q.id) bad('missing id');
  if (ids.has(q.id)) bad('this id is used twice');
  ids.add(q.id);
  for (const k of ['set', 'category', 'topic', 'answer', 'funFact', 'source']) if (!q[k] || typeof q[k] !== 'string') bad('missing ' + k);
  if (!Array.isArray(q.clues) || !Array.isArray(q.choices) || !Array.isArray(q.acceptable)) { bad('clues, choices and acceptable must be lists'); continue; }
  if (!CATEGORIES.includes(q.category)) bad('unknown category "' + q.category + '"');
  if (!SOURCES.includes(q.source)) bad('unknown source "' + q.source + '"');
  if (q.clues.length < 3 || q.clues.length > 5) bad('needs 3 to 5 clues');
  if (q.choices.length !== 4 || new Set(q.choices.map(plain)).size !== 4) bad('needs 4 different choices');
  if (!q.choices.includes(q.answer)) bad('the answer is not one of the choices');
  if (!q.acceptable.includes(q.answer)) bad('the answer is not in acceptable');
  if (q.choices.some(c => c !== q.answer && q.acceptable.map(plain).includes(plain(c)))) bad('a wrong choice is also listed as acceptable');
  if (!/^For the point, /.test(q.clues[q.clues.length - 1] || '')) bad('the last clue must start with "For the point, "');
  q.clues.forEach((c, i) => {
    if (words(c) > 20) warn('clue ' + (i + 1) + ' is long (' + words(c) + ' words)');
    if (clueText.has(c)) warn('same clue as ' + clueText.get(c));
    clueText.set(c, id);
    if (new RegExp('\\b' + plain(q.answer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(plain(c))) bad('clue ' + (i + 1) + ' gives away the answer');
  });
  const total = words(q.clues.join(' '));
  if (total > 65) warn('long to read aloud (' + total + ' words)');
  const lens = q.choices.filter(c => c !== q.answer).map(c => c.length);
  if (q.answer.length > Math.max(...lens) + 6) warn('the right answer is much longer than the others');
}
for (const [set, topics] of Object.entries(GUIDE)) for (const t of topics) {
  const n = questions.filter(q => q.set === set && q.topic === t && q.source !== 'extra').length;
  if (n < 2) errors.push(set + ': topic "' + t + '" has ' + n + ' question(s), needs 2');
}

const count = key => questions.reduce((m, q) => (m[q[key]] = (m[q[key]] || 0) + 1, m), {});
console.log(questions.length + ' questions');
console.table(count('category')); console.table(count('source')); console.table(count('set'));
if (warnings.length) console.log('Worth a look:\n  ' + warnings.join('\n  '));
if (errors.length) { console.error('PROBLEMS, so nothing was built:\n  ' + errors.join('\n  ')); process.exit(1); }

if (!fs.existsSync(at('index.html'))) { console.log('No index.html yet.'); process.exit(0); }
const SLOT = '<script type="application/json" id="bank"></script>';
let html = fs.readFileSync(at('index.html'), 'utf8');
if (!html.includes(SLOT)) { console.error('index.html has lost its question slot: ' + SLOT); process.exit(1); }
const data = JSON.stringify(questions).replace(/</g, '\\u003c');
html = html.replace(SLOT, () => SLOT.replace('></', () => '>' + data + '</'))
  .replace(/^.*<link rel="(manifest|icon|apple-touch-icon)".*\r?\n/gm, '');
fs.writeFileSync(at('science-bee-standalone.html'), html);
console.log('All checks passed. Wrote science-bee-standalone.html (' + Math.round(html.length / 1024) + ' KB).');
