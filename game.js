// ===== CAREER MODE =====
let SLOT = +(localStorage.getItem('undercard-slot') || 0); const keyOf = i => 'mma-career-v1' + (i ? '-' + (i + 1) : '');
const HALL = 'undercard-hall', app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const blank = () => ({ name: '', nick: '', sex: 'm', ci: 0, style: 'wrestling', wc: 3, skin: 'tan', build: 'mid', tall: 'mid', face: 1, lid: 'normal', hs: 'spiky', hcol: 'brown', eyes: 'brown', beard: 'stubble', al: 'none', ar: 'none', chest: 'none', words: '', marks: [], pat: 'side', c1: 0, c2: 1, g: 0, id: 1, diff: 1, rt: null });
let S = null, UI = { scr: 'title', tab: 'fight', look: 'body', cr: blank(), wv: UI_DEF.wv, tv: UI_DEF.tv, heir: null };
const lookOf = c => ({ sex: c.sex, lb: WEIGHTS[c.sex][c.wc][1], skin: c.skin, build: c.build, tall: c.tall, face: c.face, lid: c.lid, hs: c.hs, hcol: c.hcol, eyes: c.eyes, beard: c.beard, al: c.al, ar: c.ar, chest: c.chest, words: c.words, marks: c.marks.slice(), pat: c.pat, c1: SHORTS[c.c1], c2: SHORTS[c.c2], g: GLOVES[c.g], id: c.id });

const peek = i => { try { return JSON.parse(localStorage.getItem(keyOf(i))); } catch (e) { return null; } };
function slot(i) { SLOT = i; UI.heir = null; UI.cr = blank(); ART.last = null; localStorage.setItem('undercard-slot', i); S = null; load(); if (S) go(S.over ? 'retire' : 'hub', 'fight'); else go('make'); }
function wipe(i, el) { if (el.dataset.ok) { localStorage.removeItem(keyOf(i)); if (i === SLOT) S = null; render(); } else { el.dataset.ok = 1; el.textContent = 'Tap again to delete for good'; } }
const save = () => { try { localStorage.setItem(keyOf(SLOT), JSON.stringify(S)); } catch (e) { } };
const hall = () => { try { return JSON.parse(localStorage.getItem(HALL)) || []; } catch (e) { return []; } };
const date = (w = S.week) => new Date(2027, 0, 9 + w * 7).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const age = () => Math.floor(19 + S.week / 52);
const W8 = () => WEIGHTS[S.sex][S.wc];
const recStr = r => `${r.w}-${r.l}${r.d ? '-' + r.d : ''}`;
const C = () => COUNTRIES[S.ci];
const P = () => S.promo && PROMOS[S.promo];
const TR = () => S.pro ? P().tier : 0;
// Every promotion runs shows on fixed Saturdays, at its real yearly rate. Same week, same show, every time you look
const hash = t => { let h = 7; for (const c of String(t)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
function showAt(id, w) {
  const p = PROMOS[id], o = hash(id) % 52, n = k => Math.floor((w * k + o) / 52), at = (v, name, big) => ({ w, ev: name, venue: v[0], city: v[1], cap: v[2], fl: flagOf(v[1]), big });
  if (n(p.per) > Math.floor(((w - 1) * p.per + o) / 52)) { const v = p.arenas[hash(id + w * 7) % p.arenas.length]; return at(v, p.ev.includes('~') ? `PFL ${v[1].split(',')[0]}` : p.ev.replace('#', p.num + n(p.per) - Math.floor(o / 52)).replace('@', 2027 + Math.floor(w / 52)), true); }
  if (p.fn && Math.floor((w * p.fn[2] + 11) / 52) > Math.floor(((w - 1) * p.fn[2] + 11) / 52)) { const apex = id === 'UFC' && hash('x' + w) % 100 < 45, v = apex ? APEX : p.fn[3] || p.arenas[hash(id + w * 13) % p.arenas.length]; return at(v, p.fn[0].replace('#', p.fn[1] + Math.floor((w * p.fn[2] + 11) / 52)), false); }
  return null;
}
const worldsWeek = () => { let w = S.week + 3; while (w % 52 !== 43) w++; return w; }; // the amateur world championships are once a year, in early November
const dwcsWeek = () => { let w = S.week + 5; while (w % 52 < 30 || w % 52 > 39) w++; return w; }; // the Contender Series runs August to October
function shows(kind) {
  const out = [], a = S.week + 1; if (kind === 'worlds') return [{ w: worldsWeek(), ev: `IMMAF World Championships ${2027 + Math.floor(worldsWeek() / 52)}`, venue: 'IMMAF Worlds', city: 'Tbilisi, Georgia', cap: 4000, fl: '🇬🇪', big: true }];
  if (!S.pro) { for (let w = a; w < a + 26; w++) if ((w + S.ci) % 3 === 0) out.push({ w, ev: C()[3] || 'Amateur Fight Night', venue: 'Local hall', city: C()[4], cap: 500, fl: C()[1], big: false }); return out; }
  for (let w = a; w < a + 40; w++) { const e = showAt(S.promo, w); if (e) out.push(e); } return out;
}

// ---- fighters ----
const TIER = { 0: [35, 44], 1: [50, 72], 2: [70, 88], 3: [81, 96] }; // hidden level of [unranked, champion] in each tier
const SKN = ['fair', 'pale', 'olive', 'tan', 'brown', 'dark', 'deep'];
function randLook(sex, lb, n, pool) { // a believable random person
  const f = sex === 'f', east = ['jp', 'kr', 'cn'].includes(pool), sk = clamp(n + ri(0, 1), 0, 6), dark = sk > 2 || east || ['sea', 'in', 'ar', 'es', 'ka'].includes(pool), ks = o => pick(Object.keys(o)), afro = sk >= 4 || pool === 'af';
  const hs = f ? pick(['pony', 'pony', 'braids', 'braids', 'bun', 'bob', ...(afro ? ['curls', 'shaved'] : [])]) : pick(['buzz', 'shaved', 'bald', ...(afro ? ['curls', 'locs', 'braids', 'buzz'] : ['spiky', 'slick', 'fringe', 'spiky']), ...(Math.random() < .3 ? ['mohawk', 'bun', 'braids'] : [])]);
  const c1 = pick(SHORTS); let c2 = pick(SHORTS); while (c2 === c1) c2 = pick(SHORTS);
  return { sex, lb, skin: SKN[sk], build: pick(['lean', 'mid', 'mid', 'stock']), tall: pick(['short', 'mid', 'mid', 'tall']), face: ri(0, 11), lid: east ? 'narrow' : pick(['normal', 'normal', 'wide', 'tilt']), hs, hcol: Math.random() < .05 ? pick(['bleach', 'blue']) : dark ? (Math.random() < .7 ? 'black' : 'jet') : pick(['brown', 'brown', 'black', 'blond', 'red']), eyes: dark ? pick(['brown', 'dark']) : pick(['brown', 'hazel', 'green', 'blue', 'grey']), beard: f ? 'none' : ks(PARTS.beard), al: Math.random() < .28 ? pick(['poly', 'rose']) : 'none', ar: Math.random() < .2 ? pick(['poly', 'rose']) : 'none', chest: Math.random() < .22 ? pick(['rose', 'sun']) : 'none', words: '', marks: ['brow', 'cheek', 'ears', 'freckles', 'lines', 'hair', 'neck'].filter(m => Math.random() < (m === 'freckles' ? (sk < 2 ? .3 : 0) : m === 'lines' ? .08 : .14)), pat: ks(PARTS.pat), c1, c2, g: pick([GLOVES[0], GLOVES[0], pick(GLOVES)]), id: ri(1, 400) };
}
function makeFighter(lvl, ci) {
  const i = ci ?? ri(0, COUNTRIES.length - 1), c = COUNTRIES[i], n = NAMES[c[2]], style = pick(Object.keys(STYLES)), a = {};
  for (const k of AK) a[k] = Math.round(clamp(lvl + ((STYLES[style].boost[k] || 0) - 5.5) * .8 + rnd(-6, 6), 15, 99));
  const first = pick(n[S.sex === 'f' ? 1 : 0].split(' ')), last = pick(n[2].split(' ')).replace('_', ' ');
  return { name: `${first} ${last}`, short: last, flag: c[1], country: c[0], style, a, plan: Math.random() < .5 ? 'even' : pick(Object.keys(PLANS)), w: 0, l: 0, free: S.week + ri(0, 9), look: randLook(S.sex, W8()[1], ri(...n[3]), c[2]) };
}
function roster(id) {
  if (!S.ros[id]) {
    const [lo, hi] = TIER[PROMOS[id].tier], home = COUNTRIES.map((c, i) => c[5].includes(id) || c[6].includes(id) ? i : -1).filter(i => i >= 0);
    S.ros[id] = Array.from({ length: 16 }, (_, i) => { const f = makeFighter(hi - (hi - lo) * (i + (i ? 2 : 0)) / 19, PROMOS[id].tier < 3 && home.length && Math.random() < .65 ? pick(home) : undefined), g = { 1: 6, 2: 11, 3: 14 }[PROMOS[id].tier]; f.w = ri(g, g + 9 - Math.floor(i / 3)); f.l = ri(0, 2 + Math.floor(i / 3)); return f; });
  }
  return S.ros[id];
}
const form = f => { const t = f.w + f.l, n = Math.min(5, t); if (!f.fm || f.fm.length < n) { let w = f.w, l = f.l, s = ''; for (let i = 0; i < n; i++) { const win = Math.random() * (w + l * 1.6) < w; if (win && w) { s = 'W' + s; w--; } else if (l) { s = 'L' + s; l--; } else { s = 'W' + s; w--; } } f.fm = s; } return f.fm; };
const myForm = () => S.hist.filter(h => h.am === !S.pro).slice(0, 5).map(h => h.r).reverse().join('');
// Ranked list with you slotted in: index 0 is the champion
function table() { const l = roster(S.promo).slice(); if (S.rank != null) l.splice(S.rank, 0, 'me'); return l.slice(0, 16); }
const rankTxt = r => r == null ? 'Unranked' : r === 0 ? 'Champion' : '#' + r;
// What your coaches say about an opponent. Words only, never numbers
function scout(f) {
  const good = { power: 'heavy hands, one shot can end it', speed: 'very quick, hard to hit clean', hands: 'sharp boxing', kicks: 'dangerous kicks', wres: 'strong wrestling', bjj: 'slick submissions', cardio: 'never gets tired', chin: 'takes a great shot' }, bad = { power: 'does not hit hard', speed: 'slow feet', hands: 'loose hands', kicks: 'rarely kicks', wres: 'can be taken down', bjj: 'lost on the ground', cardio: 'fades late', chin: 'has been hurt before' };
  const s = AK.slice().sort((x, y) => f.a[y] - f.a[x]); const tk = techOf(f)[0]; return [good[s[0]], good[s[1]], f.a[s[7]] < 68 ? bad[s[7]] : 'no big holes', tk ? `watch for the ${TECH[tk][0].toLowerCase()}` : null, f.plan !== 'even' ? { press: 'likes to walk people down', counter: 'waits to counter', wrestle: 'will shoot early', legs: 'attacks the lead leg', finish: 'swings for the finish', safe: 'plays it safe and wins rounds' }[f.plan] : null].filter(Boolean);
}

// ---- ratings: five skills and one overall, the plain average of the five ----
const RATE = { hands: 'Boxing', wres: 'Wrestling', bjj: 'Jiu-jitsu', kicks: 'Kicking', cardio: 'Cardio' }, RK = Object.keys(RATE);
const shown = a => Math.round(38 + .62 * a), ovr = f => Math.round(RK.reduce((t, k) => t + shown(f.a[k]), 0) / 5);
const POOL = 315, RMIN = 48, RMAX = 78; // points to share out when you create a fighter
const styleRates = s => Object.fromEntries(RK.map(k => [k, 58 + Math.round((STYLES[s].boost[k] || 0) * .5)]));
const picked = () => UI.cr.rt = UI.cr.rt || styleRates(UI.cr.style), ptsLeft = () => POOL - RK.reduce((t, k) => t + picked()[k], 0);
function rate(k, el) { const r = picked(); r[k] = Math.min(+el.value, r[k] + ptsLeft()); el.value = r[k]; document.getElementById('rt-' + k).textContent = r[k]; rateText(); }
function rateText() { const n = ptsLeft(); document.getElementById('rtO').textContent = Math.round((POOL - n) / 5); document.getElementById('rtP').textContent = n ? `${n} point${n === 1 ? '' : 's'} left to use` : 'All points used. Lower one to raise another'; }
const rater = () => { const r = picked(), n = ptsLeft(); return `<div class="rater"><div class="ovb"><b id="rtO">${Math.round((POOL - n) / 5)}</b><span>Overall</span></div><div>${RK.map(k => `<label class="rt"><span>${RATE[k]}</span><input type="range" min="${RMIN}" max="${RMAX}" value="${r[k]}" oninput="rate('${k}',this)"><b id="rt-${k}">${r[k]}</b></label>`).join('')}<p class="hint" id="rtP">${n ? `${n} point${n === 1 ? '' : 's'} left to use` : 'All points used. Lower one to raise another'}</p></div></div>`; };
const bars = f => `<div class="bars">${RK.map(k => `<div><span>${RATE[k]}</span><i><u style="width:${shown(f.a[k])}%"></u></i><b>${shown(f.a[k])}</b></div>`).join('')}</div>`;
const versus = (a, b) => { const row = (n, x, y) => `<tr><td class="${x > y ? 'up' : ''}">${x}</td><th>${n}</th><td class="${y > x ? 'up' : ''}">${y}</td></tr>`; return `<table class="cmp">${row('Overall', ovr(a), ovr(b))}${RK.map(k => row(RATE[k], shown(a.a[k]), shown(b.a[k]))).join('')}</table>`; };

// ---- new career ----
function create() {
  const c = UI.cr, name = c.name.trim(); if (!name) { document.getElementById('nm').focus(); document.getElementById('err').textContent = 'Your fighter needs a name.'; return; }
  c.id = ri(1, 400); const a = {}, pot = {}; for (const k of AK) { a[k] = 33 + Math.round((STYLES[c.style].boost[k] || 0) * .8); pot[k] = Math.min(99, 83 + (STYLES[c.style].boost[k] || 0) * .42 + rnd(0, 13)); }
  for (let i = 0; i < 3 && peek(SLOT) && !peek(SLOT).over; i++) if (!peek(i)) { SLOT = i; localStorage.setItem('undercard-slot', i); }
  for (const k of RK) { a[k] = (picked()[k] - 38) / .62; pot[k] = clamp(81.5 + (a[k] - 33) * .45 + rnd(0, 13), 60, 99); }
  S = { v: 4, name, nick: c.nick.trim(), sex: c.sex, ci: c.ci, style: c.style, wc: c.wc, a, pot, look: lookOf(c),
    week: 0, am: { w: 0, l: 0, d: 0 }, rec: { w: 0, l: 0, d: 0 }, fin: { ko: 0, sub: 0, dec: 0 }, pro: false, promo: null, rank: null, cash: 500, earned: 0, gym: 0, job: 2, home: 0, own: [], sponsor: null, streak: 0, best: 0, skid: 0, belts: [], defs: 0, maxDefs: 0, hist: [], ros: {}, offers: null, book: null, worlds: 0, news: [], bonus: 0, ufc: { w: 0, n: 0 }, major: 0, kos: 0, rival: null, lostTo: [], avenged: 0, ev: null, sel: { who: null, when: null }, pool: [], no: {}, clear: 0, lastW: -20, camp: 'normal', counter: null, prev: {}, tick: 0, hype: 1, form: 0, call: null, dbl: null, plan: 'even', talk: 'calm', over: false, wear: 0, v5: 1, diff: c.diff ?? 1, team: {}, tech: [], kit: [], learn: null, fans: 120, posts: [], fam: { k: [] }, cups: [], wall: [], song: 'hiphop' };
  if (UI.heir) { S.heir = UI.heir.by; if (UI.heir.tech) { S.tech = [UI.heir.tech]; S.kit = [UI.heir.tech]; } S.cash = 3000; S.gym = 1; S.fans = UI.heir.big ? 9000 : 1500; news(`${S.heir} is in your corner and taught you the ${TECH[UI.heir.tech]?.[0].toLowerCase() || 'basics'}.`); UI.heir = null; } save();
  news(`${name} walks into a gym in ${C()[4]} with a duffel bag and zero fights.`); refresh(); save(); go('hub', 'fight');
}
const news = t => { S.news.unshift({ d: date(), t }); S.news.length = Math.min(S.news.length, 14); };
function go(s, tab) { UI.scr = s; if (tab) UI.tab = tab; render(); scrollTo(0, 0); }

// ---- money: every week that passes, bills come out and wages come in ----
const weekly = () => ({ job: JOBS[S.job][1], gymbiz: Object.entries(BIZ).reduce((t, [k, v]) => t + (S.own.includes(k) ? v : 0), 0), home: -HOMES[S.home][1], gym: -GYM[S.gym][1], team: -teamPay(), merch: merch() });
const perWeek = () => Object.values(weekly()).reduce((a, b) => a + b, 0);
function pass(w) {
  if (w <= 0) return; const y0 = Math.floor(S.week / 52); S.week += w; if (S.learn && (S.learn.done += w) >= learnTime(S.learn.id)) { S.tech = (S.tech || []).concat(S.learn.id); S.kit = S.kit || []; if (S.kit.length < 4) S.kit.push(S.learn.id); news(`New weapon learned: ${TECH[S.learn.id][0].toLowerCase()}.`); S.learn = null; } if (Math.floor(S.week / 52) > y0) awardsNight(y0); S.cash += perWeek() * w; S.tick += w; while (S.pro && S.tick >= 9) { S.tick -= 9; churn(roster(S.promo)); spinWorld(); }
  if (S.cash < 0) { const was = []; if (S.home) { S.home = 0; was.push('moved back home'); } if (teamPay()) { S.team = {}; was.push('let your whole team go'); } if (GYM[S.gym][1] > 45) { S.gym = 1; was.push('dropped to a cheaper gym'); } if (S.job < 2) { S.job = 2; was.push('went back to a full-time job'); } S.cash = Math.max(S.cash, -1500); news(was.length ? `Money ran out. You ${was.join(' and ')}.` : 'You are in debt. Family covered the bills this month.'); }
}
const gymOk = i => [true, true, S.rec.w >= 3, S.pro && TR() >= 2, S.promo === 'UFC'][i];
// Show money. In most promotions a win doubles it. Big UFC title fights pay one flat fee
function purse(kind, idx) {
  if (kind === 'bmf') return [600000, true]; if (kind === 'super') { const p = purse('title', 1); return [p[0] * 2, false]; } if (kind === 'interim') return purse('title', 1); if (kind === 'gp') kind = '';
  const t = TR(), r = S.rank ?? 99, near = 16 - Math.min(idx ?? 99, r, 16); let n, flat = false;
  if (t === 1) n = kind === 'title' ? (r === 0 ? 3500 : 2500) : 600 + Math.min(S.rec.w, 10) * 110 + near * 35;
  else if (t === 2) n = kind === 'title' || kind === 'double' ? (r === 0 ? Math.min(250000, 60000 + 25000 * S.defs) : 45000) : 8000 + Math.min(S.major, 10) * 700 + near * 1100;
  else if (kind === 'title' || kind === 'double') { flat = true; n = r === 0 ? Math.min(3000000, 500000 + 250000 * S.defs) : 350000; }
  else n = near ? 30000 + near * 7000 : Math.min(40000, 12000 + S.ufc.w * 2000);
  return [Math.round(n * (kind === 'double' ? 1.5 : 1) / 100) * 100, flat];
}
// UFC fighters are paid by the gear partner, by number of UFC fights
const gearPay = b => S.promo !== 'UFC' ? 0 : b.kind === 'title' || b.kind === 'double' ? (S.rank === 0 ? 42000 : 32000) : [[3, 4000], [5, 4500], [10, 6000], [15, 11000], [20, 16000], [999, 21000]].find(x => S.ufc.n <= x[0])[1];

// ---- matchmaking: you choose who, you choose when, they say yes or no ----
function refresh() { // fresh unranked names and local amateurs
  S.counter = null; S.sel = { who: null, when: null }; const t = TR(), n = S.pro ? 3 : 4;
  S.pool = Array.from({ length: n }, () => { if (!S.pro) { const w = ri(0, 2 + S.am.w), l = ri(0, 2), f = makeFighter(TIER[0][0] + 1 + w * 1.7 - l * 1.2, Math.random() < .8 ? S.ci : undefined); f.w = w; f.l = l; f.free = S.week; return f; } const w = ri(t * 3, t * 4 + 5), l = ri(0, 4), f = makeFighter(TIER[t][0] - 2 + (w - t * 3) * .8 - l * .7); f.w = w; f.l = l; return f; });
  S.foe = null; S.dbf = null; S.sf = {};
}
const canTitle = () => S.rank === 0 || S.interim || (S.rank != null && (S.rank <= 1 || (S.rank <= 3 && S.streak >= 1)));
function target(k) { // 'r4' ranked fighter, 'p0' unranked, 'v' rival, 'd' the belt one class over, 'w' amateur worlds
  if (!k) return null; const n = +k.slice(1), base = (f, x) => f && f !== 'me' ? Object.assign({ key: k, f, idx: null, kind: '' }, x) : null;
  if (k === 'w') { S.foe = S.foe || worldsFoe(1); return base(S.foe, { kind: 'worlds', tag: 'Three wins for gold' }); }
  if ('gbxi'.includes(k)) { const x = specialTarget(k); return x ? Object.assign({ key: k, idx: null }, x) : null; }
  if (k[0] === 'p') return base(S.pool[n], { kind: S.pro ? '' : 'am', tag: '' });
  if (k === 'd') { const up = S.wc + 1 < WEIGHTS[S.sex].length ? S.wc + 1 : S.wc - 1; if (!S.dbf) { S.dbf = makeFighter(TIER[TR()][1] + 1); S.dbf.w = ri(16, 24); S.dbf.l = ri(0, 3); S.dbf.look.lb = WEIGHTS[S.sex][up][1]; } return base(S.dbf, { kind: 'double', up, tag: `For the ${WEIGHTS[S.sex][up][0].toLowerCase()} belt too` }); }
  const t = table(), i = k === 'v' ? t.findIndex(f => f !== 'me' && S.rival && f.name === S.rival.f.name) : n, f = k === 'v' ? (i >= 0 ? t[i] : S.rival && S.rival.f) : t[n]; const title = S.rank === 0 || i === 0;
  return base(f, { idx: i >= 0 ? i : null, kind: title && i >= 0 ? 'title' : '', rival: !!(S.rival && f && f !== 'me' && f.name === S.rival.f.name), tag: title && i >= 0 ? (S.rank === 0 ? 'Title defense' : 'Title fight') : '' });
}
// how keen they are, from 0 to 1, and why not
function keen(t) {
  if (t.kind === 'am' || t.kind === 'worlds') return [1, '']; if ((S.no[t.f.name] || 0) > S.week) return [0, `Said no. Ask again after ${date(S.no[t.f.name])}`];
  if (t.kind === 'title' && S.rank !== 0 && !canTitle()) return [0, 'Get into the top 3 on a win to earn this']; if (t.kind === 'double' || t.kind === 'interim' || SPECIAL.includes(t.kind)) return [.96, ''];
  if (S.rank === 0) return [t.idx <= 8 ? .97 : .7, '']; const mine = S.rank ?? 17, gap = mine - (t.idx ?? 17); let p = gap <= 0 ? .95 : gap <= 3 ? .88 : gap <= 6 ? .6 : gap <= 9 ? .32 : .1; p += Math.min(S.streak, 5) * .05 + (t.rival ? .35 : 0) + (S.call === t.f.name ? .25 : 0) + (t.kind === 'title' ? .3 : 0); if (gap < -6) p -= .1; return [clamp(p, .05, .97), ''];
}
const mood = p => p >= .85 ? 'Ready to sign' : p >= .6 ? 'Likely to say yes' : p >= .35 ? 'Could go either way' : p > 0 ? 'Long shot' : 'Not happening yet';
function suggested() { // the names on the matchmaker's desk
  if (!S.pro) return [...(S.am.w >= 3 && !S.worlds ? ['w'] : []), ...S.pool.map((_, i) => 'p' + i)]; const r = S.rank, k = []; const add = x => { const t = target(x); if (t && !k.some(y => y === x || target(y).f.name === t.f.name)) k.push(x); };
  if (r === 0) { add('r1'); add('r2'); add('r3'); add('r5'); if (S.defs >= 1 && !S.dbl) add('d'); } else { if (r != null && r <= 5) add('r0'); if (r == null) { add('p0'); add('p1'); add('p2'); add('r15'); add('r12'); } else { add('r' + Math.max(1, r - 1)); add('r' + Math.max(1, r - 3)); add('r' + Math.max(1, r - 5)); if (r < 15) add('r' + Math.min(15, r + 2)); if (r > 8) add('p0'); } }
  if (specialTarget('i')) { const n = target('i').f.name; for (let i = k.length - 1; i >= 0; i--) if (target(k[i]).f.name === n) k.splice(i, 1); k.unshift('i'); } if (specialTarget('b')) add('b'); if (specialTarget('x')) add('x'); if (specialTarget('g')) add('g'); if (S.rival) add('v'); if (S.call) { const i = table().findIndex(f => f !== 'me' && f.name === S.call); if (i >= 0) add('r' + i); } if (S.sel.who) add(S.sel.who); return k;
}
// how a camp of that length feels, and what it does to you on the night
const healRate = () => .22 + lvl('phys') * .025;
const sore = w => Math.max(0, (S.wear || 0) - (w - S.lastW) * healRate()); // what the last fight still takes out of you by week w
const healed = () => S.lastW + Math.ceil(((S.wear || 0) - .4) / healRate());
function campNote(w) { const rest = w - S.lastW, c = w - S.week, hurt = sore(w); const [t, v] = c <= 3 ? ['Short notice', -3.5] : c <= 5 ? ['Rushed camp', -1.5] : c <= 7 ? ['Decent camp', 0] : c <= 13 ? ['Full camp', 1.5] : c <= 24 ? ['Long camp', 1] : ['Long wait', .3], x = v - hurt * 1.4 - (rest < 7 ? 1 : 0) - (rest > 47 ? 1.5 : 0); return { c, t: t + (hurt > .4 ? ', still sore' : rest > 47 ? ', ring rust' : ''), v: x, cls: x < 0 ? 'bad' : x > 1.2 ? 'good' : '' }; }
function dateState(t, e) { // can this fighter make this show?
  if (e.w < S.clear) return `Doctors say not before ${date(S.clear)}`; if (S.pro && sore(e.w) > 1.6) return 'Too soon after your last fight'; if (t && t.f.free > e.w && t.kind !== 'am') return `${t.f.short} is not free yet`; if (t && (bigFight(t) || t.kind === 'gp') && P().fn && !e.big) return 'Too big for this card'; return '';
}
function deal(t, e) {
  const p = P(), short = S.pro && e.w - S.week <= 3, [n, flat] = S.pro ? purse(t.kind, t.idx) : [0, false], main = bigFight(t) || t.kind === 'gp' || (t.idx != null && t.idx <= 5) || (S.pro && S.rank != null && S.rank <= 5);
  return { f: t.f, idx: t.idx, kind: t.kind, up: t.up, rival: t.rival, at: e.w, ev: e.ev, venue: e.venue, city: e.city, cap: e.cap, fl: e.fl, big: e.big, purse: Math.round(n * (t.rival ? 1.2 : 1) * (short ? 1.35 : 1) * (e.big && TR() === 3 && t.kind !== 'title' ? 1.1 : 1) * S.hype / 100) * 100, flat, main, short, color: S.pro ? p.c : t.kind === 'worlds' ? '#2f6fd6' : '#7d8a92', mat: S.pro ? p.n.toUpperCase() : t.kind === 'worlds' ? 'IMMAF' : 'AMATEUR MMA', ring: S.pro ? p.ring : 0, round: t.kind === 'worlds' ? 'Quarterfinal' : t.kind === 'gp' ? 'Semifinal' : undefined, stage: t.kind === 'worlds' ? 1 : t.kind === 'gp' ? 2 : undefined };
}
function choose(k, v) { S.sel[k] = v; S.counter = null; UI.said = ''; save(); keep(render); }
function ask() {
  const t = target(S.sel.who), list = shows(t && t.kind), e = list.find(x => x.w === S.sel.when); if (!t || !e || dateState(t, e)) return; const [p] = keen(t), x = Math.random();
  if (x < p) return accept(deal(t, e)); const later = list.find(y => y.w >= e.w + 4 && !dateState(t, y));
  if (x < p + (1 - p) * .45 && later && p > .2) { S.counter = { key: t.key, w: later.w }; UI.said = ''; } else { S.no[t.f.name] = S.week + 12; S.sel.who = null; UI.said = `${t.f.name} said no. ${pick(p < .35 ? ['Their manager wants someone ranked higher.', 'They say you have not earned it yet.'] : ['They are looking at another name.', 'They could not agree on money.', 'They want more time off.'])} Pick someone else.`; }
  save(); keep(render);
}
function takeCounter() { const t = target(S.counter.key), e = shows(t.kind).find(x => x.w === S.counter.w); S.counter = null; accept(deal(t, e)); }
function timeOff(w) { pass(w); S.form = clamp(S.form + (S.form < 0 ? w * .6 : 0), -7, 1); grow(w * .1); news(`Took ${w} weeks off.`); rollEvent(); S.counter = null; if (age() >= 42) S.over = true; UI.said = `${w} weeks later: rested and ready.`; save(); go('hub', 'fight'); }
function worldsFoe(stage) { const f = makeFighter(TIER[0][1] + 1 + stage * 2.6); f.w = ri(4, 9); f.l = ri(0, 2); return f; }

// ---- things that happen between fights. Each one is a choice ----
const EVENTS = {
  injury: { t: 'Injury in training', ok: () => S.week > 20, p: 1.3, mk: () => ({ part: pick(['knee', 'hand', 'shoulder', 'rib', 'foot']), cost: [250, 1800, 4500, 0][TR()], wk: ri(8, 18) }),
    s: a => `You hurt your ${a.part} in sparring. The doctor wants you out for ${a.wk} weeks.`,
    o: a => [[`Rest and rehab: ${a.wk} weeks, ${a.cost ? money(a.cost) : 'UFC insurance pays'}`, () => { S.cash -= a.cost; pass(a.wk); return `You took ${a.wk} weeks off and came back healthy.`; }], ['Train through it and fight hurt', () => { S.form -= 5; return `You are carrying a bad ${a.part} into the next one.`; }]] },
  sponsor: { t: 'Sponsor offer', ok: () => S.pro && TR() < 3 && !S.sponsor, p: 1.2, mk: () => ({ n: pick(SPONSORS), v: Math.round([0, 150, 2500][TR()] * rnd(.8, 1.8) / 50) * 50 }),
    s: a => `${a.n} wants its logo on your shorts: ${money(a.v)} a fight for four fights.`, o: a => [['Sign the deal', () => { S.sponsor = { n: a.n, v: a.v, left: 4 }; return `${a.n} is now your sponsor.`; }], ['Pass', () => 'You kept your shorts clean.']] },
  spar: { t: 'A champion needs sparring partners', ok: () => S.pro && age() < 34, p: 1, mk: () => ({ n: makeFighter(60).name }), s: a => `${a.n} is getting ready for a title fight and wants you in camp for four weeks.`,
    o: () => [['Go and learn', () => { pass(4); if (Math.random() < .2) { S.form -= 4; return 'Four hard weeks. You learned a lot and got banged up.'; } grow(1); return 'Four of the best training weeks of your life.'; }], ['Stay home', () => 'You kept to your own plan.']] },
  seminar: { t: 'Teach a seminar', ok: () => S.pro && S.rec.w >= 4, p: 1, mk: () => ({ v: Math.round([0, 350, 1500, 6000][TR()] * rnd(.8, 1.5) / 50) * 50 }), s: a => `A gym two hours away will pay ${money(a.v)} for a Saturday seminar.`, o: a => [['Teach it', () => { earn(a.v); return `Easy ${money(a.v)}, and forty new fans.`; }], ['Rest instead', () => { S.form += 1; return 'A weekend off did you good.'; }]] },
  loan: { t: 'A teammate is short on rent', ok: () => S.cash > 1500, p: .7, mk: () => ({ v: Math.round(Math.min(S.cash * .15, 8000) / 50) * 50 }), s: a => `Your training partner asks to borrow ${money(a.v)}.`, o: a => [['Help out', () => { if (Math.random() < .6) { S.form += 2; return 'Paid back in full, and they never miss one of your camps now.'; } S.cash -= a.v; return 'You never saw that money again.'; }], ['Say no', () => 'An awkward week in the gym, but it passed.']] },
  car: { t: 'Your ride died', ok: () => !S.own.includes('car') && !S.own.includes('sports') && S.cash < 40000, p: .9, mk: () => ({ v: ri(3, 9) * 100 }), s: a => `The engine quit on the way to training. Repair is ${money(a.v)}.`, o: a => [['Fix it', () => { S.cash -= a.v; return 'Back on the road.'; }], ['Take the bus', () => { S.form -= 1; return 'Two buses each way. You made most of the sessions.'; }]] },
  podcast: { t: 'Podcast invite', ok: () => S.pro && S.rec.w >= 3, p: 1, mk: () => ({}), s: () => `A big fight podcast wants an hour with you. They will ask about ${TR() > 1 ? 'the champion' : 'your next opponent'}.`, o: () => [['Say what you really think', () => { S.hype = Math.min(1.3, S.hype * 1.15); S.edge = 2; return 'The clip went everywhere. Your next purse is bigger, and your next opponent is angry.'; }], ['Keep it classy', () => 'Respectful, thoughtful, 900 views.']] },
  agent: { t: 'Two good offers for your time', ok: () => S.pro && S.streak >= 2, p: .8, mk: () => ({ v: Math.round([0, 600, 4000, 20000][TR()] * rnd(.8, 1.3) / 100) * 100 }), s: a => `An energy drink wants you for a two-day shoot. ${money(a.v)}, but it lands in the middle of camp.`, o: a => [['Take the money', () => { earn(a.v); S.form -= 2; return `${money(a.v)} in the bank, two sessions missed.`; }], ['Stay in camp', () => { S.form += 1; return 'Your coach nodded. That means a lot from him.'; }]] },
  family: { t: 'A big family day', ok: () => S.week > 30, p: .6, mk: () => ({}), s: () => 'Your sister is getting married in the middle of camp.', o: () => [['Be there', () => { S.form += Math.random() < .5 ? 2 : -1; return 'You danced until two. No regrets.'; }], ['Send a gift and train', () => { S.form += 1; S.cash -= 200; return 'She understood. Mostly.'; }]] },
  cinj: { t: 'Hurt in camp', ok: () => false, p: 0, mk: () => ({ part: pick(['knee', 'hand', 'rib', 'ankle', 'back']) }), s: a => `You hurt your ${a.part} in sparring, and fight night is close.`,
    o: () => [['Fight anyway', () => { S.form -= 4; return 'You told nobody outside the gym.'; }], ['Pull out of the fight', () => { const f = S.book.f; S.book = null; S.clear = S.week + 7; S.sel = { who: null, when: null }; return `You pulled out against ${f.name}. Doctors want seven weeks before you fight.`; }]] },
  cout: { t: 'Your opponent is out', ok: () => false, p: 0, mk: () => { const g = makeFighter(AK.reduce((t, k) => t + S.book.f.a[k], 0) / 8 - 3); g.w = S.book.f.w + ri(-3, 1); g.l = S.book.f.l + ri(0, 2); return { g, old: S.book.f.name }; }, s: a => `${a.old} is injured and off the card. ${a.g.name} (${a.g.w}-${a.g.l}, ${STYLES[a.g.style].n}) will step in.`,
    o: a => [[`Fight ${a.g.name}`, () => { Object.assign(S.book, { f: a.g, idx: null, rival: false, kind: S.book.kind === 'title' ? (S.rank === 0 ? 'title' : '') : S.book.kind, purse: Math.round(S.book.purse * 1.1 / 100) * 100 }); if (S.book.kind !== 'title') S.book.flat = false; return `New opponent: ${a.g.name}. The promotion added 10% for the trouble.`; }], ['Wait for a new date', () => { S.book = null; S.sel = { who: null, when: null }; return 'Fight off. Back to the matchmaker.'; }]] },
  doc: { t: 'A film crew wants in', ok: () => S.belts.some(b => b.p !== 'IMMAF World Gold') && TR() > 1, p: 1, mk: () => ({ v: TR() === 3 ? 120000 : 15000 }), s: a => `A streaming service will pay ${money(a.v)} to follow your whole camp.`, o: a => [['Let them film', () => { earn(a.v); S.form -= 2; S.hype = Math.min(1.3, S.hype * 1.1); return 'Cameras at breakfast. People love the show.'; }], ['No cameras', () => 'Just you, your team, and work.']] }
};
Object.assign(EVENTS, MORE);
function rollEvent() { S.ev = null; if (Math.random() > (S.pro ? .62 : .4)) return; const l = Object.keys(EVENTS).filter(k => k !== S.lastEv && !(S.seen || []).includes(k) && EVENTS[k].ok()); let r = rnd(l.reduce((t, k) => t + EVENTS[k].p, 0)); for (const k of l) if ((r -= EVENTS[k].p) <= 0) { S.ev = { k, a: EVENTS[k].mk() }; S.lastEv = k; S.seen = (S.seen || []).concat(k).slice(-9); return; } }
function answer(i) { const e = S.ev, t = EVENTS[e.k].o(e.a)[i][1](); S.ev = null; UI.said = t; news(t); if (age() >= 42 && !S.book) S.over = true; save(); render(); }
function earn(v) { S.cash += v * .7; S.earned += v; } // side money, 30% kept back for tax

// Hidden form: work and winning make you better, up to your own ceiling. Never shown as a number
function grow(x) { const old = age(), g = x * (1 + S.gym * .14) * JOBS[S.job][2] * (S.style === 'freestyle' ? 1.1 : 1) * (old > 32 ? .5 : 1) * [1.15, .93, .84][S.diff ?? 1], more = {}; for (const [k, t] of Object.entries(TEAM)) for (const q of t[2]) more[q] = (more[q] || 0) + lvl(k) * .11; if (S.book && S.book.trip != null) for (const q of TRIPS[S.book.trip][3]) more[q] = (more[q] || 0) + .55; for (const k of AK) S.a[k] = Math.max(S.a[k], Math.min(S.pot[k], S.a[k] + (102 - S.a[k]) / 100 * g * (1 + (more[k] || 0)))); }

// ---- contracts ----
function contracts() {
  const out = [], total = S.am.w + S.am.l + S.am.d, reg = C()[5].filter(id => !PROMOS[id].f || S.sex === 'f');
  if (!S.pro) { const ok = S.am.w >= 3 || total >= 6; for (const id of reg) out.push({ id, ok, why: 'Win 3 amateur fights first' }); return out; }
  const t = P().tier, r = S.rank ?? 99;
  if (t === 1) for (const id of reg) if (id !== S.promo) out.push({ id, ok: true });
  if (t < 3) for (const id of C()[6]) if (id !== S.promo) out.push({ id, ok: t === 2 || r <= 5 || (S.rec.w >= 9 && S.rec.w >= S.rec.l * 2.5), why: 'Break into the top 5, or get to 9 pro wins without many losses' });
  if (t === 3) for (const id of C()[6]) out.push({ id, ok: true });
  if (t < 3) {
    const direct = t === 2 && (r === 0 || (r <= 2 && S.rec.w >= 15 && S.major >= 4));
    out.push({ id: 'UFC', ok: direct, why: 'Win a major title, or reach its top 2 with 15 pro wins' });
    if (!direct) out.push({ dwcs: 1, ok: S.rec.w >= 8 && S.streak >= 4 && age() < 35, why: 'Needs 8 pro wins, a 4-fight win streak and to be under 35' });
  }
  return out;
}
function sign(id) {
  const first = !S.pro, was = S.rank === 0 ? P().n : null; if (first) S.streak = 0; S.pro = true; S.promo = id; S.rank = null; S.defs = 0; S.dbl = null; S.no = {}; S.prev = {};
  if (PROMOS[id].tier === 2 && S.rec.w >= 9) S.rank = 14;
  news(`${first ? 'Turned pro and signed' : 'Signed'} with ${PROMOS[id].full}${was ? `, giving up the ${was} belt` : ''}.`); refresh(); save(); go('hub', 'fight');
}
function contender() { const f = makeFighter(78), w = dwcsWeek(); f.w = ri(6, 11); f.l = ri(0, 2); accept({ f, at: w, ev: 'UFC Contender Series', venue: APEX[0], city: APEX[1], cap: APEX[2], fl: '🇺🇸', purse: 5000, kind: 'dwcs', main: true, color: PROMOS.UFC.c, mat: 'CONTENDER SERIES' }); }
function moveClass(d) { const n = WEIGHTS[S.sex][S.wc + d]; if (!n || S.book) return; const belt = S.rank === 0; S.wc += d; S.look.lb = n[1]; S.ros = {}; S.rank = S.pro && S.rank != null && S.rank < 6 ? 12 : null; S.defs = 0; S.dbl = null; S.rival = null; news(`Moved ${d > 0 ? 'up' : 'down'} to ${n[0].toLowerCase()}${belt ? ' and left the belt behind' : ''}.`); refresh(); save(); go('hub', 'fight'); }

// ---- booking and life choices ----
function accept(o) { S.book = o; if (o.kind === 'gp') S.gpd = Math.floor((S.week + hash(S.promo) % 40) / 70); o.cd = makeCard(o); if (S.pro) post(pick([`${o.f.name} vs ${S.name} at ${o.ev}?? Yes please`, `${o.ev} just got interesting`, `${S.name.split(' ').pop()} by ${pick(['knockout', 'decision', 'submission', 'violence'])}. Screenshot this`])); S.plan = 'even'; S.talk = 'calm'; S.camp = 'normal'; S.booked = S.week; UI.said = `${o.f.name} signed. ${date(o.at)} is official.`; news(`Booked: ${o.f.name}, ${o.ev}, ${date(o.at)}.`); save(); go('hub', 'fight'); }
const CAMP = { easy: ['Take it light', 'Heal up. Very little risk, a little less sharp.'], normal: ['Normal camp', 'A balance of hard rounds and rest.'], hard: ['Go hard', 'Sharper on the night, but you might get hurt.'] };
function setCamp(k) { S.camp = k; save(); keep(render); }
function runCamp() { // train up to fight week. Things can go wrong on the way
  const b = S.book, left = b.at - S.week, n = campNote(b.at);
  if (!b.trained) { b.trained = 1; S.form += n.v + { easy: -.6, normal: 0, hard: 1.3 }[S.camp] + (b.trip != null ? .5 : 0); S.fans = (S.fans || 120) * 1.004; if (S.camp === 'easy' && S.form < 0) S.form = Math.min(0, S.form + 2); grow(Math.min(left, 13) * .13 * { easy: .7, normal: 1, hard: 1.3 }[S.camp]);
    const bad = left >= 3 ? { easy: .02, normal: .07, hard: .17 }[S.camp] * (1 - lvl('phys') * .2) : 0, out = S.pro && left >= 4 && b.kind !== 'dwcs' ? .06 : 0, x = Math.random(); if (x < bad + out) { pass(Math.max(1, left - 2)); const k = x < bad ? 'cinj' : 'cout'; S.ev = { k, a: EVENTS[k].mk() }; UI.said = ''; save(); return go('hub', 'fight'); } }
  pass(b.at - S.week); UI.said = ''; save(); fightWeek();
}
function pullOut() { const f = S.book.f; S.no[f.name] = S.week + 30; S.book = null; S.sel = { who: null, when: null }; UI.said = `You pulled out against ${f.name}. They will remember that.`; news(UI.said); save(); render(); }
function setGym(i) { if (gymOk(i)) { S.gym = i; news(`New camp: ${GYM[i][0].toLowerCase()}.`); save(); render(); } }
function setJob(i) { S.job = i; news(i ? `Working: ${JOBS[i][0].toLowerCase()}.` : 'Quit the day job. All in on fighting.'); save(); render(); }
function setHome(i) { const h = HOMES[i], c = i > S.home ? h[2] : 0; if (S.cash >= c) { S.cash -= c; S.home = i; news(`Moved into: ${h[0].toLowerCase()}.`); save(); render(); } }
function buy(id) { const b = BUYS.find(x => x[0] === id); if (S.cash >= b[2] && !S.own.includes(id)) { S.cash -= b[2]; S.own.push(id); news(id === 'parents' ? 'Paid off the family home. Not a dry eye in the kitchen.' : `Bought: ${b[1].toLowerCase()}.`); save(); render(); } }

// ---- fight night ----
const card = (f, rec, glove) => ({ tech: f.tech, cutman: f.cutman || 0, ov: f.ov, name: f.name, short: f.short, flag: f.flag, style: f.style, a: f.a, plan: f.plan, rec, look: Object.assign({}, f.look, { glove }) });
const bigFight = b => ['title', 'double', 'interim', 'bmf', 'super'].includes(b.kind);
function fightOpt() { const b = S.book, five = bigFight(b) || (b.main && S.pro && TR() === 3 && b.kind !== 'dwcs'); return { rounds: five ? 5 : 3, mins: S.pro ? 5 : 3, wm: W8()[2], auto: [true, true] }; }
function fighters() {
  const b = S.book, bump = (a, d) => { const o = {}; for (const k of AK) o[k] = clamp(a[k] + d, 10, 99); return o; }, mine = clamp(S.form, -7, 4) , theirs = (S.talk === 'trash' ? 2 : 0) + (S.edge || 0) + (b.short ? -1.5 : 0) + (b.cut === 'easy' ? .5 : 0) + [-3, 0, 2.5][S.diff ?? 1];
  const me = { name: S.name, short: S.name.split(' ').pop(), flag: C()[1], style: S.style, a: bump(S.a, mine), look: S.look, plan: S.plan, tech: S.kit || [], cutman: lvl('cut'), ov: ovr(S) };
  return [card(me, recStr(S.pro ? S.rec : S.am), '#d63a2f'), card(Object.assign({}, b.f, { a: bump(b.f.a, theirs), tech: techOf(b.f), cutman: TR() > 1 ? 1 : 0, ov: ovr(b.f) }), `${b.f.w}-${b.f.l}`, '#2f6fd6')];
}
function walkout() {
  const b = S.book, [p, o] = fighters(); UI.scr = 'fight'; render();
  FX.open(new Fight(p, o, fightOpt()), { color: b.color, light: ['#f5c400', '#ffb81c', '#e8b400', '#d4af37', '#b99a5b'].includes(b.color), event: b.ev, venue: `${b.venue}, ${b.city.split(',')[0]}`, mat: b.mat, cap: b.cap, ring: b.ring, sex: S.sex, wt: S.wc, walk: S.pro, song: S.song || 'hiphop', osong: Object.keys(MUSIC.G)[hash(b.f.name) % 11], champ: ['title', 'double'].includes(b.kind) ? (S.rank === 0 ? 0 : 1) : null }, finishFight);
}
function simulate() { const [p, o] = fighters(); finishFight(simFight(p, o, Object.assign({ pace: 2.5 }, fightOpt()))); }

function payday(b, won, finish) { // every line of the check
  const L = [], add = (n, v) => { if (v) L.push([n, Math.round(v)]); }, tier = TR(), show = Math.round(b.purse * (S.talk === 'trash' && b.main ? 1.1 : 1));
  if (!S.pro) { add('Medicals and travel', -150); return L; }
  add(b.flat ? 'Fight purse' : 'Show money', show); if (won && !b.flat) add('Win bonus', show);
  if (b.miss === 'me') add('Missed weight: 20% fine', -show * .2); if (b.miss === 'opp') add('Opponent missed weight', show * .2);
  if (b.kind !== 'dwcs') {
    const potn = finish && won ? [0, .3, .3, .17][tier] : tier === 3 ? .04 : .03;
    if (Math.random() < potn + (S.talk === 'respect' ? .03 : 0)) { add(won && finish ? 'Performance of the Night' : 'Fight of the Night', [0, 500, 10000, 100000][tier]); S.bonus++; } else if (tier === 3 && won && finish) add('Finish bonus', 25000);
    add('Gear partner pay', gearPay(b)); if (tier === 3 && S.rank === 0 && bigFight(b) && b.kind !== 'interim') add('Share of pay-per-view', Math.min(1500000, S.fans * .12)); if (b.kind === 'gp' && b.stage === 3 && won) add('Grand Prix prize', [0, 10000, 200000][tier]);
  }
  if (S.sponsor && tier < 3) add(`Sponsor: ${S.sponsor.n}`, S.sponsor.v);
  const gross = L.reduce((t, x) => t + x[1], 0); S.earned += gross;
  const coach = gross * .1, mgr = S.rec.w >= 3 ? gross * .15 : 0; add('Coaches, 10%', -coach); add('Manager, 15%', -mgr); const rate = gross > 40000 ? .35 : gross > 8000 ? .28 : .15; add(`Tax, about ${rate * 100}%`, -(gross - coach - mgr) * rate); return L;
}
function finishFight(F) {
  const o = F.over, b = S.book, lb = bigFight(b) ? beltOf(b) : null, won = o.w === 0, draw = o.w < 0, notes = [], rec = S.pro ? S.rec : S.am, finish = o.type !== 'Decision' && !draw, old = S.rank, ko = o.type === 'KO' || o.type === 'TKO', tier = TR(), big = bigFight(b), spot = S.pro ? table().findIndex(x => x !== 'me' && x.name === b.f.name) : -1; if (S.pro) { b.idx = spot >= 0 ? spot : null; S.prev = {}; table().forEach((x, i) => S.prev[x === 'me' ? '@' : x.name] = i); }
  rec[won ? 'w' : draw ? 'd' : 'l']++; b.f[won ? 'l' : 'w']++; form(b.f); b.f.fm = (b.f.fm + (won ? 'L' : draw ? 'D' : 'W')).slice(-5); b.f.free = S.week + ri(8, 16); if (S.pro) { const q = roster(S.promo).find(x => x.name === b.f.name); if (q && q !== b.f) Object.assign(q, { w: b.f.w, l: b.f.l, fm: b.f.fm, free: b.f.free }); } if (S.pro) { if (won) S.fin[o.type === 'Submission' ? 'sub' : finish ? 'ko' : 'dec']++; if (S.promo === 'UFC') { S.ufc.n++; if (won) S.ufc.w++; } if (tier === 2 && won) S.major++; }
  S.streak = won ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak); S.skid = won || draw ? 0 : S.skid + 1;
  const ov0 = ovr(S); grow(won ? 3.9 : 2.3); if (!won && !draw && ko) { S.kos++; S.a.chin = Math.max(25, S.a.chin - 1.6); S.pot.chin = Math.max(40, S.pot.chin - 2); }
  if (age() >= 34) for (const k of ['speed', 'cardio', 'chin', 'power']) { S.a[k] = Math.max(30, S.a[k] - (age() - 33) * .5); S.pot[k] = Math.min(S.pot[k], S.a[k] + 2); }
  const pay = payday(b, won, finish), net = pay.reduce((t, x) => t + x[1], 0); S.cash += net; if (S.sponsor && S.pro && --S.sponsor.left <= 0) { news(`The deal with ${S.sponsor.n} is finished.`); S.sponsor = null; }
  if (b.miss === 'me') notes.push('You missed weight on short notice'); if (b.miss === 'opp') notes.push(`${b.f.short} missed weight and paid you for it`);
  if (ovr(S) !== ov0) notes.push(`Overall: ${ov0} to ${ovr(S)}`);
  // rankings
  if (b.strip) notes.push(b.strip);
  if (S.pro && b.kind !== 'dwcs' && b.kind !== 'double' && !SPECIAL.includes(b.kind)) {
    const ros = roster(S.promo);
    if (b.kind === 'title') {
      if (S.rank === 0) { if (won || draw) { S.defs++; const mb = S.belts.findLast(x => x.p === P().n); if (mb) mb.k = S.defs; S.maxDefs = Math.max(S.maxDefs, S.defs); notes.push(`Title defense number ${S.defs}`); } else { const k = ros.indexOf(b.f), q = k >= 0 ? k : ros.findIndex(x => x.name === b.f.name); if (q >= 0) ros.splice(q, 1); ros.unshift(b.f); ros.length = 16; S.rank = 1; S.defs = 0; S.dbl = null; notes.push(`You lost the ${P().n} title`); } }
      else if (won) { S.rank = 0; S.defs = 0; S.interim = false; S.belts.push({ p: P().n, c: P().c, d: date(), w: W8()[0] }); notes.push(`New ${P().n} ${W8()[0].toLowerCase()} champion!`); }
      else if (!draw) S.rank = Math.min(15, S.rank == null ? 6 : S.rank + 1);
    } else if (won) { if (b.idx != null && (S.rank == null || b.idx < S.rank)) S.rank = b.idx || 1; else if (S.rank == null && S.streak >= 2) S.rank = 15; else if (S.rank > 1 && S.streak >= 2) S.rank--; }
    else if (!draw && S.rank != null) { S.rank += b.idx != null && b.idx < S.rank ? 1 : ri(2, 4); if (S.rank > 15) S.rank = null; }
    if (b.kind === 'interim') { S.itm = 0; if (won) { S.interim = true; S.belts.push({ ...beltOf(b), d: date(), w: W8()[0], k: 0 }); notes.push(`You are the interim ${P().n} champion. The real one is next.`); } } else if (S.interim && !won && !draw) { S.interim = false; notes.push('Your interim belt goes with it'); }
    if (old !== S.rank) notes.push(`Ranking: ${rankTxt(old)} to ${rankTxt(S.rank)}`);
  }
  if (b.kind === 'double') { if (won) { const n = WEIGHTS[S.sex][b.up][0]; S.dbl = n; S.belts.push({ p: P().n, c: P().c, d: date(), w: n }); notes.push(`TWO-DIVISION CHAMPION: ${n.toUpperCase()} BELT WON`); } else notes.push('You keep your own belt'); }
  if (b.kind === 'bmf' || b.kind === 'super') { if (b.kind === 'bmf') S.bmf = won; else S.sup = S.week + 60; S.sf = {}; if (won) { S.belts.push({ ...beltOf(b), d: date(), w: W8()[0], k: 0 }); notes.push(b.kind === 'bmf' ? 'You are the baddest fighter alive. There is a belt to prove it.' : 'Champion of champions'); } }
  // rivals
  const close = o.type === 'Decision' && o.how === 'Split', was = S.rival && S.rival.f.name === b.f.name;
  if (S.pro) {
    if (won && S.lostTo.includes(b.f.name)) { S.avenged++; S.lostTo = S.lostTo.filter(n => n !== b.f.name); notes.push(`You got that one back against ${b.f.short}`); }
    if (!won && !draw) { if (!S.lostTo.includes(b.f.name)) S.lostTo.push(b.f.name); }
    if (was && won && !close) { S.rival = null; notes.push('Rivalry settled'); } else if (!was && b.kind !== 'dwcs' && (close || (!won && !draw) || S.talk === 'trash') && Math.random() < .7) { S.rival = { f: b.f, why: close ? 'That split decision settled nothing.' : won ? 'They still have plenty to say.' : 'You want this one back.' }; for (const k of AK) S.rival.f.a[k] = Math.min(99, S.rival.f.a[k] + 1); notes.push(`${b.f.short} is now your rival`); }
  }
  S.hist.unshift({ r: won ? 'W' : draw ? 'D' : 'L', o: b.f.name, fl: b.f.flag, how: o.type === 'Decision' ? `Decision (${o.how})` : draw ? 'Draw' : `${o.type} (${o.how})`, rd: o.round, tm: o.time, ev: b.ev + (b.round ? ` ${b.round}` : ''), vf: b.fl || flagOf(b.city), v: `${b.venue === 'Local hall' || b.venue === 'IMMAF Worlds' ? '' : b.venue + ', '}${b.city}`, d: date(), wk: S.week, t: big, am: !S.pro, net });
  news(`${won ? 'Beat' : draw ? 'Drew with' : 'Lost to'} ${b.f.name} at ${b.ev}.`);
  let next = null;
  if (b.kind === 'gp') { if (won && b.stage < 3) { const f = specialFoe('g'); S.sf = {}; const h = specialFoe('g'); next = Object.assign({}, b, { f: h === f ? makeFighter(70) : h, stage: 3, round: 'Final', cd: null }); notes.push('You are in the final, later tonight'); } else if (won) { S.belts.push({ p: 'Grand Prix', c: spec.gp[1], d: date(), w: W8()[0], k: 0 }); notes.push('GRAND PRIX WINNER'); } else notes.push('Out of the Grand Prix'); }
  if (b.kind === 'worlds') {
    if (won && b.stage < 3) { next = Object.assign({}, b, { f: worldsFoe(b.stage + 1), stage: b.stage + 1, round: ['', '', 'Semifinal', 'Final'][b.stage + 1] }); notes.push(`Through to the ${next.round.toLowerCase()}`); }
    else { S.worlds = won ? 2 : 1; if (won) { S.belts.push({ p: 'IMMAF World Gold', c: '#2f6fd6', d: date(), w: W8()[0] }); notes.push('AMATEUR WORLD CHAMPION. Every promotion is watching.'); } else notes.push(b.stage === 3 ? 'World Championships silver medal' : `Out in the ${b.round.toLowerCase()}`); }
  }
  if (b.kind === 'dwcs') { if (won && (finish || Math.random() < .6)) { S.promo = 'UFC'; S.rank = null; S.defs = 0; S.rival = null; notes.push('YOU EARNED A UFC CONTRACT'); news('Earned a UFC contract on the Contender Series.'); } else notes.push(won ? 'You won, but no contract this time. Finishes get contracts.' : 'No contract tonight'); }
  if (S.pro && P().tier > 1 && S.skid >= 3) { const x = P().n; S.promo = C()[5][0]; S.rank = 8; S.skid = 0; S.rival = null; notes.push(`${x} released you after three losses in a row. ${P().n} has signed you.`); news(`Released by ${x}, back in ${P().n}.`); }
  S.hype = 1; S.form = 0; S.edge = 0; if (S.talk === 'trash' && won) S.hype = 1.08;
  if (won && finish && o.round === 1 && Math.random() < .3) { S.hype = Math.min(1.3, S.hype * 1.12); notes.push('The clip went viral. Your next purse goes up.'); }
  // medical hold, the way athletic commissions do it: about 60 days for a knockout, 30 for a stoppage, a week or more otherwise
  S.lastW = S.week; const rough = F.f[0].hp.h < 45 || F.f[0].hp.l < 40 || F.f[0].cut > 1; S.wear = S.pro ? 2 + o.round + (rough ? 1.5 : 0) : 0; const hold = !won && o.type === 'KO' ? 9 : !won && o.type === 'TKO' ? 5 : rough ? 6 : o.type === 'Decision' ? 3 : 1; if (!next) { S.clear = S.week + hold; if (hold >= 5) notes.push(`Medical hold: ${{ 9: '60 days after a knockout', 5: '30 days after a stoppage', 6: '45 days, you took damage' }[hold]}`); }
  const fg = [20, 420, 7000, 52000][tier] * (won ? 1 : .25) * (finish ? 1.6 : 1) * (big ? 3 : 1) * (S.talk === 'trash' ? 1.3 : 1) * rnd(.6, 1.5), f0 = S.fans || 120; addFans(fg + (won ? f0 * .03 : -f0 * .02)); if (S.fans > f0 * 1.04) notes.push(`${fmt(S.fans - f0)} new followers`); if (S.pro) buzz(b, o, won, draw);
  if (big || b.rival || b.kind === 'gp') { const w0 = S.week; S.wall = S.wall || []; const pd = POSTER.data(Object.assign({}, b, { at: w0 })); pd.r = won ? 'W' : draw ? 'D' : 'L'; S.wall.unshift(pd); S.wall.length = Math.min(S.wall.length, 10); }
  if (S.pro && tier) { const sec = o.time.split(':').reduce((t, x) => t * 60 + +x, 0) + (o.round - 1) * 300, bk = [won && finish && record('fast', sec), record('wins', S.rec.w), record('run', S.streak), record('defs', S.defs), record('belts', S.belts.length), record('purse', Math.round(net)), S.belts.some(x => x.p !== 'IMMAF World Gold') && record('young', age()), record('fans', Math.round(S.fans))]; if (bk.some(Boolean)) notes.push('A new all-time record goes in the book'); }
  if (b.cd) settleCard(b.cd, o);
  UI.res = { belt: won && b.kind === 'title' ? S.belts.findLast(x => x.p === P().n) : won && (big || ['worlds', 'gp'].includes(b.kind)) && !next ? S.belts.at(-1) : null, lbelt: lb && !b.strip ? { ...lb, w: W8()[0] } : null, o, b, won, draw, notes, pay, net, next: !!next, call: won && S.pro && !next && b.kind !== 'dwcs' && S.rank !== 0 ? callouts() : [] };
  S.call = null; if (next) { S.book = next; if (next.kind === 'gp') { S.form = -1.5; } } else { S.book = null; pass(1); rollEvent(); refresh(); } UI.said = ''; UI.fight = F.rds ? { s: F.f.map(f => f.s) } : null;
  const done = goals().filter(g => g[2] && !(S.got || []).includes(g[0])); S.got = (S.got || []).concat(done.map(g => g[0])); UI.res.goals = done.map(g => g[1]);
  if (age() >= 42) S.over = true; save(); go('result');
}
function callouts() { const t = table(), r = S.rank, o = []; const put = (i, n) => { if (i != null && i >= 0 && t[i] && t[i] !== 'me' && !o.some(x => x[0] === i)) o.push([i, `${n}: ${t[i].name}`]); }; if (r != null && r <= 8) put(0, 'The champion'); put(r == null ? 15 : Math.max(1, r - 1), 'Next in line'); put(r == null ? 10 : Math.max(1, r - 4), 'A big jump'); return o; }
function callOut(i) { const f = table()[i]; S.call = f.name; S.sel.who = 'r' + i; news(`Called out ${f.name} on the microphone.`); save(); go('hub', 'fight'); }
function churn(ros) { // other fighters fight too
  for (let i = 2; i < ros.length; i++) if (Math.random() < .2) { const u = ros[i], d = ros[i - 1]; if (S.book && [u.name, d.name].includes(S.book.f.name)) continue; ros[i - 1] = u; ros[i] = d; u.w++; d.l++; u.fm = (form(u) + 'W').slice(-5); d.fm = (form(d) + 'L').slice(-5); u.free = S.week + ri(5, 12); d.free = S.week + ri(7, 15); }
  if (S.rank !== 0 && Math.random() < .14 && !(S.book && [ros[0].name, ros[1].name].includes(S.book.f.name))) { [ros[0], ros[1]] = [ros[1], ros[0]]; ros[0].w++; ros[1].l++; news(`${ros[0].name} is the new ${P().n} champion.`); }
  if (Math.random() < .35) { const t = TIER[TR()], g = makeFighter(t[0] + rnd(2, (t[1] - t[0]) * .6)); g.w = ri(6, 14); g.l = ri(0, 2); if (!S.book || ros.at(-1).name !== S.book.f.name) ros[ros.length - 1] = g; }
  if (Math.random() < .12) { const t = TIER[TR()], i = ri(1, 6), g = makeFighter(t[1] - i * (t[1] - t[0]) / 22); if (S.book && S.book.f.name === ros[i].name) return; g.w = ri(9, 17); g.l = ri(0, 2); news(`${ros[i].name} left the division. ${g.name} steps in.`); ros[i] = g; } // retirements keep it moving
}
const goals = () => { const b = S.belts, has = t => b.some(x => Object.values(PROMOS).some(p => p.n === x.p && p.tier === t)); return [
  ['a', 'Win your first amateur fight', S.am.w > 0], ['b', 'Amateur world champion', S.worlds === 2], ['c', 'First pro win', S.rec.w > 0], ['d', 'Win a regional belt', has(1)], ['e', 'Five wins in a row', S.best >= 5], ['f', 'Fight in a major promotion', TR() >= 2 || S.major > 0 || S.ufc.n > 0], ['g', 'Win a major belt', has(2)], ['h', 'Get a UFC contract', S.promo === 'UFC' || S.ufc.n > 0], ['i', 'Beat someone who beat you', S.avenged > 0], ['j', 'Five bonus checks', S.bonus >= 5], ['k', 'Earn $1,000,000', S.earned >= 1e6], ['l', 'Pay off the family home', S.own.includes('parents')], ['m', 'Win the UFC belt', has(3)], ['n', 'Defend a belt three times', S.maxDefs >= 3], ['o', 'Two-division champion', !!S.dbl || (S.got || []).includes('o')], ['p', '25 pro wins', S.rec.w >= 25], ['q', 'Win a Grand Prix', b.some(x => x.p === 'Grand Prix')], ['r', 'Win the Baddest Alive belt', b.some(x => x.p === 'Baddest Alive')], ['s', 'Beat another promotion’s champion', b.some(x => x.p === 'Champion vs Champion')], ['t', 'Win an interim belt', b.some(x => / Interim$/.test(x.p))], ['u', 'Learn four weapons', (S.tech || []).length >= 4], ['v', 'Learn ten weapons', (S.tech || []).length >= 10], ['w', 'Finish someone in under a minute', S.hist.some(h => h.r === 'W' && h.rd === 1 && /^0:/.test(h.tm) && !/Dec/.test(h.how))], ['x', 'Ten wins in a row', S.best >= 10], ['y', '100,000 followers', S.fans >= 1e5], ['z', 'One million followers', S.fans >= 1e6], ['aa', 'Fighter of the Year', (S.cups || []).some(c => c.t === 'Fighter of the Year')], ['ab', 'Win any year-end award', (S.cups || []).length > 0], ['ac', 'Ten knockouts', S.fin.ko >= 10], ['ad', 'Ten submissions', S.fin.sub >= 10], ['ae', 'Fight in five countries', new Set(S.hist.map(h => h.vf)).size >= 5], ['af', 'Fight in ten countries', new Set(S.hist.map(h => h.vf)).size >= 10], ['ag', 'Get married', !!(S.fam && S.fam.p && S.fam.p.st === 'Married')], ['ah', 'Become a parent', !!(S.fam && S.fam.k.length)], ['ai', 'Earn $10,000,000', S.earned >= 1e7], ['aj', 'Hire a full team', Object.keys(S.team || {}).length >= 8], ['ak', 'Defend a belt five times', S.maxDefs >= 5], ['al', 'Number one pound for pound', myP4P() === 0]]; };
const legacy = () => { const ufc = S.belts.filter(b => b.p === 'UFC').length, maj = S.belts.filter(b => Object.values(PROMOS).some(p => p.n === b.p && p.tier === 2)).length; return ufc && (S.maxDefs >= 3 || ufc > 1) ? 'All-time great' : ufc ? 'Hall of Famer' : maj ? 'World-class champion' : S.ufc.n >= 5 ? 'UFC veteran' : S.belts.length ? 'Regional legend' : S.rec.w >= 12 ? 'Respected veteran' : 'Made the walk'; };
function retire() { S.over = true; save(); go('retire'); }

// ===== SCREENS =====
function render() {
  document.body.className = UI.scr === 'fight' ? 'fighting' : ''; document.getElementById('fight').hidden = UI.scr !== 'fight'; document.body.style.setProperty('--pc', S && UI.scr !== 'title' && P() ? P().c : '#7d8a92');
  app.innerHTML = UI.scr === 'fight' ? '' : ({ title, make, hub, weigh, tape, result, retire: retireScr }[UI.scr])(); ART.paint();
}
const pips = s => `<span class="pips" role="img" aria-label="Last fights: ${s ? s.split('').join(' ') : 'none'}">${(s || '').split('').map(x => `<i class="${x}"></i>`).join('')}</span>`;
const place = o => `${o.fl || flagOf(o.city)} ${o.venue === 'IMMAF Worlds' || o.venue === 'Local hall' ? '' : o.venue + ', '}${o.city}`;
const posTxt = t => t.kind === 'am' || t.kind === 'worlds' ? 'Amateur' : t.kind === 'double' ? 'Champ' : t.idx === 0 ? 'Champ' : t.idx != null ? '#' + t.idx : 'Unranked';
function title() {
  const h = hall(), L = [0, 1, 2].map(peek);
  return `<section class="title"><canvas class="bg" data-art="title"></canvas><h1>Undercard</h1><p>Nobody starts in the main event. Pick a style, pick a flag, and fight your way from a local hall to the biggest arenas on earth.</p>
  <div class="slots">${L.map((s, i) => s && s.look ? `<div class="sl"><button onclick="slot(${i})"><canvas class="bust" data-art="bust:s${i}"></canvas><span><b>${esc(s.name)}</b>${recStr(s.pro ? s.rec : s.am)}${s.pro ? `, ${PROMOS[s.promo].n}` : ', amateur'}<i>${s.over ? 'Retired' : 'Continue'}</i></span></button><button class="lnk" onclick="wipe(${i},this)">Delete</button></div>` : `<div class="sl"><button class="new" onclick="slot(${i})"><span><b>New career</b>Empty slot</span></button></div>`).join('')}</div>${h.length ? `<div class="hall"><h2>Hall of past careers</h2>${h.slice(0, 4).map((x, i) => `<div><canvas class="bust" data-art="bust:h${i}"></canvas><p><b>${esc(x.name)}</b> ${x.rec}<br>${x.t}</p></div>`).join('')}</div>` : ''}<small>A fan-made game, not connected to any promotion. All fighters and belt designs are made up.</small></section>`;
}
// In-game pickers: every option is a tile you can see, no dropdown menus
function set(k, v) {
  const c = UI.cr; if (k === 'marks') c.marks = c.marks.includes(v) ? c.marks.filter(x => x !== v) : c.marks.concat(v); else c[k] = v;
  if (k === 'style') c.rt = null; if (k === 'sex') { c.hs = v === 'f' ? 'pony' : 'spiky'; c.wc = 1; c.beard = v === 'f' ? 'none' : 'stubble'; } if (k === 'c1' && c.c2 === v) c.c2 = v ? 0 : 1; render(); document.querySelector(`[data-k="${k}-${v}"]`)?.focus({ preventScroll: true });
}
function shuffle() { const c = UI.cr, n = NAMES[COUNTRIES[c.ci][2]], l = randLook(c.sex, 155, ri(...n[3]), COUNTRIES[c.ci][2]); Object.assign(c, l, { sex: c.sex, c1: SHORTS.indexOf(l.c1), c2: SHORTS.indexOf(l.c2), g: GLOVES.indexOf(l.g) }); if (!c.name.trim()) c.name = `${pick(n[c.sex === 'f' ? 1 : 0].split(' '))} ${pick(n[2].split(' ')).replace('_', ' ')}`; render(); }
const on = (k, v) => k === 'marks' ? UI.cr.marks.includes(v) : UI.cr[k] === v;
const tile = (k, v, html, extra = '') => `<button type="button" data-k="${k}-${v}" aria-pressed="${on(k, v)}" class="${on(k, v) ? 'on' : ''}" onclick="set('${k}',${typeof v === 'number' ? v : `'${v}'`})" ${extra}>${html}</button>`;
const chips = (n, k, o) => `<div><label>${n}</label><div class="chips">${(Array.isArray(o) ? o.map((t, i) => [i, t]) : Object.entries(o)).map(([q, t]) => tile(k, q, t)).join('')}</div></div>`;
const dots = (n, k, o, col) => `<div><label>${n}</label><div class="sw">${(Array.isArray(o) ? o.map((t, i) => [i, `${n} ${i + 1}`]) : Object.entries(o)).map(([q, t]) => tile(k, q, '', `aria-label="${t}" title="${t}" style="background:${Array.isArray(o) ? o[q] : col[q]}"`)).join('')}</div></div>`;
let wordT; function words(v) { UI.cr.words = v; clearTimeout(wordT); wordT = setTimeout(() => ART.paint(), 350); }
function lookTab() {
  const c = UI.cr, f = c.sex === 'f', q = { body: () => dots('Skin', 'skin', PARTS.skin, SKINC) + chips('Face', 'face', PARTS.face) + chips('Eye shape', 'lid', PARTS.lid) + dots('Eye color', 'eyes', PARTS.eyes, EYEC) + chips('Build', 'build', PARTS.build) + chips('Height for your weight', 'tall', PARTS.tall),
    hair: () => chips('Hairstyle', 'hs', f ? PARTS.hsf : PARTS.hs) + dots('Hair color', 'hcol', PARTS.hcol, HAIRC) + (f ? '' : chips('Facial hair', 'beard', PARTS.beard)),
    ink: () => chips('Left arm', 'ar', PARTS.arm) + chips('Right arm', 'al', PARTS.arm) + (f ? '' : chips('Chest', 'chest', PARTS.chest) + (c.chest === 'words' ? `<div><label for="wd">Chest tattoo words</label><input id="wd" maxlength="14" value="${esc(c.words)}" placeholder="Fearless" oninput="words(this.value)"></div>` : '')) + chips('Scars and marks, pick any', 'marks', Object.fromEntries(Object.entries(PARTS.marks).filter(([k]) => !(f && k === 'hair')))),
    gear: () => chips('Shorts design', 'pat', PARTS.pat) + dots('Main color', 'c1', SHORTS) + dots('Second color', 'c2', SHORTS) + dots('Gloves', 'g', GLOVES) };
  return `<div class="chips tabs">${[['body', 'Face and body'], ['hair', 'Hair'], ['ink', 'Tattoos and scars'], ['gear', 'Fight gear']].map(([k, n]) => `<button type="button" class="${UI.look === k ? 'on' : ''}" onclick="UI.look='${k}';render()">${n}</button>`).join('')}</div><div class="custom">${q[UI.look]()}</div>`;
}
function make() {
  const c = UI.cr, wl = WEIGHTS[c.sex]; c.wc = Math.min(c.wc, wl.length - 1); const st = STYLES[c.style], ct = COUNTRIES[c.ci], reg = ct[5].filter(x => !PROMOS[x].f || c.sex === 'f');
  return `<section class="wrap wide"><h1 class="pg">Create your fighter</h1><div class="maker"><aside><canvas class="preview" data-art="create"></canvas>
  <div class="under"><div><h3>${st.fl} ${st.n}</h3><p>${st.d}</p><p class="gold">${st.perk}</p></div><button class="btn alt sm" onclick="shuffle()">Surprise me</button></div>
  ${UI.heir ? `<p class="gold">Trained by ${esc(UI.heir.by)}</p>` : ''}<label class="gap">How hard should it be?</label><div class="chips dif">${['Relaxed', 'Realistic', 'Brutal'].map((n, i) => tile('diff', i, n)).join('')}</div><button class="btn wide" onclick="create()">Start as an amateur</button><p id="err" class="err"></p></aside><div class="mat">
  <div class="split"><div><label for="nm">Name</label><input id="nm" maxlength="22" value="${esc(c.name)}" placeholder="First and last" autocomplete="off" oninput="UI.cr.name=this.value"></div><div><label for="nk">Nickname <span>(optional)</span></label><input id="nk" maxlength="20" value="${esc(c.nick)}" autocomplete="off" oninput="UI.cr.nick=this.value"></div></div>
  <h2>Division and weight</h2><div class="chips">${tile('sex', 'm', 'Men')}${tile('sex', 'f', 'Women')}</div><div class="chips">${wl.map((w, i) => tile('wc', i, `${w[0]}<small>${w[1]} lb</small>`)).join('')}</div>
  <h2>Your look</h2>${lookTab()}
  <h2>Fighting style</h2><div class="styles">${Object.entries(STYLES).map(([k, s]) => tile('style', k, `<b>${s.fl}</b><span>${s.n}</span>`)).join('')}</div>
  <h2>Ratings</h2><p class="lead">Your style sets these. Drag them to build your own fighter. They go up as you train and fight.</p>${rater()}
  <h2>Starting country</h2><div class="lands">${COUNTRIES.map((x, i) => tile('ci', i, `<b>${x[1]}</b><span>${x[0]}</span>`)).join('')}</div>
  <p class="hint">You start in ${ct[4]}. First pro options: ${reg.map(x => PROMOS[x].n).join(', ')}. Later: ${ct[6].map(x => PROMOS[x].n).join(', ')}, then the UFC.</p></div></div></section>`;
}
function head() {
  const p = P(), r = S.pro ? S.rec : S.am, up = contracts().some(c => c.ok && (!S.pro || c.dwcs || PROMOS[c.id].tier > TR()));
  return `<header style="--pc:${p ? p.c : '#7d8a92'}"><canvas class="bust" data-art="bust:me"></canvas><div class="who"><h1>${esc(S.name)}</h1><p>${C()[1]} ${S.nick ? `“${esc(S.nick)}”, ` : ''}${S.nick ? W8()[0].toLowerCase() : W8()[0]}, ${STYLES[S.style].n}, age ${age()}</p>${pips(myForm())}</div><div class="rec"><b>${recStr(r)}</b><span>${S.pro ? 'Pro record' : 'Amateur record'}</span></div><dl><div><dt>Overall</dt><dd>${ovr(S)}</dd></div><div><dt>${p ? p.n : 'Level'}</dt><dd class="${S.rank === 0 ? 'gold' : ''}">${p ? rankTxt(S.rank) : 'Amateur'}</dd></div><div><dt>In a row</dt><dd>${S.streak}</dd></div><div><dt>Bank</dt><dd class="${S.cash < 0 ? 'neg' : ''}">${money(S.cash)}</dd></div><div><dt>Fans</dt><dd>${fmt(S.fans || 120)}</dd></div></dl></header>
  <nav>${[['fight', S.book ? 'Next fight' : 'Matchmaking'], ['ranks', 'Rankings'], ['team', 'Team'], ['world', 'World'], ['contracts', S.pro ? 'Contracts' : 'Turn pro'], ['life', 'Money and life'], ['record', 'Trophy room']].map(([k, n]) => `<button class="${UI.tab === k ? 'on' : ''}" onclick="go('hub','${k}')">${n}${(k === 'contracts' && up) || (k === 'fight' && (S.ev || S.award)) || (k === 'team' && !S.learn && S.week > 6 && (S.tech || []).length < 19) ? '<i></i>' : ''}</button>`).join('')}<time>${date()}</time></nav>`;
}
function hub() { if (S.over) return retireScr(); return head() + `<section class="wrap">${{ fight: fightTab, contracts: contractTab, team: teamTab, world: worldTab, ranks: rankTab, life: lifeTab, record: recordTab }[UI.tab]()}</section>`; }
const eventCard = () => { const e = EVENTS[S.ev.k]; return `<article class="mat event"><h2>${e.t}</h2><p>${esc(e.s(S.ev.a))}</p><div class="row">${e.o(S.ev.a).map((o, i) => `<button class="btn ${i ? 'alt' : ''}" onclick="answer(${i})">${esc(o[0])}</button>`).join('')}</div></article>`; };
function fightTab() { return `<div class="main"><div>${UI.said ? `<p class="said">${esc(UI.said)}</p>` : ''}${S.award ? awardCard() : S.ev ? eventCard() : S.book ? campTab() : matchTab()}</div>${side()}</div>`; }

function matchTab() {
  const ks = suggested(), sel = S.sel.who, t = target(sel), list = shows(t && t.kind), e = list.find(x => x.w === S.sel.when);
  const foes = ks.map(k => { const x = target(k), [p, why] = keen(x), f = x.f; return `<button class="foe ${sel === k ? 'on' : ''}" aria-pressed="${sel === k}" ${p ? '' : 'disabled'} onclick="choose('who','${k}')"><canvas data-art="bust:t${k}"></canvas><b class="pos ${x.idx === 0 || x.kind === 'double' ? 'g' : ''}">${posTxt(x)}</b><b class="ov" title="Overall">${ovr(f)}</b><span class="nm">${f.flag} ${esc(f.name)}</span><span class="rc">${f.w}-${f.l} ${pips(form(f))}</span><span class="st">${STYLES[f.style].n}</span>${x.rival || x.tag ? `<span class="tg">${x.rival ? 'Your rival' : ''}${x.rival && x.tag ? ', ' : ''}${x.tag ? x.rival ? x.tag.toLowerCase() : x.tag : ''}</span>` : ''}<span class="md">${x.kind === 'am' || x.kind === 'worlds' ? '' : why || mood(p)}</span></button>`; }).join('');
  const cal = list.map(x => { const d = new Date(2027, 0, 9 + x.w * 7), no = dateState(t, x), n = campNote(x.w); return `<button class="day ${x.big ? 'big' : ''} ${S.sel.when === x.w ? 'on' : ''}" aria-pressed="${S.sel.when === x.w}" ${no ? 'disabled' : ''} onclick="choose('when',${x.w})"><b><small>${d.toLocaleDateString('en-US', { month: 'short' })}</small>${d.getDate()}</b><span class="en">${x.ev}</span><span>${x.fl} ${x.city}</span><span class="cn ${no ? '' : n.cls}">${no || `${n.c} week${n.c > 1 ? 's' : ''}. ${n.t}`}</span></button>`; }).join('');
  const d = t && e && !dateState(t, e) ? deal(t, e) : null, ct = S.counter && target(S.counter.key), ce = ct && shows(ct.kind).find(x => x.w === S.counter.w);
  return `${ct ? `<article class="mat event"><h2>${esc(ct.f.name)} wants a different date</h2><p>They will fight you on ${date(ce.w)} at ${ce.ev}, ${place(ce)}. That gives you ${ce.w - S.week} weeks.</p><div class="row"><button class="btn" onclick="takeCounter()">Agree to ${date(ce.w)}</button><button class="btn alt" onclick="S.counter=null;save();keep(render)">No deal</button></div></article>` : ''}
  <section class="mat"><h2>Who do you want?</h2><p class="lead">${S.pro ? `Pick from the matchmaker’s list, or <button class="lnk" onclick="go('hub','ranks')">call for anyone in the rankings</button>. They can say no.` : 'Everyone at this level says yes. Win three and you can turn pro.'}</p><div class="foes">${foes}</div></section>
  <section class="mat"><h2>When do you want to fight?</h2><p class="lead">${S.clear > S.week + 1 ? `Doctors have cleared you to fight from ${date(S.clear)}. ` : ''}Eight to thirteen weeks is a full camp. Less than that and you walk in undercooked.</p><div class="cal">${cal}</div></section>
  <section class="deal ${d ? 'on' : ''}">${d ? `<div><h2>${esc(S.name)} vs ${esc(d.f.name)}</h2><p>${d.ev}, ${date(d.at)}. ${place(d)}</p></div><div class="pay2"><b>${d.purse ? money(d.purse) : 'No pay'}</b><span>${d.purse ? (d.flat ? 'flat fee' : `plus ${money(d.purse)} if you win`) : 'amateur bout'}</span></div><button class="btn" onclick="ask()">${S.pro ? 'Send the offer' : 'Take the fight'}</button>` : `<p>${!t ? 'Pick an opponent' : 'Now pick a date'} to see the deal.</p>`}</section>
  <div class="off"><span>Not ready?</span>${[4, 8, 12].map(w => `<button class="btn alt sm" onclick="timeOff(${w})">Take ${w} weeks off</button>`).join('')}</div>`;
}
function side() {
  const n = perWeek(); return `<aside><h2>Next step</h2><p class="gold">${nextStep()}</p><h2>Your ratings</h2>${bars(S)}<h2>This week</h2><p>${GYM[S.gym][0]}<br>${JOBS[S.job][0]}${S.learn ? `<br>Learning the ${TECH[S.learn.id][0].toLowerCase()}` : ''}<br><b class="${n < 0 ? 'neg' : 'pos'}">${n < 0 ? '' : '+'}${money(n)} a week</b></p>${S.clear > S.week + 1 ? `<h2>Medical hold</h2><p>Cleared to fight ${date(S.clear)}</p>` : ''}${S.pro && healed() > S.week ? `<h2>Recovery</h2><p>Fully healed by ${date(healed())}. You can fight sooner, but you will feel it.</p>` : ''}${S.form <= -3 ? '<h2>Fitness</h2><p>Banged up. Time off or an easy camp would help.</p>' : ''}${S.rival ? `<h2>Rival</h2><p>${S.rival.f.flag} ${esc(S.rival.f.name)}, ${S.rival.f.w}-${S.rival.f.l}<br>${S.rival.why}</p>` : ''}<h2>News</h2><ul class="news">${S.news.slice(0, 6).map(x => `<li><time>${x.d}</time>${esc(x.t)}</li>`).join('')}</ul></aside>`;
}
function campTab() {
  const b = S.book, f = b.f, left = b.at - S.week, tot = Math.max(1, b.at - (S.booked ?? S.week)), n = campNote(b.at);
  return `<section class="mat bout"><figure class="poster"><canvas data-art="poster:book" role="img" aria-label="Fight poster"></canvas><button class="lnk" onclick="POSTER.save(-1)">Save this poster</button></figure><p class="when">${date(b.at)}</p><h2 class="evn">${b.ev}</h2><p>${place(b)}</p><div class="vsr"><div><canvas data-art="bust:me"></canvas><h3>${esc(S.name)}</h3><p>${recStr(S.pro ? S.rec : S.am)}, ${ovr(S)} overall</p></div><b>vs</b><div><canvas data-art="bust:book"></canvas><h3>${esc(f.name)}</h3><p>${f.w}-${f.l}, ${ovr(f)} overall</p></div></div>
  <p class="stk">${SPECIAL.includes(b.kind) ? `For the ${spec[b.kind][0]} title${b.kind === 'gp' ? '. Two fights, one night' : ''}` : bigFight(b) ? `For the ${b.kind === 'interim' ? 'interim ' : ''}${P().n} ${b.kind === 'double' ? WEIGHTS[S.sex][b.up][0].toLowerCase() : W8()[0].toLowerCase()} title` : b.round || (b.kind === 'dwcs' ? 'Win and you could earn a UFC contract' : b.rival ? 'Rivalry fight' : b.main ? 'Main card' : 'Undercard')}${b.purse ? `. ${money(b.purse)}${b.flat ? ' flat' : ' to show, the same again to win'}` : ''}</p>
  ${left > 0 ? `<h2>Your camp</h2><div class="wk" role="img" aria-label="${left} weeks to go">${Array.from({ length: Math.min(tot, 40) }, (_, i) => `<i class="${i < tot - left ? 'dn' : i === tot - 1 ? 'fn' : ''}"></i>`).join('')}</div><p class="lead">${left} week${left > 1 ? 's' : ''} to go. ${n.t}.</p>${b.trained ? '' : `<div class="plans">${Object.entries(CAMP).map(([k, c]) => `<button class="${S.camp === k ? 'on' : ''}" aria-pressed="${S.camp === k}" onclick="setCamp('${k}')">${c[0]}</button>`).join('')}</div><p class="why">${CAMP[S.camp][1]}</p>${left >= 5 ? `<h2>Train somewhere new?</h2><div class="trips"><button class="${b.trip == null ? 'on' : ''}" onclick="trip(-1)"><b>🏠 Stay home</b><span>Free</span></button>${TRIPS.map((t, i) => `<button class="${b.trip === i ? 'on' : ''}" aria-pressed="${b.trip === i}" ${S.cash < t[4] && b.trip !== i ? 'disabled' : ''} onclick="trip(${i})"><b>${t[0]} ${t[1]}</b><span>${t[2]}, ${money(t[4])}</span></button>`).join('')}</div>` : ''}`}<div class="row"><button class="btn" onclick="runCamp()">${b.trained ? 'Finish camp' : 'Train and go to fight night'}</button>${b.kind === 'worlds' || b.kind === 'am' ? '' : '<button class="btn alt" onclick="pullOut()">Pull out</button>'}</div>` : `<div class="row"><button class="btn" onclick="fightWeek()">Go to fight week</button></div>`}</section>${b.cd ? `<section class="mat"><h2>The fight card</h2>${cardList(b.cd)}</section>` : ''}`;
}
function rankTab() {
  if (!S.pro) return '<section class="mat"><h2>Rankings</h2><p class="lead">Amateurs are not ranked. Win three bouts, then turn pro to get on a ladder.</p></section>';
  const t = table(), ch = t[0], me = ch === 'me', cf = me ? null : ch, sel = UI.prof != null && t[UI.prof] && t[UI.prof] !== 'me' ? UI.prof : null;
  const mv = (nm, i) => { const p = S.prev[nm]; return p == null ? (Object.keys(S.prev).length ? '<em class="nw">New</em>' : '') : p > i ? `<em class="up">▲${p - i}</em>` : p < i ? `<em class="dn">▼${i - p}</em>` : ''; };
  const row = (f, i) => { const m = f === 'me', x = m ? null : target('r' + i), [p, why] = m ? [1, ''] : keen(x); return `<li class="${m ? 'me' : ''} ${sel === i ? 'on' : ''}"><button ${m ? 'disabled' : ''} aria-expanded="${sel === i}" onclick="UI.prof=${sel === i ? 'null' : i};keep(render)"><b class="n">${i}</b>${mv(m ? '@' : f.name, i)}<canvas class="bust" data-art="bust:${m ? 'me' : 'r' + i}"></canvas><span class="nm">${m ? C()[1] : f.flag} ${esc(m ? S.name : f.name)}${!m && S.rival && S.rival.f.name === f.name ? '<i>Rival</i>' : ''}<small>${STYLES[m ? S.style : f.style].n}</small></span>${pips(m ? myForm() : form(f))}<span class="ov" title="Overall">${ovr(m ? S : f)}</span><span class="rc">${m ? recStr(S.rec) : `${f.w}-${f.l}`}</span></button>${sel === i ? `<div class="prof"><canvas data-art="full:r${i}"></canvas><div><h3>${esc(f.name)}, ${ovr(f)} overall</h3>${bars(f)}<p>From ${f.country}. ${f.w} win${f.w === 1 ? '' : 's'}, ${f.l} loss${f.l === 1 ? '' : 'es'}.</p><p>Your coaches say: ${scout(f).join(', ')}.</p><p>${f.free > S.week ? `Free to fight from ${date(f.free)}.` : 'Free to fight now.'} <b>${why || mood(p)}.</b></p>${S.book ? '<p class="dim">You already have a fight booked.</p>' : `<button class="btn" ${p && !S.ev ? '' : 'disabled'} onclick="S.sel.who='r${i}';UI.said='';save();go('hub','fight')">Set up this fight</button>`}</div></div>` : ''}</li>`; };
  const x0 = me ? null : target('r0'), [p0, w0] = me ? [0, ''] : keen(x0);
  return `<section class="crown" style="--pc:${P().c}"><canvas data-art="champ"></canvas><div><p>${P().full}</p><h2>${esc(me ? S.name : cf.name)}</h2><p class="big">${me ? C()[1] : cf.flag} ${me ? recStr(S.rec) : `${cf.w}-${cf.l}`}</p><p>${W8()[0]} champion, ${STYLES[me ? S.style : cf.style].n}, ${ovr(me ? S : cf)} overall</p>${pips(me ? myForm() : form(cf))}${me ? `<p class="gold">${S.defs ? `${S.defs} title defense${S.defs > 1 ? 's' : ''}` : 'First defense still to come'}</p>` : S.book ? '' : p0 && !S.ev ? `<button class="btn" onclick="S.sel.who='r0';UI.said='';save();go('hub','fight')">Ask for the title shot</button>` : w0 ? `<p class="gold">${w0}.</p>` : ''}</div></section>
  <section class="mat"><h2>Contenders</h2><p class="lead">${S.rank == null ? 'You are unranked. Beat a ranked fighter, or win two in a row, to get in.' : S.rank ? `You are number ${S.rank}. Tap anyone to size them up.` : 'They all want your belt.'}</p><ol class="ladder">${t.map((f, i) => i ? row(f, i) : '').join('')}</ol></section>`;
}
function contractTab() {
  const l = contracts(), w = WEIGHTS[S.sex];
  return `<section class="mat"><h2>${S.pro ? 'Who wants you' : 'Turn professional'}</h2><p class="lead">${S.pro ? `You are with ${P().full}. Signing somewhere else means starting their ladder from the bottom${S.rank === 0 ? ' and giving up your belt' : ''}.` : 'Once you turn pro there is no going back to amateur. Your pro record starts at 0-0.'}${S.book ? ' <b>You have a fight booked, so finish that first.</b>' : ''}</p><div class="promos">${l.map(c => {
    const p = PROMOS[c.id] || PROMOS.UFC, per = p.per + (p.fn ? p.fn[2] : 0);
    return `<article style="--pc:${p.c}" class="${c.ok ? '' : 'no'}"><h3>${c.dwcs ? 'Contender Series' : p.n}</h3><p><b>${c.dwcs ? 'One fight for a UFC contract' : ['', 'Regional', 'Major', 'The top'][p.tier]}${c.dwcs ? '' : `, about ${per} shows a year`}</b></p><p>${c.dwcs ? `${flagOf(APEX[1])} Meta APEX, Las Vegas. Next one: ${date(dwcsWeek())}` : p.arenas.slice(0, 4).map(a => `${flagOf(a[1])} ${a[0]}, ${a[1].split(',')[0]}`).join('<br>')}</p><p>${c.dwcs ? '$5,000 to show, $5,000 to win' : ['', 'About $600 to $2,300 to show, same again to win', 'About $8,000 to $30,000 to show, same again to win', '$12,000 to show and $12,000 to win for newcomers'][p.tier]}</p>${c.ok ? `<button class="btn sm" ${S.book ? 'disabled' : ''} onclick="${c.dwcs ? 'contender()' : `sign('${c.id}')`}">${c.dwcs ? 'Take the shot' : `Sign with ${p.n}`}</button>` : `<p class="lock">${c.why}</p>`}</article>`;
  }).join('')}</div></section><section class="mat"><h2>Change weight class</h2><p class="lead">You fight at ${W8()[0].toLowerCase()}, ${W8()[1]} lb. Moving means a new set of opponents and a new ranking.</p><div class="row">${[-1, 1].filter(d => w[S.wc + d]).map(d => `<button class="btn alt sm" ${S.book ? 'disabled' : ''} onclick="moveClass(${d})">Move ${d > 0 ? 'up' : 'down'} to ${w[S.wc + d][0].toLowerCase()}, ${w[S.wc + d][1]} lb</button>`).join('')}</div></section>`;
}
function lifeTab() {
  const w = weekly(), row = (n, v) => v ? `<tr><td>${n}</td><td class="${v < 0 ? 'neg' : 'pos'}">${v > 0 ? '+' : ''}${money(v)}</td></tr>` : '', opt = (sel, ok, name, sub, act, why) => `<button class="pickrow ${sel ? 'on' : ''}" ${sel || !ok ? 'disabled' : ''} onclick="${act}"><b>${name}</b><span>${sub}</span>${!ok && !sel ? `<i>${why}</i>` : ''}</button>`;
  return `<div class="life"><div class="mat"><h2>Weekly money</h2><table class="pay">${row(JOBS[S.job][0], w.job)}${row('Your businesses', w.gymbiz)}${row('Merch', w.merch)}${row('Your team', w.team)}${row(HOMES[S.home][0], w.home)}${row(GYM[S.gym][0], w.gym)}<tr class="sum"><td>Every week</td><td class="${perWeek() < 0 ? 'neg' : 'pos'}">${perWeek() > 0 ? '+' : ''}${money(perWeek())}</td></tr></table><p class="lead">Earned from fighting so far, before cuts: ${money(S.earned)}.${S.sponsor ? ` ${S.sponsor.n} pays ${money(S.sponsor.v)} a fight for ${S.sponsor.left} more.` : ''}</p>
  <h2>Your people</h2><p class="ppl">${[fam().p ? `${fam().p.st === 'Married' ? 'Married to' : 'Dating'} ${esc(fam().p.n)}` : 'Single', ...fam().k.map(k => `${k.g ? 'Daughter' : 'Son'} ${esc(k.n)}, ${Math.floor((S.week - k.b) / 52) || 'under 1'}`), fam().dog ? `A dog called ${fam().dog}` : ''].filter(Boolean).join('<br>')}</p>
  <h2>Work</h2>${[2, 1, 0].map(i => opt(S.job === i, true, JOBS[i][0], `${JOBS[i][1] ? `+${money(JOBS[i][1])} a week. ` : ''}${JOBS[i][3]}`, `setJob(${i})`)).join('')}</div>
  <div class="mat"><h2>Where you train</h2>${GYM.map((g, i) => opt(S.gym === i, gymOk(i), g[0], g[1] ? `${money(g[1])} a week` : 'Free, you mop the mats', `setGym(${i})`, `Needs ${g[2]}`)).join('')}<h2 class="gap">Where you live</h2>${HOMES.map((h, i) => opt(S.home === i, S.cash >= (i > S.home ? h[2] : 0), h[0], `${money(h[1])} a week${h[2] && i > S.home ? `, ${money(h[2])} up front` : ''}`, `setHome(${i})`, 'Cannot afford it yet')).join('')}</div>
  <div class="mat"><h2>Things to buy</h2>${BUYS.map(b => opt(S.own.includes(b[0]), S.cash >= b[2], b[1], S.own.includes(b[0]) ? 'Yours' : `${money(b[2])}. ${b[3]}`, `buy('${b[0]}')`, 'Cannot afford it yet')).join('')}</div></div>`;
}
const belts = () => S.belts.length ? `<div class="belts">${S.belts.map((b, i) => `<figure><canvas data-art="belt:${i}" role="img" aria-label="${b.p} belt"></canvas><figcaption><b>${b.p}</b>${b.w}, won ${b.d}${b.k ? `<br>${b.k} defense${b.k > 1 ? 's' : ''}, one ruby each` : ''}</figcaption></figure>`).join('')}</div>` : '<p class="lead">No belts yet. The shelf is ready.</p>';
const goalList = () => `<ul class="goals">${goals().map(g => `<li class="${g[2] || (S.got || []).includes(g[0]) ? 'on' : ''}">${g[1]}</li>`).join('')}</ul>`;
function histTable() { return S.hist.length ? `<div class="scroll"><table class="hist"><tr><th></th><th>Opponent</th><th>Method</th><th>Round</th><th>Event</th><th>Date</th></tr>${S.hist.map(h => `<tr class="${h.r}"><td>${h.r}</td><td>${h.fl} ${esc(h.o)}</td><td>${h.how}</td><td>${h.rd}, ${h.tm}</td><td>${h.ev}${h.t ? ' <b>Title</b>' : ''}${h.am ? ' (amateur)' : ''}<small>${h.vf || ''} ${h.v}</small></td><td>${h.d}</td></tr>`).join('')}</table></div>` : '<p class="lead">No fights yet.</p>'; }
function recordTab() { return `<section class="shelf"><h2>Belts</h2>${belts()}</section>${(S.wall || []).length ? `<section class="shelf"><h2>Fight posters</h2><div class="wall">${S.wall.map((p, i) => `<figure><canvas data-art="poster:${i}" role="img" aria-label="${esc(p.ev)} poster"></canvas><figcaption>${{ W: 'Won', L: 'Lost', D: 'Draw' }[p.r]} <button class="lnk" onclick="POSTER.save(${i})">Save</button></figcaption></figure>`).join('')}</div></section>` : ''}<section class="mat"><h2>Career goals, ${goals().filter(x => x[2] || (S.got || []).includes(x[0])).length} of ${goals().length}</h2>${goalList()}</section><section class="mat"><h2>Record book</h2><p class="lead">The best of every career you have played.</p>${recordBook()}</section><section class="mat"><h2>Every fight</h2><p class="lead">Pro ${recStr(S.rec)}: ${S.fin.ko} by knockout, ${S.fin.sub} by submission, ${S.fin.dec} by decision. Amateur ${recStr(S.am)}.</p>${histTable()}</section><button class="btn alt sm" onclick="if(!UI.sure){UI.sure=1;this.textContent='Tap again to retire for good'}else{UI.sure=0;retire()}">Retire</button>`; }
function setPlan(k) { S.plan = k; save(); keep(render); } function setTalk(k) { S.talk = k; save(); keep(render); }
const keep = f => { const y = scrollY; f(); scrollTo(0, y); };
const TALK = { respect: ['Show respect', 'Fans and bosses like it. Slightly better odds of a bonus.'], calm: ['Keep it short', 'Let the fight do the talking.'], trash: ['Talk trash', '10% bigger purse, but they show up fired up and it can start a rivalry.'] };
function tape() {
  const b = S.book, f = b.f, o = fightOpt(), rk = posTxt(b);
  return `<section class="tape" style="--pc:${b.color}"><canvas class="bg" data-art="face"></canvas><div class="mid"><h2 class="evn">${b.ev}</h2><p>${place(b)}</p><div class="vs"><div class="r"><h1>${esc(S.name)}</h1><p>${C()[1]} ${recStr(S.pro ? S.rec : S.am)}, ${S.pro ? rankTxt(S.rank).toLowerCase() : 'amateur'}</p><p>${STYLES[S.style].n}</p></div><b>vs</b><div class="b"><h1>${esc(f.name)}</h1><p>${f.flag} ${f.w}-${f.l}, ${rk === 'Champ' ? 'champion' : rk.toLowerCase()}</p><p>${STYLES[f.style].n}</p></div></div>
  <p class="stk">${b.kind === 'bmf' || b.kind === 'super' ? `${spec[b.kind][0]} title fight` : b.kind === 'title' || b.kind === 'interim' ? `${b.kind === 'interim' ? 'Interim ' : ''}${P().n} ${W8()[0].toLowerCase()} championship` : b.kind === 'double' ? `${P().n} ${WEIGHTS[S.sex][b.up][0].toLowerCase()} championship` : b.round || W8()[0]}, ${o.rounds} rounds of ${o.mins} minutes</p>
  ${versus(S, f)}<div class="camp"><h2>What your coaches see</h2><p>${esc(f.short)}: ${scout(f).join(', ')}.</p><h2>Game plan</h2><div class="plans">${Object.entries(PLANS).map(([k, p]) => `<button class="${S.plan === k ? 'on' : ''}" aria-pressed="${S.plan === k}" onclick="setPlan('${k}')">${p.n}</button>`).join('')}</div><p class="why">${PLANS[S.plan].d}</p>${(S.kit || []).length ? `<p>In your game: ${S.kit.map(k => TECH[k][0].toLowerCase()).join(', ')}.</p>` : ''}${S.pro && b.main ? `<h2>Press conference</h2><div class="plans">${Object.entries(TALK).map(([k, p]) => `<button class="${S.talk === k ? 'on' : ''}" aria-pressed="${S.talk === k}" onclick="setTalk('${k}')">${p[0]}</button>`).join('')}</div><p class="why">${TALK[S.talk][1]}</p>` : ''}</div>
  <div class="row"><button class="btn" onclick="walkout()">Watch the fight</button><button class="btn alt" onclick="simulate()">Skip to result</button><button class="btn alt" onclick="go('hub','fight')">Back</button></div></div></section>`;
}
function result() {
  const r = UI.res, o = r.o;
  return `<section class="tape" style="--pc:${r.b.color}"><canvas class="bg" data-art="result"></canvas><div class="mid"><p>${r.b.ev}</p><h1 class="big ${r.won ? 'w' : r.draw ? '' : 'l'}">${r.won ? 'Victory' : r.draw ? 'Draw' : 'Defeat'}</h1><p class="stk">${o.type === 'Decision' ? o.how + ' decision' : r.draw ? 'After ' + o.round + ' rounds' : `${o.type} (${o.how}), round ${o.round}, ${o.time}`}</p><p>against ${r.b.f.flag} ${esc(r.b.f.name)}</p>${r.belt ? '<canvas class="bt" data-art="won"></canvas>' : ''}<ul class="notes">${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}${r.goals.map(n => `<li class="gold">Career goal: ${n}</li>`).join('')}</ul>
  ${r.pay.length ? `<table class="pay">${r.pay.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="${v < 0 ? 'neg' : ''}">${money(v)}</td></tr>`).join('')}<tr class="sum"><td>You take home</td><td class="${r.net < 0 ? 'neg' : 'pos'}">${money(r.net)}</td></tr></table>` : ''}
  ${r.call.length && !S.over ? `<div class="camp"><h2>You have the microphone. Call someone out?</h2><div class="plans">${r.call.map(([i, n]) => `<button onclick="callOut(${i})">${esc(n)}</button>`).join('')}</div></div>` : ''}${r.b.cd ? `<details class="rest"><summary>Rest of the card</summary>${cardList(r.b.cd, 1)}</details>` : ''}<div class="row"><button class="btn" onclick="${S.over ? "go('retire')" : r.next ? "go('tape')" : "go('hub','fight')"}">${S.over ? 'Hang up the gloves' : r.next ? 'Next bout' : r.call.length ? 'Stay humble' : 'Continue'}</button></div></div></section>`;
}
function retireScr() {
  if (!S.logged) { S.logged = 1; const h = hall(); h.unshift({ name: S.name, rec: recStr(S.rec), t: legacy(), look: S.look }); h.length = Math.min(h.length, 8); try { localStorage.setItem(HALL, JSON.stringify(h)); } catch (e) { } save(); }
  return `<section class="wrap"><div class="bye"><canvas class="bust" data-art="bust:me"></canvas><div><p class="gold">${legacy()}</p><h1 class="pg">${esc(S.name)} retires at ${age()}</h1><p class="lead">Pro record ${recStr(S.rec)}, with ${S.fin.ko} knockout${S.fin.ko === 1 ? '' : 's'} and ${S.fin.sub} submission${S.fin.sub === 1 ? '' : 's'}. Best win streak ${S.best}. Earned ${money(S.earned)} from fighting, with ${money(S.cash)} in the bank.</p></div></div>${/All-time|Hall/.test(legacy()) ? `<section class="plaque"><h2>Hall of Fame, class of ${2028 + Math.floor(S.week / 52)}</h2><p>${C()[1]} ${esc(S.name)}${S.nick ? ` “${esc(S.nick)}”` : ''}. ${recStr(S.rec)}. ${S.belts.length} belt${S.belts.length === 1 ? '' : 's'}${S.maxDefs ? `, ${S.maxDefs} title defense${S.maxDefs === 1 ? '' : 's'} in a row` : ''}, ${fmt(S.fans || 0)} people who will tell you they were there from the start.</p></section>` : ''}<section class="mat"><h2>What now?</h2>${S.after ? `<p class="big2">${AFTER[S.after][1]()}</p>` : `<div class="plans l">${Object.entries(AFTER).map(([k, a]) => `<button onclick="S.after='${k}';save();keep(render)">${a[0]}</button>`).join('')}</div>`}<h2>Pass it on</h2><p class="lead">Start again as someone you raised or trained. They inherit one of your weapons, a better gym and some of your fans.</p><div class="plans l">${heirs().map((h, i) => `<button onclick="passOn(${i})"><b>${esc(h.n)}</b>, ${h.why}</button>`).join('')}</div></section><section class="shelf"><h2>Belts</h2>${belts()}</section><section class="mat"><h2>Career goals</h2>${goalList()}</section><section class="mat"><h2>Record book</h2>${recordBook()}</section><section class="mat"><h2>Every fight</h2>${histTable()}</section><button class="btn" onclick="S=null;localStorage.removeItem(keyOf(SLOT));UI.cr=blank();ART.last=null;go('make')">Start a new career</button></section>`;
}
// ---- load, and bring careers saved in older versions up to date ----
function load() {
  try { S = JSON.parse(localStorage.getItem(keyOf(SLOT))); } catch (e) { S = null; } if (!S || S.v === 4) return; if (S.v === 3) { Object.assign(S, { v: 4, diff: 1, team: {}, tech: [], kit: [], learn: null, fans: Math.round(300 + S.rec.w * [10, 400, 6000, 60000][TR()]), posts: [], fam: { k: [] }, cups: [], wall: [], song: 'hiphop', sf: {} }); if (S.book) S.book.cd = null; save(); return; }
  try {
    if (!S.v) {
      const old = ['#eabb9a', '#d8a27a', '#bd8759', '#9b6841', '#74492c', '#50311f'], lb = W8()[1], fix = l => { const n = Math.max(0, old.indexOf(l.skin)), r = randLook(S.sex, lb, n, 'en'); r.skin = ['fair', 'olive', 'tan', 'brown', 'dark', 'deep'][n]; return r; };
      S.look = fix(S.look); for (const k in S.ros) for (const f of S.ros[k]) { f.look = fix(f.look); f.plan = 'even'; } const has = p => S.belts.some(b => b.p === p);
      S = Object.assign({ earned: S.cash, job: S.pro ? 1 : 2, home: 0, own: [], sponsor: null, best: S.streak, maxDefs: S.defs, ufc: { w: 0, n: has('UFC') || S.promo === 'UFC' ? 3 : 0 }, major: 0, kos: 0, rival: null, lostTo: [], avenged: 0, hype: 1, form: 0, dbl: null, plan: 'even', talk: 'calm' }, S); S.gym = Math.min(S.gym, [1, 2, 3, 4][TR()]); S.pot = {}; for (const k of AK) S.pot[k] = Math.max(S.a[k], 88);
    }
    delete S.offers; Object.assign(S, { v: 4, diff: 1, team: {}, tech: [], kit: [], learn: null, fans: Math.round(300 + S.rec.w * [10, 400, 6000, 60000][TR()]), posts: [], fam: { k: [] }, cups: [], wall: [], song: 'hiphop', sf: {}, book: null, ev: null, sel: { who: null, when: null }, pool: [], no: {}, clear: 0, lastW: S.week - 8, camp: 'normal', counter: null, prev: {}, tick: 0, wear: 0, call: null }); for (const k in S.ros) for (const f of S.ros[k]) f.free = S.week + ri(0, 9); if (!S.over) refresh(); save();
  } catch (e) { S = null; }
}
load(); document.fonts && document.fonts.load ? Promise.race([document.fonts.load('40px "League Gothic"'), new Promise(r => setTimeout(r, 600))]).then(render, render) : render();
