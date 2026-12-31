// ===== FIGHT ENGINE (rules only, no drawing) =====
// The same engine runs the fights you play and the ones you simulate.
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const GPOS = ['Full Guard', 'Half Guard', 'Side Control', 'Mount', 'Back Control'];
// k: skill used, r: range, su: start-up time, rc: recovery, z: target (h head, b body, l legs)
const MV = {
  jab:   { n: 'Jab', k: 'hands', r: 140, su: .1, rc: .16, dmg: 1.7, st: 1.6, acc: .47, z: 'h' },
  cross: { n: 'Cross', k: 'hands', r: 148, su: .15, rc: .26, dmg: 3.5, st: 3, acc: .37, z: 'h' },
  hook:  { n: 'Hook', k: 'hands', r: 122, su: .16, rc: .28, dmg: 4.1, st: 3.6, acc: .36, z: 'h' },
  upper: { n: 'Uppercut', k: 'hands', r: 116, su: .17, rc: .3, dmg: 4.6, st: 4, acc: .34, z: 'h' },
  low:   { n: 'Leg Kick', k: 'kicks', r: 146, su: .19, rc: .3, dmg: 5, st: 3, acc: .6, z: 'l' },
  body:  { n: 'Body Kick', k: 'kicks', r: 160, su: .23, rc: .36, dmg: 6.8, st: 4.2, acc: .44, z: 'b' },
  head:  { n: 'Head Kick', k: 'kicks', r: 142, su: .27, rc: .44, dmg: 11, st: 6, acc: .24, z: 'h' },
  calf:  { n: 'Calf Kick', k: 'kicks', r: 146, su: .16, rc: .27, dmg: 6.6, st: 3, acc: .58, z: 'l' },
  teep:  { n: 'Push Kick', k: 'kicks', r: 168, su: .16, rc: .28, dmg: 4, st: 2.6, acc: .58, z: 'b' },
  spin:  { n: 'Spinning Back Fist', k: 'hands', r: 134, su: .26, rc: .44, dmg: 8.2, st: 5, acc: .26, z: 'h' },
  super: { n: 'Superman Punch', k: 'hands', r: 168, su: .2, rc: .34, dmg: 5.2, st: 4, acc: .36, z: 'h' },
  bkick: { n: 'Spinning Back Kick', k: 'kicks', r: 158, su: .27, rc: .44, dmg: 9.4, st: 5, acc: .34, z: 'b' },
  fknee: { n: 'Flying Knee', k: 'kicks', r: 150, su: .3, rc: .5, dmg: 11, st: 6.5, acc: .22, z: 'h' },
  selbow:{ n: 'Step-in Elbow', k: 'hands', r: 114, su: .17, rc: .32, dmg: 5.6, st: 4, acc: .35, z: 'h' },
  shot:  { n: 'Takedown', k: 'wres', r: 162, su: .26, rc: .45, st: 8 },
  clinch:{ n: 'Clinch', k: 'wres', r: 124, su: .17, rc: .3, st: 3 },
  cpunch:{ n: 'Dirty Boxing', k: 'hands', su: .13, rc: .24, dmg: 2.2, st: 2.4, acc: .55, z: 'h' },
  knee:  { n: 'Knee', k: 'kicks', su: .2, rc: .32, dmg: 4.6, st: 4, acc: .5, z: 'b' },
  elbow: { n: 'Elbow', k: 'hands', su: .17, rc: .32, dmg: 4.4, st: 3.6, acc: .36, z: 'h' },
  trip:  { n: 'Trip / Throw', k: 'wres', su: .28, rc: .5, st: 7 },
  brk:   { n: 'Break Away', k: 'wres', su: .16, rc: .25, st: 2.5 },
  gpunch:{ n: 'Ground Punch', k: 'hands', su: .15, rc: .25, dmg: 2.3, st: 2.2, acc: .5, z: 'h' },
  gelbow:{ n: 'Ground Elbow', k: 'hands', su: .2, rc: .36, dmg: 4.1, st: 3.8, acc: .37, z: 'h' },
  pass:  { n: 'Advance Position', k: 'bjj', su: .5, rc: .55, st: 5 },
  tsub:  { n: 'Submission', k: 'bjj', su: .35, rc: .5, st: 6 },
  up:    { n: 'Stand Up', k: 'wres', su: .3, rc: .2, st: 2 },
  bpunch:{ n: 'Strike From Bottom', k: 'hands', su: .16, rc: .3, dmg: 1.2, st: 2, acc: .42, z: 'h' },
  sweep: { n: 'Sweep', k: 'bjj', su: .45, rc: .6, st: 7 },
  bsub:  { n: 'Submission', k: 'bjj', su: .35, rc: .6, st: 7 },
  getup: { n: 'Get Up', k: 'wres', su: .45, rc: .55, st: 6 }
};
const ALLOWED = {
  stand: ['jab', 'cross', 'hook', 'upper', 'low', 'body', 'head', 'calf', 'teep', 'spin', 'super', 'bkick', 'fknee', 'selbow', 'shot', 'clinch'],
  clinch: ['cpunch', 'elbow', 'knee', 'trip', 'brk'],
  top: ['gpunch', 'gelbow', 'pass', 'tsub', 'up'],
  bottom: ['bpunch', 'sweep', 'bsub', 'getup']
};
const FINISH = { jab: 'Punch', cross: 'Punch', hook: 'Punch', upper: 'Uppercut', low: 'Leg Kicks', body: 'Body Kick', head: 'Head Kick', cpunch: 'Punches', knee: 'Knee', elbow: 'Elbow', gpunch: 'Ground Punches', gelbow: 'Ground Elbows', bpunch: 'Upkick', calf: 'Leg Kicks', teep: 'Body Kick', spin: 'Spinning Back Fist', super: 'Superman Punch', bkick: 'Spinning Back Kick', fknee: 'Flying Knee', selbow: 'Elbow' };
const SIGN = ['calf', 'teep', 'spin', 'super', 'bkick', 'fknee', 'selbow']; // signature moves a fighter can add to their game

// Game plans. w: how often moves are used, add: extra taste for a move, think: time between moves,
// cost: gas used, dmg: damage dealt, ctr: damage when catching them mid-swing, open: easier to hit, block: better at seeing shots coming
const PLANS = {
  even: { n: 'Stay balanced', d: 'Fight your normal fight.' },
  press: { n: 'Walk them down', d: 'Throw more and never let them rest. Burns gas, so it suits great cardio.', think: .92, cost: .98, back: .2, open: .01 },
  counter: { n: 'Counter', d: 'Make them miss, then make them pay. Best against wild punchers.', think: 1.04, block: .02, ctr: 1.12, w: { shot: .5, clinch: .6 } },
  wrestle: { n: 'Take it to the mat', d: 'Shoot early and often. Bad idea against a better wrestler.', add: { shot: 2.4, clinch: 1.2 }, w: { hook: .7, upper: .6, body: .7, head: .5 }, cost: .94 },
  legs: { n: 'Chop the legs', d: 'Kick the lead leg until they cannot move.', add: { low: 3 }, w: { shot: .5, head: .6, hook: .7 }, cost: 1.02 },
  finish: { n: 'Hunt the finish', d: 'Everything thrown to end it. More knockouts, both ways.', w: { jab: .4, cross: 1.2, hook: 2, upper: 2, head: 2.2 }, add: { hook: .6 }, dmg: 1.14, cost: 1.04, open: .07 },
  safe: { n: 'Win the rounds', d: 'Jab, move, stay safe. Fewer finishes, more decisions.', w: { jab: 2, cross: 1.1, hook: .4, upper: .3, head: .3 }, dmg: .97, open: -.035, cost: .96, back: 1.4 }
};

class Fight {
  // opt: rounds, secs (real seconds a round lasts), mins (minutes shown on the clock), wm (weight power factor), auto [bool, bool]
  constructor(p, o, opt) {
    this.o = Object.assign({ rounds: 3, mins: 5, wm: 1, auto: [true, true], pace: 1 }, opt);
    this.o.secs = this.o.mins * 12 * this.o.pace;
    this.f = [p, o].map((d, i) => ({
      i, d, pl: PLANS[d.plan] || PLANS.even, x: i ? 640 : 360, dir: i ? -1 : 1, mv: 0, hp: { h: 100, b: 100, l: 100 }, st: 100, act: null,
      block: false, rock: 0, stun: 0, hit: null, slip: 0, think: rnd(.3, .9), cut: 0,
      s: { sig: 0, att: 0, td: 0, tda: 0, kd: 0, sub: 0, ctrl: 0, h: 0, b: 0, l: 0 }, rs: 0
    }));
    this.round = 1; this.t = 0; this.pos = 'stand'; this.top = 0; this.gp = 0; this.gx = 500;
    this.sub = null; this.stall = 0; this.over = null; this.brk = false; this.cards = [[], [], []];
    this.log = []; this.ev = []; this.rds = []; this.mark();
  }
  A(f, k) { return f.d.a[k]; }
  has(f, t) { return !!f.d.tech && f.d.tech.includes(t); }
  // running totals at the start of the round, so each round can be shown on its own
  mark() { this.m0 = this.f.map(f => Object.assign({}, f.s)); }
  roundStats() { return this.f.map((f, i) => { const o = {}; for (const k in f.s) o[k] = f.s[k] - this.m0[i][k]; return o; }); }
  setPace(p) { const q = p / this.o.pace; this.t *= q; this.o.pace = p; this.o.secs *= q; for (const f of this.f) f.think *= q; }
  say(t, big) { this.log.unshift({ t, r: this.round, big }); if (this.log.length > 40) this.log.pop(); this.ev.push({ k: 'say', t, big }); }
  role(i) { return this.pos === 'ground' ? (i === this.top ? 'top' : 'bottom') : this.pos; }

  // Try to start a move. Returns true when it begins.
  start(i, n, toBody) {
    const f = this.f[i], m = MV[n];
    if (this.over || this.brk || this.sub || f.act || f.stun > 0 || !ALLOWED[this.role(i)].includes(n)) return false;
    if (n === 'tsub' && this.gp < 1 || n === 'bsub' && this.gp > 1) return false;
    if (n === 'pass' && this.gp >= 4) return false;
    f.block = false; f.act = { n, m, t: 0, done: false, body: toBody && m.z === 'h' && m.k === 'hands' && this.pos === 'stand' };
    f.st = Math.max(0, f.st - m.st * .66 * (f.pl.cost || 1) * (1.25 - this.A(f, 'cardio') / 200));
    return true;
  }
  rate(f) { return (.82 + this.A(f, 'speed') / 260) * (f.st < 25 ? .8 : 1) * (f.rock > 0 ? .75 : 1); }

  step(dt) {
    if (this.over || this.brk) return;
    this.t += dt;
    if (this.t >= this.o.secs) return this.endRound();
    for (const f of this.f) {
      const o = this.f[1 - f.i];
      f.stun = Math.max(0, f.stun - dt); f.rock = Math.max(0, f.rock - dt); f.slip = Math.max(0, f.slip - dt);
      if (f.hit && (f.hit.t -= dt) <= 0) f.hit = null;
      if (!f.act) f.st = Math.min(100, f.st + dt / this.o.pace * (2.6 + this.A(f, 'cardio') / 24) * (.45 + .55 * f.hp.b / 100) * (f.block ? .6 : 1) * (f.mv ? .8 : 1));
      if (this.sub) continue;
      if (this.o.auto[f.i]) this.ai(f, o, dt);
      if (f.act) {
        const a = f.act; a.t += dt * this.rate(f);
        if (this.pos === 'stand' && !a.done && a.m.r && Math.abs(o.x - f.x) > a.m.r - 14) f.x += f.dir * 190 * dt;
        if (!a.done && a.t >= a.m.su) { a.done = true; this.resolve(f, o, a); if (this.over) return; }
        if (f.act === a && a.t >= a.m.su + a.m.rc) f.act = null;
      } else if (this.pos === 'stand' && f.mv && f.stun <= 0) {
        f.x += f.mv * dt * (105 + this.A(f, 'speed')) * (.5 + f.hp.l / 200) * (f.block ? .5 : 1) * (f.rock > 0 ? .7 : 1);
      }
    }
    if (this.sub) return this.subStep(dt);
    this.stall += dt;
    const [a, b] = this.f;
    if (this.pos === 'stand') {
      for (const f of this.f) f.x = clamp(f.x, 105, 895);
      const d = Math.abs(a.x - b.x), min = 88;
      if (d < min) { const s = a.x < b.x ? 1 : -1, p = (min - d) / 2; a.x -= s * p; b.x += s * p; a.x = clamp(a.x, 105, 895); b.x = clamp(b.x, 105, 895); }
      if (!a.act) a.dir = b.x > a.x ? 1 : -1; if (!b.act) b.dir = a.x > b.x ? 1 : -1;
    } else if (this.pos === 'clinch') {
      if (this.stall > 7 * this.o.pace) { this.separate(); this.say('Referee breaks the clinch'); }
    } else {
      const T = this.f[this.top]; T.s.ctrl += dt / this.o.secs * this.o.mins * 60; T.rs += dt / this.o.pace * (.045 + this.gp * .035);
      if (this.stall > 11 * this.o.pace && this.gp < 3) { this.standUp(); this.say('Referee stands them up'); }
    }
  }

  // ---- outcomes ----
  hurt(o, z, dmg, f, n) {
    o.hp[z] -= dmg; f.rs += dmg; f.s.sig++; f.s[z]++; o.hit = { z, t: .22, p: dmg };
    this.ev.push({ k: 'hit', i: o.i, z, p: dmg / .42, n, g: this.pos });
    if (z === 'h' && dmg > 2.2 && Math.random() < (n === 'selbow' || n === 'elbow' || n === 'gelbow' ? .3 : .14)) o.cut = Math.min(3, o.cut + 1);
    if (this.pos !== 'stand' || z !== 'h') this.stall = Math.max(0, this.stall - 2.5 * this.o.pace);
    if (o.hp[z] <= 0) {
      o.hp[z] = 0;
      const clean = z === 'h' && this.pos !== 'ground' && dmg > 2.2;
      return this.finish(f.i, clean ? 'KO' : 'TKO', FINISH[n] || 'Strikes');
    }
    if (z === 'h' && this.pos !== 'ground') {
      const p = dmg < 1.6 ? 0 : (dmg / (o.hp.h * .75 + 45)) * 1.9;
      if (Math.random() < p) {
        f.s.kd++; f.rs += 6;
        if (Math.random() < (o.hp.h < 38 ? .42 : .2)) return this.finish(f.i, 'KO', FINISH[n]);
        this.say(`${o.d.short} IS DOWN! ${MV[n].n} by ${f.d.short}!`, true);
        this.ground(f, o, ri(0, 1)); o.rock = 6; o.stun = 1.1; this.ev.push({ k: 'kd' }); return;
      }
      if (dmg > 2.3 && Math.random() < .3) { o.rock = 2.2; this.say(`${o.d.short} is hurt!`, true); }
    }
  }
  damage(f, o, m, n, body) {
    const z = body ? 'b' : m.z, A = k => this.A(f, k), O = k => this.A(o, k), s = f.d.style;
    let d = m.dmg * (.55 + A(m.k) / 115) * (.68 + A('power') / 150) * this.o.wm * (.5 + f.st / 200) * rnd(.5, 1.55) * .33;
    if (body) d *= this.has(f, 'body') ? 1.08 : .85; if (this.pos === 'ground' && this.has(f, 'gnp')) d *= 1.13; if (z === 'h' && this.has(o, 'iron')) d *= .93;
    d *= z === 'h' ? 1.38 - O('chin') / 155 : 1.25 - O('cardio') / 230;
    if (s === 'boxing' && m.k === 'hands') d *= 1.12;
    if (s === 'muaythai' && (m.k === 'kicks' || n === 'elbow' || n === 'gelbow')) d *= 1.12;
    if (s === 'kickboxing') d *= 1.06;
    if (s === 'sambo' && this.pos === 'ground') d *= 1.18;
    d *= f.pl.dmg || 1;
    if (o.act && !o.act.done) d *= (s === 'karate' ? 1.55 : 1.3) * (f.pl.ctr || 1);
    if (o.rock > 0) d *= 1.7;
    return d;
  }
  resolve(f, o, a) {
    const { n, m } = a, F = k => this.A(f, k), O = k => this.A(o, k), dist = Math.abs(f.x - o.x);
    const tired = (f.st - o.st) / 420;
    if (m.dmg) {
      f.s.att++;
      let p = m.acc + (F(m.k) - (O('speed') * .6 + O(m.k) * .4)) / 200 + tired + (o.act && !o.act.done ? .12 : 0) + (o.rock > 0 || o.stun > 0 ? .2 : 0) - (f.rock > 0 ? .1 : 0) + (o.pl.open || 0) + (this.has(f, 'feint') ? .022 : 0);
      if (this.pos === 'stand' && dist > m.r) { this.ev.push({ k: 'miss', i: f.i, n }); return; }
      if (n === 'head' && f.d.style === 'taekwondo') p += .06;
      if (a.body) p += .06;
      let mult = 1;
      if (this.pos === 'ground' && f.i === this.top) { p += [0, .03, .02, .14, .1][this.gp]; mult = [.7, .85, .95, 1.4, 1.2][this.gp]; }
      const z = a.body ? 'b' : m.z;
      if (o.block && z !== 'l') {
        o.st = Math.max(0, o.st - 1.5);
        if (Math.random() < .86) { this.ev.push({ k: 'block', i: o.i, n }); o.hp[z] = Math.max(1, o.hp[z] - m.dmg * .1); return; }
      }
      if (Math.random() < clamp(p, .06, .92)) this.hurt(o, z, this.damage(f, o, m, n, a.body) * mult, f, n);
      else { if (this.pos === 'stand' && !o.act) o.slip = .22; this.ev.push({ k: 'miss', i: f.i, n }); }
      return;
    }
    if (n === 'shot') {
      this.ev.push({ k: 'shoot', i: f.i });
      f.s.tda++;
      if (dist > m.r) return void (f.stun = .25);
      const p = .23 + (F('wres') - O('wres')) / 115 + tired + (o.act && o.act.m.dmg ? .16 : 0) - (o.block ? .14 : 0) + (o.rock > 0 ? .2 : 0) + (f.d.style === 'wrestling' ? .03 : 0) - (this.has(o, 'sprawl') ? .07 : 0);
      if (this.has(o, 'gill') && Math.random() < .05 + O('bjj') / 1400) { this.ground(f, o, 0); this.sub = { by: o.i, name: 'Guillotine Choke', m: clamp(40 + (O('bjj') - F('bjj')) / 4, 20, 66), t: 0, noise: rnd(-13, 12) }; o.s.sub++; o.rs += 1.4; for (const q of this.f) q.act = null; return this.say(`${o.d.short} wraps up a guillotine choke!`, true); }
      if (Math.random() < clamp(p, .05, .92)) {
        f.s.td++; f.rs += 1.4; this.ground(f, o, Math.random() < .55 ? 0 : Math.random() < .65 ? 1 : 2); this.say(`${f.d.short} lands a takedown`);
      } else if (Math.random() < .13 + (O('wres') - F('wres')) / 260) { this.ground(o, f, 1); this.say(`${o.d.short} sprawls and gets on top`); }
      else if (Math.random() < .3) { this.toClinch(f, o); }
      else if (this.has(f, 'chain') && !f.again && Math.random() < .5) { f.again = true; f.think = .06; f.st = Math.max(0, f.st - 2); this.say(`${f.d.short} chains into another shot`); f.act = null; this.start(f.i, 'shot'); return; }
      else { f.again = false; f.stun = .4; o.sprawl = .5; this.ev.push({ k: 'sprawl', i: o.i }); this.say(`${o.d.short} stuffs the takedown`); }
      return;
    }
    if (n === 'clinch') {
      if (dist <= m.r + 6 && Math.random() < clamp(.55 + (F('wres') - O('wres')) / 200 - (o.block ? .05 : 0), .15, .9)) this.toClinch(f, o); else f.stun = .15;
      return;
    }
    if (n === 'brk') { if (Math.random() < clamp(.6 + (F('wres') - O('wres')) / 170, .2, .95)) this.separate(); return; }
    if (n === 'trip') {
      f.s.tda++;
      const p = .31 + (F('wres') * .8 + F('power') * .2 - O('wres') * .8 - O('power') * .2) / 115 + tired - (o.block ? .14 : 0);
      if (Math.random() < clamp(p, .06, .9)) {
        f.s.td++; f.rs += 1.4; this.ground(f, o, f.d.style === 'judo' ? 2 : ri(0, 2)); this.say(`Big throw from ${f.d.short}!`);
      }
      return;
    }
    const top = f.i === this.top, G = q => (this.A(q, 'wres') + this.A(q, 'bjj')) / 2;
    if (n === 'pass') {
      if (Math.random() < clamp(.42 + (G(f) - G(o)) / 130 + tired - (o.block ? .12 : 0) + (o.rock > 0 ? .2 : 0), .06, .92)) { this.gp++; f.rs += .7; this.stall = 0; this.say(`${f.d.short} moves to ${GPOS[this.gp].toLowerCase()}`); }
      return;
    }
    if (n === 'up') return this.standUp();
    if (n === 'getup') {
      if (Math.random() < clamp((.36 + (this.has(f, 'cage') ? .09 : 0) + (G(f) - G(o)) / 150 + tired) * [1.15, 1, .75, .35, .4][this.gp], .04, .85)) {
        if (this.gp >= 3) { this.gp = 1; this.stall = 0; this.say(`${f.d.short} recovers half guard`); } else { this.standUp(); this.say(`${f.d.short} is back up`); }
      }
      return;
    }
    if (n === 'sweep') {
      if (Math.random() < clamp((.21 + (this.A(f, 'bjj') - G(o)) / 150 + tired) * [1.2, 1, .5, .4, .3][this.gp], .03, .8)) { this.top = f.i; this.gp = ri(0, 1); f.rs += 1.2; this.stall = 0; this.say(`${f.d.short} sweeps and takes top!`, true); }
      return;
    }
    if (n === 'tsub' || n === 'bsub') {
      const names = top ? [[], ['Kimura', 'Guillotine Choke'], ['Kimura', 'Americana', 'Arm-Triangle Choke'], ['Armbar', 'Arm-Triangle Choke'], ['Rear-Naked Choke']][this.gp] : ['Triangle Choke', 'Armbar', 'Kimura'];
      if (this.has(f, 'heel') && Math.random() < .5) names.splice(0, 9, 'Heel Hook', 'Kneebar'); const base = (top ? [0, 14, 22, 30, 42][this.gp] : 15) + (this.has(f, 'heel') && this.gp < 4 ? 4 : 0) + (top && this.gp === 4 && this.has(f, 'rnc') ? 9 : 0) + (!top && this.has(f, 'tri') ? 8 : 0);
      const edge = (F('bjj') - (O('bjj') * .7 + O('wres') * .3)) / 4 + (f.d.style === 'bjj' ? 7 : 0) + (o.rock > 0 ? 12 : 0) + (100 - o.st) / 9;
      this.sub = { by: f.i, name: pick(names), m: clamp(base + edge + 15, 16, 80), t: 0, noise: rnd(-13, 14) };
      f.s.sub++; f.rs += 1.2; this.stall = 0; for (const q of this.f) q.act = null;
      this.say(`${f.d.short} attacks a ${this.sub.name.toLowerCase()}!`, true);
    }
  }

  // Submission struggle: the meter goes to 100 (tap) or 0 (escape)
  push(i) { const f = this.f[i]; return (18 + this.A(f, 'bjj') / 6 + this.A(f, 'power') / 14) * (.6 + f.st / 250); }
  tap(i) { // one press of the mash key
    const s = this.sub; if (!s) return;
    const v = this.push(i) / 6.2; s.m += (s.by === i ? 1 : -1) * v;
  }
  subStep(dt) {
    const s = this.sub, A = this.f[s.by], D = this.f[1 - s.by]; s.t += dt;
    if (this.o.auto[A.i]) s.m += this.push(A.i) * dt * rnd(.7, 1.3);
    if (this.o.auto[D.i]) s.m -= this.push(D.i) * dt * rnd(.7, 1.3);
    s.m += (s.noise - s.t * 1.6) * dt; A.st = Math.max(0, A.st - 3 * dt); D.st = Math.max(0, D.st - 4 * dt);
    if (s.m >= 100) return this.finish(A.i, 'Submission', s.name);
    if (s.m <= 0 || s.t > 6.5) {
      this.sub = null; this.stall = 0; this.say(`${D.d.short} escapes the ${s.name.toLowerCase()}`);
      if (A.i === this.top) { if (Math.random() < .4) this.gp = Math.max(0, this.gp - 1); } else if (Math.random() < .35 && this.gp < 2) this.gp++;
      A.stun = .35;
    }
  }

  ground(t, b, gp) {
    this.pos = 'ground'; this.top = t.i; this.gp = gp; this.gx = clamp((t.x + b.x) / 2 + t.dir * 20, 210, 790); this.stall = 0;
    this.gdir = t.dir; for (const q of this.f) { q.act = null; q.block = false; q.mv = 0; q.stun = Math.max(q.stun, .45); } this.ev.push({ k: 'thud' });
  }
  toClinch(f, o) { this.pos = 'clinch'; this.stall = 0; const c = clamp((f.x + o.x) / 2, 160, 840), s = f.x < o.x ? 1 : -1; this.cx = c; f.x = c - s * 37; o.x = c + s * 37; f.dir = s; o.dir = -s; for (const q of this.f) { q.act = null; q.block = false; } this.say(`${f.d.short} ties up the clinch`); }
  separate() { this.pos = 'stand'; this.stall = 0; const [a, b] = this.f, s = a.x < b.x ? 1 : -1, c = clamp((a.x + b.x) / 2, 190, 810); a.x = c - s * 78; b.x = c + s * 78; for (const q of this.f) q.act = null; }
  standUp() { const [a, b] = this.f, T = this.f[this.top], B = this.f[1 - this.top]; T.x = this.gx - this.gdir * 82; B.x = this.gx + this.gdir * 82; T.dir = this.gdir; B.dir = -this.gdir; this.pos = 'stand'; this.stall = 0; for (const q of [a, b]) { q.act = null; q.stun = .35; } }
  finish(w, type, how) { this.rds.push(this.roundStats()); this.over = { w, type, how, round: this.round, time: this.clockUsed() }; this.sub = null; this.ev.push({ k: 'end', type }); this.say(`${this.f[w].d.short} wins by ${type}!`, true); }

  clockUsed() { const s = Math.min(this.t / this.o.secs, 1) * this.o.mins * 60; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
  clock() { const s = Math.max(0, Math.ceil((1 - this.t / this.o.secs) * this.o.mins * 60)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

  endRound() {
    const [a, b] = this.f;
    for (const c of this.cards) { const d = a.rs - b.rs + rnd(-2, 2), lo = Math.abs(d) > 21 ? 8 : 9; c.push(d > 0 ? [10, lo] : [lo, 10]); }
    this.sub = null; for (const f of this.f) { f.act = null; f.block = false; f.mv = 0; }
    for (const f of this.f) if (f.cut >= 3 && f.hp.h < 45 && this.round < this.o.rounds && Math.random() < .3 - (f.d.cutman || 0) * .09) { this.say(`The doctor has seen enough of that cut on ${f.d.short}`, true); return this.finish(1 - f.i, 'TKO', 'Doctor Stoppage'); }
    this.rds.push(this.roundStats()); this.ev.push({ k: 'bell' });
    if (this.round >= this.o.rounds) {
      const tot = this.cards.map(c => c.reduce((t, r) => [t[0] + r[0], t[1] + r[1]], [0, 0]));
      if (tot.filter(t => t[0] > t[1]).length === tot.filter(t => t[1] > t[0]).length && Math.random() < .85) {
        const even = tot.find(t => t[0] === t[1]); if (even) even[Math.random() < .5 ? 0 : 1]++; // most even fights still get a winner
      }
      const wa = tot.filter(t => t[0] > t[1]).length, wb = tot.filter(t => t[1] > t[0]).length;
      const w = wa > wb ? 0 : wb > wa ? 1 : -1, top = Math.max(wa, wb);
      const how = w < 0 ? 'Draw' : top === 3 ? 'Unanimous' : wa && wb ? 'Split' : 'Majority';
      this.over = { w, type: w < 0 ? 'Draw' : 'Decision', how, round: this.round, time: this.clockUsed(), tot };
      this.ev.push({ k: 'end', type: 'Decision' });
    } else this.brk = true;
  }
  nextRound() {
    this.round++; this.t = 0; this.mark(); this.brk = false; this.pos = 'stand'; this.stall = 0;
    this.f.forEach((f, i) => { f.x = i ? 640 : 360; f.dir = i ? -1 : 1; f.rs = 0; f.rock = 0; f.stun = 0; f.hit = null; f.st = Math.min(100, f.st + 32 + this.A(f, 'cardio') / 3 + (this.has(f, 'wind') ? 14 : 0)); f.hp.h = Math.min(100, f.hp.h + 9 + (f.d.cutman || 0) * 2); if (f.d.cutman && Math.random() < f.d.cutman * .3) f.cut = Math.max(0, f.cut - 1); f.hp.b = Math.min(100, f.hp.b + 8); f.hp.l = Math.min(100, f.hp.l + 4); });
    this.ev.push({ k: 'bell' });
  }

  // ---- computer opponent ----
  ai(f, o, dt) {
    if (this.pos === 'stand' && f.block && (f.hold -= dt) <= 0) f.block = false;
    if (o.act && !o.act.done && !f.act && !f.seen) {
      f.seen = true;
      if (Math.random() < .1 + (f.pl.block || 0) + this.A(f, 'speed') / 330 && f.stun <= 0) { f.block = true; f.hold = .4; f.mv = 0; }
    }
    if (!o.act) f.seen = false;
    if ((f.think -= dt) > 0 || f.act || f.stun > 0) return;
    const skill = AK.reduce((t, k) => t + this.A(f, k), 0) / 8;
    f.think = rnd(.32, 1.05) * (1.3 - skill / 190) * (f.pl.think || 1) * .8 * this.o.pace + (this.o.pace - 1) * .62; f.block = false;
    if (this.pos === 'stand') {
      const d = Math.abs(f.x - o.x), w = {}, kicker = this.A(f, 'kicks') > this.A(f, 'hands');
      for (const [n, v] of Object.entries(STYLES[f.d.style].ai)) w[n] = (v * (n === 'shot' ? .22 : n === 'clinch' ? .45 : 1) + (f.pl.add?.[n] || 0) * (n === 'shot' ? .6 : 1)) * (f.pl.w?.[n] ?? 1);
      if (f.d.tech) for (const t of f.d.tech) if (SIGN.includes(t)) w[t] = { calf: 2.2, teep: 1.8, spin: .7, super: 1.1, bkick: .9, fknee: .5, selbow: 1.1 }[t] * (['calf'].includes(t) && f.pl === PLANS.legs ? 2 : 1) * (t !== 'teep' && f.pl === PLANS.finish ? 1.5 : 1);
      f.mv = 0;
      if (f.st < 18 || f.rock > 1) { f.mv = -f.dir; f.block = Math.random() < .5; f.hold = .5; return; }
      const reach = kicker ? 172 : 164;
      if (d > reach) { f.mv = f.dir; f.think = Math.min(f.think, .22); if (d > 205 || Math.random() < 1 - .25 / this.o.pace) return; }
      else if (Math.random() < .16 * (f.pl.back ?? 1)) { f.mv = -f.dir; f.think = Math.min(f.think, 1.1); return; }
      const opts = Object.keys(w).filter(n => w[n] > 0 && d < MV[n].r + 26);
      if (!opts.length) { f.mv = f.dir; f.think = .15; return; }
      let r = rnd(opts.reduce((t, n) => t + w[n], 0));
      for (const n of opts) if ((r -= w[n]) <= 0) { this.start(f.i, n, Math.random() < (this.has(f, 'body') ? .4 : .18)); break; }
      if (MV[f.act?.n]?.k === 'hands' && Math.random() < .55) f.think = .12; // combinations
    } else if (this.pos === 'clinch') {
      const g = this.A(f, 'wres') - this.A(o, 'wres');
      const n = Math.random() < .13 + g / 260 ? 'trip' : pick(['cpunch', 'knee', 'knee', 'elbow', g < 0 ? 'brk' : 'cpunch']);
      this.start(f.i, n); f.think *= .7;
    } else if (f.i === this.top) {
      const r = Math.random(), subby = this.A(f, 'bjj') / 100;
      if (this.gp >= 1 && r < (.006 + subby * .036 + (this.has(f, 'heel') ? .008 : 0) + (this.gp === 4 && this.has(f, 'rnc') ? .02 : 0)) * (this.gp > 1 ? 1.4 : .6)) this.start(f.i, 'tsub');
      else if (this.gp < 4 && r < .34) this.start(f.i, 'pass');
      else if (r < .5 && this.gp < 1 && this.A(f, 'hands') > this.A(f, 'wres') + 12) this.start(f.i, 'up');
      else this.start(f.i, Math.random() < .68 ? 'gpunch' : 'gelbow');
    } else {
      const r = Math.random();
      if (r < .16) { f.block = true; f.think = .6 * this.o.pace; }
      else if (this.gp <= 1 && r < .16 + this.A(f, 'bjj') / 5000 + (this.has(f, 'tri') ? .012 : 0)) this.start(f.i, 'bsub');
      else if (r < .75) this.start(f.i, 'getup'); else if (r < .92) this.start(f.i, 'sweep'); else this.start(f.i, 'bpunch');
    }
  }
}
function simFight(p, o, opt) {
  const F = new Fight(p, o, Object.assign({}, opt, { auto: [true, true] }));
  while (!F.over) { if (F.brk) F.nextRound(); F.step(.04); F.ev.length = 0; }
  return F;
}
