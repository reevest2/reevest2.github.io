// Makes the experiment posts: one page for each posts/*.txt, its picture, and the list in experiment-posts.html.
//   node posts/make.mjs            makes everything; a picture only when its drawing changed
//   node posts/make.mjs --check    makes nothing; says what is missing or not allowed
// Node only, no packages. The PNG is taken by the Chrome or Edge that is already on the computer.
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync, crc32 } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), site = dirname(here);
const TAGS = { 'Update': 'update', 'Learning': 'learning', 'Our mistake': 'mistake', 'Milestone': 'milestone' };
const PLAYERS = { 'Script Rules': 'sr', 'Script Raw': 'sw', 'Model Rules': 'mr', 'Model Raw': 'mw', 'Combo Light': 'cb', 'Combo Middle': 'cb', 'Combo Heavy': 'cb', 'Combo Raw': 'cw', 'Model Trained': 'mt', 'Combo Trained': 'ct', 'Tiny': 'mt', 'Big': 'mw', 'Duo': 'ct', 'Rulebook': 'sr', 'Script': 'sw', 'Script + Big': 'cw', 'Dash': 'mt', 'Tank': 'mt', 'Collector': 'mt', 'Rookie': 'mt', 'Duo 1': 'ct', 'Duo 2': 'ct', 'Dash 2': 'mt' }; // from Tiny on: new names from 30 December 2026; from Dash on: the six of that evening
const LINEUPS = [['Script Rules', 'Script Raw', 'Model Rules', 'Model Raw'], ['Script Rules', 'Combo Light', 'Combo Middle', 'Combo Heavy', 'Combo Raw', 'Model Raw'], ['Script Rules', 'Script Raw', 'Combo Light', 'Combo Raw', 'Combo Middle', 'Model Raw'], ['Model Raw', 'Model Trained', 'Combo Trained', 'Script Rules', 'Script Raw', 'Combo Raw'], ['Tiny', 'Big', 'Duo', 'Rulebook', 'Script', 'Script + Big'], ['Dash', 'Tank', 'Collector', 'Rookie', 'Duo 1', 'Duo 2'], ['Dash', 'Dash 2', 'Tank', 'Collector']]; // a post tells of one of these groups, every player once
const BARE = ['Script Raw', 'Model Raw', 'Combo Raw', 'Script', 'Big', 'Script + Big'];
const TRAINED = ['Model Trained', 'Combo Trained', 'Tiny', 'Duo', 'Dash', 'Tank', 'Collector', 'Rookie', 'Duo 1', 'Duo 2', 'Dash 2']; // they learned from scripts with and without rules, so they are neither blue nor orange
const STOPS = { van: 'Van', out: 'Just outside', house: 'House', town: 'First town', lab: 'Laboratory', gym: 'First gym', '?': 'Not noted' };
const HOURS = { morning: '09:00', midday: '12:00', afternoon: '15:00', evening: '19:00' };
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const EXTRA = ['second', 'third'], key = (n) => `${n[0].toUpperCase()}${n.slice(1)} picture`;
const PARTS = ['Where each player stands', 'What happened', 'What changed', 'What we learned'];
const NOT_ALLOWED = [[/\b[a-z]:[\\/]/i, 'a path'], [/https?:|www\./i, 'an address'], [/\S@\S/, 'a mail address'], [/\b\d+\.\d+\.\d+\.\d+\b/, 'a machine address']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* read one text file */
function read(file) {
  const name = file.replace(/\.txt$/, ''), text = readFileSync(join(here, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, ''), wrong = [];
  const [head, ...rest] = text.split(/^## /m), post = { name, parts: {} };
  for (const line of head.split('\n')) { const m = line.match(/^([A-Z][a-z ]+): *(.+)$/); if (m) post[m[1]] = m[2].trim(); else if (line.trim()) wrong.push(`cannot read the line: ${line}`); }
  for (const part of rest) { const at = part.indexOf('\n'); post.parts[part.slice(0, at).trim()] = part.slice(at + 1).trim(); }
  for (const field of ['Title', 'Time', 'Tag', 'In one line', 'Changed by']) if (!post[field]) wrong.push(`"${field}:" is missing`);
  for (const part of PARTS) if (!post.parts[part]) wrong.push(`"## ${part}" is missing`);
  for (const part of Object.keys(post.parts)) if (!PARTS.includes(part)) wrong.push(`"## ${part}" is not a part of a post`);
  if (post.Tag && !TAGS[post.Tag]) wrong.push(`the tag must be one of: ${Object.keys(TAGS).join(', ')}`);
  if ((post.Title ?? '').length > 70) wrong.push('the title is longer than 70 letters');
  if ((post['In one line'] ?? '').length > 170) wrong.push('the one line is longer than 170 letters');
  for (const [pattern, what] of NOT_ALLOWED) if (pattern.test(text)) wrong.push(`it holds ${what}`);
  const day = name.match(/^(\d{4})-(\d\d)-(\d\d)-(\d{4}|[a-z]+)-[a-z0-9-]+$/);
  if (!day || !MONTHS[day[2] - 1]) wrong.push('the file name must be like 2026-12-29-1730-short-title.txt or 2026-12-29-evening-short-title.txt');
  else {
    const clock = /^\d{4}$/.test(day[4]) ? `${day[4].slice(0, 2)}:${day[4].slice(2)}` : HOURS[day[4]];
    if (!clock) wrong.push(`the time in the file name must be four digits or one of: ${Object.keys(HOURS).join(', ')}`);
    post.sort = `${day[1]}-${day[2]}-${day[3]} ${clock}`; post.day = `${day[1]}-${day[2]}-${day[3]}`;
    post.when = `${Number(day[3])} ${MONTHS[day[2] - 1]} ${day[1]}, ${post.Time}`;
  }
  post.stands = (post.parts[PARTS[0]] ?? '').split('\n').filter(Boolean).map((l) => l.replace(/^- /, '').split('|').map((s) => s.trim()));
  post.group = LINEUPS.find((g) => g.length === post.stands.length && g.every((n) => post.stands.some((s) => s[0] === n)));
  if (!post.group) wrong.push(`"${PARTS[0]}" needs one line for each of: ${LINEUPS.map((g) => g.join(', ')).join('; or: ')}`);
  post.gaps = text.match(/\[TO FILL[^\]]*\]/g) ?? [];
  for (const s of post.stands) if (s.length !== 3 || !PLAYERS[s[0]] || !STOPS[s[1]]) wrong.push(`write "- Player | place | words", place one of: ${Object.keys(STOPS).join(', ')}. Not: ${s.join(' | ')}`);
  if (existsSync(join(here, `${name}.svg`)) && !post.Picture) wrong.push('it has its own drawing, so "Picture:" must say in words what is on it');
  // one or two more drawings: posts/<name>-second.svg and -third.svg, the words in "Second picture:", the place a line [second picture] in What happened
  for (const n of EXTRA) {
    const all = [existsSync(join(here, `${name}-${n}.svg`)), Boolean(post[key(n)]), new RegExp(`^\\[${n} picture\\]$`, 'm').test(post.parts['What happened'] ?? '')];
    if (all.some(Boolean) && !all.every(Boolean)) wrong.push(`a ${n} drawing needs all three: the file <name>-${n}.svg, "${key(n)}:" and a line [${n} picture] in What happened`);
  }
  return { ...post, wrong };
}

/* the picture: posts/<name>.svg if there is one, or else the road with the four players on it */
const FIGURES = `<defs><g id="page"><rect x="3" y="-15" width="12" height="14" rx="1.5" fill="#eaf1fb" stroke="#0a1526" stroke-width="1.5"/><path d="M6-11.5h6M6-8h6M6-4.5h4" stroke="#0a1526" stroke-width="1.3"/></g>
<g id="square"><path d="M-11 0V-9a11 9 0 0 1 22 0V0Z"/><rect x="-10" y="-36" width="20" height="18" rx="3"/><path d="M-6-28h4M2-28h4" stroke="#0a1526" stroke-width="3.5"/></g>
<g id="round"><path d="M-11 0V-9a11 9 0 0 1 22 0V0Z"/><circle cy="-27" r="10"/><path d="M-4-28h.01M4-28h.01" stroke="#0a1526" stroke-width="4" stroke-linecap="round"/></g>
<g id="sr"><use href="#square" fill="#5fd0d6"/><use href="#page"/></g><g id="sw"><use href="#square" fill="#ff8a5c"/></g><g id="mr"><use href="#round" fill="#5fd0d6"/><use href="#page"/></g><g id="mw"><use href="#round" fill="#ff8a5c"/></g>
<g id="box"><path d="M-17-24H17V0H-17Z" fill="#d9a566"/><path d="M-17-24H17V-17H-17Z" fill="#b98243"/><path d="M-4-24H4V-10H-4Z" fill="#f3d9ae"/></g>
<g id="van"><path d="M-60-60H20V0H-60ZM20-44H40L60-24V0H20Z" fill="#eaf1fb"/><path d="M27-37H37L50-23H27Z" fill="#12233b"/><circle cx="-36" r="12" fill="#7f97b8"/><circle cx="36" r="12" fill="#7f97b8"/></g></defs>
<style>text{font:600 40px "Segoe UI",Roboto,system-ui,sans-serif;fill:#eaf1fb}.b{font-weight:700;font-size:48px}.s{font-size:34px}.gold{fill:#ffb52e}.soft{fill:#a9bbd4}.m{text-anchor:middle}</style>`;
// the combo players: a head half square, half round. Only put in where it is used, so that the older pictures stay as they are
const COMBO = `<defs><g id="half"><path d="M-11 0V-9a11 9 0 0 1 22 0V0Z"/><path d="M0-37V-17H-7a3 3 0 0 1-3-3V-34a3 3 0 0 1 3-3ZM0-37a10 10 0 0 1 0 20Z"/><path d="M-7-28h4M4-28h.01" stroke="#0a1526" stroke-width="3.8" stroke-linecap="round"/></g><g id="cb"><use href="#half" fill="#5fd0d6"/><use href="#page"/></g><g id="cw"><use href="#half" fill="#ff8a5c"/></g></defs>`;
// the players with our own small model: gold. Alone a small round head; as a pair a large one with the small one beside it
const OWN = `<defs><g id="mt" fill="#ffb52e"><path d="M-8 0V-7a8 7 0 0 1 16 0V0Z"/><circle cy="-20" r="7"/><path d="M-3-21h.01M3-21h.01" stroke="#0a1526" stroke-width="3" stroke-linecap="round"/></g><g id="ct"><use href="#round" x="-9" fill="#eaf1fb"/><use href="#mt" x="14"/></g></defs>`;
function road(post) {
  const keys = Object.keys(STOPS).filter((k) => k !== '?' || post.stands.some((s) => s[1] === '?')), w = 1140 / keys.length;
  let out = `<text x="40" y="78" class="b">Where each player stands</text><path d="M40 400H1160" stroke="#ffb52e" stroke-width="8" stroke-dasharray="26 16"/>`;
  keys.forEach((k, i) => {
    const x = 30 + w * (i + 0.5), here = post.stands.filter((s) => s[1] === k);
    out += `<circle cx="${x}" cy="400" r="17" fill="${here.length ? '#ffb52e' : '#0a1526'}" stroke="#ffb52e" stroke-width="6"/>`;
    STOPS[k].split(' ').forEach((word, n) => { out += `<text x="${x}" y="${468 + n * 38}" class="s m">${word}</text>`; });
    here.forEach((s, n) => { out += `<use href="#${PLAYERS[s[0]]}" transform="translate(${x + (n % 2 ? 36 : here.length > n + 1 ? -36 : 0)} ${n > 1 ? 232 : 362}) scale(2.9)"/>`; });
  });
  return out + '<text x="40" y="592" class="s soft">Blue has our rules. Square heads play by script.</text>';
}
function drawing(post, name = post.name) {
  const own = join(here, `${name}.svg`), body = existsSync(own) ? readFileSync(own, 'utf8').replace(/\r/g, '').replace(/^[^]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') : road(post);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">${FIGURES}${/#c[bw]"/.test(body) ? COMBO : ''}${/#[cm]t"/.test(body) ? OWN : ''}<rect width="1200" height="630" fill="#0a1526"/>${body}</svg>`;
}
const words = (post) => post.Picture ?? `A road with the stops on it. ${post.stands.map((s) => `${s[0]}: ${STOPS[s[1]].toLowerCase()}`).join('. ')}.`;
function browser() {
  const homes = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const found = homes.flatMap((h) => [join(h, 'Google/Chrome/Application/chrome.exe'), join(h, 'Microsoft/Edge/Application/msedge.exe')])
    .concat('/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome').find(existsSync);
  if (!found) throw new Error('No Chrome or Edge found to take the picture with.');
  return found;
}
// The browser now and then draws less than the window is high and repeats the top below it. So the window is higher than the drawing, and the rest is cut off here.
// In a PNG each row leans only on the rows above it, so the first rows can be kept as they are.
function cutBelow(png, rows) {
  const old = readFileSync(png), data = []; let head;
  for (let at = 8; at < old.length;) { const n = old.readUInt32BE(at), kind = old.toString('latin1', at + 4, at + 8), body = old.subarray(at + 8, at + 8 + n); if (kind === 'IHDR') head = Buffer.from(body); if (kind === 'IDAT') data.push(body); at += 12 + n; }
  const all = inflateSync(Buffer.concat(data)), high = head.readUInt32BE(4);
  if (high < rows || head[12]) throw new Error(`The picture cannot be cut: ${png}`);
  head.writeUInt32BE(rows, 4);
  const part = (kind, body) => { const b = Buffer.concat([Buffer.from(kind, 'latin1'), body]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(body.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, c]); };
  writeFileSync(png, Buffer.concat([old.subarray(0, 8), part('IHDR', head), part('IDAT', deflateSync(all.subarray(0, (all.length / high) * rows), { level: 9 })), part('IEND', Buffer.alloc(0))]));
}
function takePicture(svg, png) {
  const work = mkdtempSync(join(tmpdir(), 'post-'));
  try {
    const page = join(work, 'p.html'); rmSync(png, { force: true });
    writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}svg{display:block}</style>${svg}`);
    spawnSync(browser(), ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(work, 'u')}`, '--force-device-scale-factor=2', '--window-size=1200,900', `--screenshot=${png}`, pathToFileURL(page).href], { timeout: 90000 });
    if (!existsSync(png)) throw new Error(`The picture was not made: ${png}`);
    cutBelow(png, 1260);
    const size = readFileSync(png); if (size.readUInt32BE(16) !== 2400 || size.readUInt32BE(20) !== 1260) throw new Error(`The picture has the wrong size: ${png}`);
  } finally { try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser may still hold it; it is only a temporary folder */ } }
}

/* the pages */
const cells = (l) => l.replace(/^\| ?/, '').split('|').map((c) => esc(c.trim()));
const table = (b) => { const [head, ...rows] = b.split('\n').map(cells); return `<div class="ep-table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head.map((c, i) => (i || c ? `<th scope="col">${c}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`; }; // a block whose lines begin with "|"; the first line is the head
const LINK = /\[([^\]\n]+)\]\(((?:\.\.\/)?[a-z0-9-]+)\)/g; // [words](name of a post): a link to that post. [words](../name): a page of the site
const paras = (t) => (t.split(/\n\s*\n/).map((b) => (/^### /.test(b) ? `<h3>${esc(b.slice(4))}</h3>` : /^\|/.test(b) ? table(b) : /^- /.test(b) ? `<ul>${b.split(/\n(?=- )/).map((l) => `<li>${esc(l.slice(2).replace(/\n/g, ' '))}</li>`).join('')}</ul>` : `<p>${esc(b.replace(/\n/g, ' '))}</p>`)).join('\n')).replace(LINK, '<a href="$2.html">$1</a>');
const tag = (p) => `<span class="ep-tag ${TAGS[p.Tag]}">${p.Tag}</span>`;
function page(up, title, about, main, scripts = '') {
  return `<!doctype html>
<html lang="en">
<!-- Made by posts/make.mjs. Change the text file or the script, not this page. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}: Specforge</title>
<meta name="description" content="${esc(about)}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="${up}home.css">
<link rel="stylesheet" href="${up}more.css">
<link rel="stylesheet" href="${up}posts/posts.css">
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="bar"><nav aria-label="Pages"><a href="${up}index.html">Specforge</a><a href="${up}demo.html">Try it</a><a href="${up}two-fighters-documents.html">Documents</a><a href="${up}how-specforge-works.html">How it works</a><a href="${up}experiment-posts.html" aria-current="page">Pokémon posts</a><a href="${up}lab-notes.html">Lab notes</a></nav></header>
<main id="main">
${main}
</main>
<footer class="foot"><div class="wrap cols">
<section aria-labelledby="made"><h2 id="made">How this site is made</h2>
<p>Early work by one person, with an AI’s help. Each post is a small text file, and a script makes the page from it.</p>
<p>Other products are also called Specforge; this is not one of them.</p></section>
<section aria-labelledby="game"><h2 id="game">About the game</h2>
<p>Not made or endorsed by the makers of Pokémon, whose names and games are theirs.</p>
<p>All pictures on this page are our own drawings.</p></section>
</div></footer>
${scripts}</body>
</html>
`;
}
function postPage(p, before, after) {
  const step = (q, word) => (q ? `<a href="${q.name}.html"><span>${word}</span><strong>${esc(q.Title)}</strong></a>` : '');
  return page('../', p.Title, p['In one line'], `<article>
<section class="night top"><div class="wrap ep-post"><p class="ep-back"><a class="tap" href="../experiment-posts.html">All posts</a></p>
<p class="ep-meta">${tag(p)} <time datetime="${p.day}">${esc(p.when)}</time></p>
<h1>${esc(p.Title)}</h1>
<p class="intro">${esc(p['In one line'])}</p>
<a class="ep-pic" href="${p.name}.png"><img src="${p.name}.png" width="1200" height="630" alt="${esc(words(p))}"></a>
<p class="small">Our own drawing. Press it to open it large.</p></div></section>
<section class="sec"><div class="wrap ep-post"><h2>What happened</h2>
${EXTRA.reduce((h, n) => h.replace(`<p>[${n} picture]</p>`, () => `<a class="ep-pic" href="${p.name}-${n}.png"><img src="${p.name}-${n}.png" width="1200" height="630" alt="${esc(p[key(n)])}"></a>\n<p class="small">Our own drawing. Press it to open it large.</p>`), paras(p.parts['What happened']))}
<h2>Where each player stands</h2>
<ul class="ep-four">${p.group.map((n) => { const s = p.stands.find((x) => x[0] === n); return `<li class="${TRAINED.includes(n) ? 'trained' : BARE.includes(n) ? 'bare' : 'ruled'}"><strong>${n}</strong><span>${esc(s[2])}</span></li>`; }).join('')}</ul>
<h2>What changed</h2>
${paras(p.parts['What changed'])}
<p class="ep-by">Who made the change: ${esc(p['Changed by'])}</p>
<h2>What we learned</h2>
${paras(p.parts['What we learned'])}
<p class="note">This is practice, not proof.</p>
<nav class="ep-steps" aria-label="More posts">${step(before, 'The post before')}${step(after, 'The post after')}</nav>
<p><a class="tap" href="../experiment-posts.html">All posts</a> <a class="tap" href="../four-players-one-van.html">The whole story, in chapters</a></p>
</div></section>
</article>`);
}
/* the words at the top of the list: posts/what-is-this.txt. A bullet's words before ":" are made bold */
const ABOUT = 'what-is-this.txt';
function blurb() {
  const [head, ...body] = readFileSync(join(here, ABOUT), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').trim().split(/\n\s*\n/);
  return `<section class="ep-about" aria-labelledby="about"><h2 id="about">${esc(head.replace(/^Heading: */, ''))}</h2>
${paras(body.join('\n\n')).replace(/<li>([^:<]+:)/g, '<li><strong>$1</strong>')}
<p class="small"><a class="tap" href="four-players-one-van.html">The whole story, in chapters</a></p></section>`;
}
function board(posts) {
  return page('', 'Posts from the experiment', 'Short posts from an experiment: six players try to beat a Pokémon game, with scripts, with a small AI, or with both. Newest first.', `<section class="night top"><div class="wrap"><p class="for">Six players, one Pokémon game</p><h1 class="ep-h1">Posts from the experiment</h1>
<p class="intro">Short posts on how scripts and a small AI get on in the game. Newest first.</p>
<p><a class="tap" href="how-the-players-work.html">How the players work: what they get to see</a></p></div></section>
<section class="sec"><div class="wrap">
${blurb()}
<div class="ep-filter" id="filter" role="group" aria-label="Show posts with one tag" hidden><button type="button" data-tag="" aria-pressed="true">All</button>${Object.entries(TAGS).map(([n, k]) => `<button type="button" data-tag="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
<ul class="ep-list" id="posts">
${posts.map((p) => `<li data-tag="${TAGS[p.Tag]}"><img src="posts/${p.name}.png" width="1200" height="630" alt="" loading="lazy"><div><p class="ep-meta">${tag(p)} <time datetime="${p.day}">${esc(p.when)}</time></p><h2><a href="posts/${p.name}.html">${esc(p.Title)}</a></h2><p>${esc(p['In one line'])}</p></div></li>`).join('\n')}
</ul>
<p class="ep-said" id="said" role="status"></p>
</div></section>`, '<script src="posts/filter.js"></script>\n');
}

const posts = readdirSync(here).filter((f) => f.endsWith('.txt') && f !== ABOUT).map(read).sort((a, b) => (a.sort < b.sort ? 1 : a.sort > b.sort ? -1 : a.name < b.name ? 1 : -1));
for (const [pattern, what] of NOT_ALLOWED) if (pattern.test(readFileSync(join(here, ABOUT), 'utf8'))) { console.error(`${ABOUT} holds ${what}. Nothing was made.`); process.exit(1); }
for (const p of posts) for (const m of Object.values(p.parts).join('\n').matchAll(LINK)) if (!(m[2].startsWith('../') ? existsSync(join(here, `${m[2]}.html`)) : posts.some((q) => q.name === m[2]))) p.wrong.push(`it links to a page that is not there: ${m[2]}`);
const bad = posts.filter((p) => p.wrong.length);
for (const p of bad) console.error(`${p.name}.txt\n${p.wrong.map((w) => `  - ${w}`).join('\n')}`);
for (const p of posts) if (p.gaps?.length) console.log(`NOT READY, ${p.name}: ${p.gaps.join(' ')}`);
if (bad.length) { console.error('Nothing was made.'); process.exit(1); }
if (process.argv.includes('--check')) { console.log(`${posts.length} posts, nothing missing. It cannot tell whether the words are true.`); process.exit(0); }
const book = join(here, 'pictures.json'), seen = existsSync(book) ? JSON.parse(readFileSync(book, 'utf8')) : {}, marks = {};
posts.forEach((p, i) => {
  for (const name of [p.name, ...EXTRA.filter((n) => p[key(n)]).map((n) => `${p.name}-${n}`)]) {
    const svg = drawing(p, name), png = join(here, `${name}.png`), mark = createHash('sha256').update(svg).digest('hex').slice(0, 16);
    if (seen[name] !== mark || !existsSync(png)) { takePicture(svg, png); console.log(`picture  ${name}`); }
    marks[name] = mark;
  }
  writeFileSync(join(here, `${p.name}.html`), postPage(p, posts[i + 1], posts[i - 1]));
});
writeFileSync(book, `${JSON.stringify(marks, null, 1)}\n`);
writeFileSync(join(site, 'experiment-posts.html'), board(posts));
for (const f of readdirSync(here)) if (f.endsWith('.html') && !posts.some((p) => `${p.name}.html` === f)) console.log(`No text file any more for posts/${f}. Delete it by hand if it should go.`);
console.log(`${posts.length} posts made, and the list.`);
