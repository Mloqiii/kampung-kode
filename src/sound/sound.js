// All music and effects are made here from simple waves. No sound files.
import { hz, parse, songs, triad } from './songs.js';

const DRUMS = { // k kick, s snare, h hat, t hand drum; one letter an eighth
  none: '........', soft: 'k.h.s.h.', lofi: 'k..hs.k.', march: 'k.hks.hh', fast: 'khshkhsh', kompang: 't.tt.t.t' };
// [from Hz, to Hz, start, length, wave, loudness]; the wave 'noise' ignores pitch and filters at `from`
const FX = {
  click: [[620, 620, 0, 0.03, 'square', 0.3]], step: [[260, 120, 0, 0.04, 'triangle', 0.25]], key: [[1500, 1200, 0, 0.015, 'square', 0.12]],
  door: [[190, 260, 0, 0.09, 'triangle', 0.7], [330, 330, 0.09, 0.12, 'triangle', 0.5]], close: [[300, 180, 0, 0.09, 'triangle', 0.5]],
  buy: [[988, 988, 0, 0.07, 'square', 0.4], [1319, 1319, 0.07, 0.22, 'square', 0.4]], coin: [[1319, 1319, 0, 0.05, 'square', 0.35], [1760, 1760, 0.05, 0.15, 'square', 0.35]],
  eat: [[500, 200, 0, 0.05, 'noise', 0.6], [600, 200, 0.12, 0.05, 'noise', 0.6], [440, 660, 0.24, 0.12, 'triangle', 0.6]],
  win: [[523, 523, 0, 0.1, 'square', 0.4], [659, 659, 0.1, 0.1, 'square', 0.4], [784, 784, 0.2, 0.1, 'square', 0.4], [1047, 1047, 0.3, 0.4, 'square', 0.4], [262, 262, 0.3, 0.4, 'triangle', 0.7]],
  promoted: [392, 523, 659, 784, 659, 784, 1047].map((f, i) => [f, f, i * 0.11, i === 6 ? 0.6 : 0.12, 'square', 0.4]).concat([[131, 131, 0.66, 0.6, 'triangle', 0.8]]),
  ready: [[659, 659, 0, 0.08, 'square', 0.3], [880, 880, 0.08, 0.16, 'square', 0.3]], badge: [784, 988, 1175, 1568].map((f, i) => [f, f, i * 0.07, 0.2, 'triangle', 0.7]), quest: [587, 740, 880].map((f, i) => [f, f, i * 0.09, 0.18, 'square', 0.35]),
  no: [[200, 150, 0, 0.1, 'square', 0.35], [150, 110, 0.12, 0.16, 'square', 0.35]], sleep: [523, 440, 349, 262].map((f, i) => [f, f, i * 0.16, 0.3, 'sine', 0.7]), heart: [[660, 660, 0, 0.1, 'sine', 0.7], [990, 990, 0.1, 0.25, 'sine', 0.7]], chat: [[420, 520, 0, 0.05, 'square', 0.25], [520, 440, 0.07, 0.05, 'square', 0.25], [470, 600, 0.14, 0.06, 'square', 0.25]],
  splash: [[1400, 300, 0, 0.3, 'noise', 0.8]], bite: [[880, 880, 0, 0.07, 'square', 0.5], [880, 880, 0.12, 0.07, 'square', 0.5]], reel: [0, 1, 2, 3].map(i => [900, 1000, i * 0.05, 0.02, 'square', 0.25]),
  plant: [[180, 90, 0, 0.12, 'triangle', 0.8], [500, 200, 0.02, 0.08, 'noise', 0.3]], harvest: [[330, 660, 0, 0.12, 'triangle', 0.8], [880, 880, 0.12, 0.14, 'square', 0.3]], hit: [[300, 90, 0, 0.16, 'square', 0.4], [900, 200, 0, 0.12, 'noise', 0.5]], over: [392, 330, 262, 196].map((f, i) => [f, f, i * 0.14, 0.2, 'square', 0.35]), flip: [[700, 900, 0, 0.04, 'triangle', 0.5]], tick: [[1000, 1000, 0, 0.02, 'square', 0.2]],
  cat: [[700, 950, 0, 0.12, 'triangle', 0.6], [950, 600, 0.12, 0.2, 'triangle', 0.6]], chicken: [[600, 800, 0, 0.05, 'square', 0.3], [600, 800, 0.1, 0.05, 'square', 0.3], [900, 700, 0.2, 0.15, 'square', 0.3]], rabbit: [[1200, 1500, 0, 0.05, 'sine', 0.5]], turtle: [[160, 130, 0, 0.25, 'triangle', 0.8]], bird: [0, 1, 2].map(i => [1800, 2400, i * 0.09, 0.06, 'sine', 0.5]), goat: [0, 1, 2, 3, 4].map(i => [430 - i * 12, 390 - i * 12, i * 0.06, 0.05, 'square', 0.35]),
  firework: [[300, 1200, 0, 0.35, 'sine', 0.25], [800, 200, 0.38, 0.4, 'noise', 0.5]],
};
export const effects = Object.keys(FX);

export class Sound {
  constructor(volume = { music: 6, fx: 7 }) { this.volume = volume; this.want = null; this.now = null; }
  // Browsers only allow sound after a click or a key, so this is called from one.
  start(ctx) {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); return; }
    try { ctx ??= new AudioContext(); } catch { return; }
    this.ctx = ctx;
    const gain = to => { const g = ctx.createGain(); g.connect(to); return g; };
    const soft = ctx.createDynamicsCompressor(); soft.threshold.value = -14; soft.connect(ctx.destination);
    this.music = gain(soft); this.fx = gain(soft);
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf; this.level();
    this.timer = setInterval(() => this.tick(), 80);
  }
  level(v = this.volume) { this.volume = v; if (!this.ctx) return; this.music.gain.value = (v.music / 10) ** 1.6 * 0.5; this.fx.gain.value = (v.fx / 10) ** 1.6 * 0.5; }
  hide(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); }

  voice(out, wave, f, f2, t, long, vol, attack = 0.005) {
    const c = this.ctx, g = c.createGain(); let o;
    if (wave === 'noise') { o = c.createBufferSource(); o.buffer = this.noise; o.loop = true; const q = c.createBiquadFilter(); q.type = f > 4000 ? 'highpass' : 'bandpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + long); o.connect(q).connect(g); }
    else { o = c.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + long); o.connect(g); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, long * 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + long + 0.03);
    g.connect(out); o.start(t); o.stop(t + long + 0.05);
  }
  play(name) { // a sound effect
    if (!this.ctx || !this.volume.fx || this.ctx.state !== 'running') return;
    for (const [f, f2, at, long, wave, vol] of FX[name]) this.voice(this.fx, wave, f, f2, this.ctx.currentTime + 0.01 + at, long, vol * (wave === 'square' ? 0.45 : 1));
  }
  song(id) { this.want = id; }
  rain(on) {
    if (!this.ctx || !!this.drops === !!on) return;
    if (!on) { this.drops.stop(); this.drops = null; return; }
    const o = this.drops = this.ctx.createBufferSource(), q = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); o.buffer = this.noise; o.loop = true; q.type = 'lowpass'; q.frequency.value = 1100; g.gain.value = 0.09; o.connect(q).connect(g).connect(this.fx); o.start();
  }

  tick(ahead = 0.3) {
    const c = this.ctx, n = this.now;
    if (n?.id !== this.want) {
      if (n) { n.out.gain.setTargetAtTime(0, c.currentTime, 0.2); setTimeout(() => n.out.disconnect(), 1500); }
      this.now = null;
      if (!this.want) return;
      const s = songs[this.want], out = c.createGain(), echo = c.createDelay(1), back = c.createGain(); out.gain.value = 1; out.connect(this.music);
      echo.delayTime.value = 45 / s.bpm; back.gain.value = 0.22; echo.connect(back).connect(out);
      this.now = { id: this.want, s, ...parse(s), out, echo, step: 0, next: c.currentTime + (n ? 0.5 : 0.1) };
    }
    const p = this.now;
    if (p.next < c.currentTime - 0.5) p.next = c.currentTime + 0.05; // the browser slept: carry on from here
    while (p.next < c.currentTime + ahead) { this.beat(p, p.step % p.steps.length, p.next); p.next += 30 / p.s.bpm; p.step++; }
  }
  beat(p, i, t) {
    const E = 30 / p.s.bpm, [r, third, fifth] = triad(p.chords[i >> 3]), k = i % 8, quiet = p.s.drums === 'none';
    for (const n of p.notes) if (n.at === i) for (const out of [p.out, p.echo]) this.voice(out, p.s.lead, hz(n.m), hz(n.m), t, n.long * E * 0.92, p.s.lead === 'square' ? 0.13 : 0.3, quiet ? 0.04 : 0.008);
    if (k === 0 || k === 4 || (k === 6 && !quiet)) this.voice(p.out, 'triangle', hz(36 + (k === 4 ? fifth : r)), hz(36 + (k === 4 ? fifth : r)), t, E * (quiet ? 3.4 : 1.6), 0.34);
    if (quiet ? k % 2 === 0 : k % 2 === 1 || p.s.drums === 'fast') { const m = 60 + [r, third, fifth, third][(quiet ? k / 2 : k >> 1) % 4]; this.voice(p.out, quiet ? 'sine' : 'square', hz(m), hz(m), t, E * (quiet ? 1.8 : 0.5), quiet ? 0.12 : 0.035); }
    const d = DRUMS[p.s.drums][k];
    if (d === 'k') this.voice(p.out, 'sine', 130, 45, t, 0.14, 0.5); if (d === 's') this.voice(p.out, 'noise', 1800, 1200, t, 0.09, 0.22); if (d === 'h') this.voice(p.out, 'noise', 7000, 7000, t, 0.03, 0.08); if (d === 't') this.voice(p.out, 'triangle', k % 3 ? 190 : 140, 80, t, 0.12, 0.42);
  }
}
