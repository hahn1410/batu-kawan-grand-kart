// All sound is synthesised: engine, tyres, nitro, and a three-station car radio.
const Snd = (() => {
  let A, master, eng, eng2, ef, eg, sk, nz, wind, rg, on = true, st = 0, step = 0, next = 0, noise;
  const STN = [
    { n: 'Cassia FM', t: 'Night drive synth', bpm: 112, root: 45, ch: [0, -4, 3, -2], sc: [0, 7, 12, 15, 19, 15, 12, 7], w: 'sawtooth', k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx' },
    { n: 'Kopi Lo-fi', t: 'Slow beats, black coffee', bpm: 78, root: 48, ch: [0, 5, -3, -5], sc: [0, 4, 7, 11, 14, 11, 7, 4], w: 'triangle', k: 'x.....x.x.......', s: '....x.......x..x', h: 'x.xxx.x.x.xxx.x.' },
    { n: 'Jambatan Funk', t: '24 km of bass', bpm: 104, root: 40, ch: [0, 0, 5, 3], sc: [0, 10, 12, 0, 15, 12, 10, 7], w: 'square', k: 'x..x..x...x.x...', s: '....x..x....x...', h: 'xxxxx.xxxxxxx.xx' }, { n: 'Radio off', t: '' }];
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const osc = (f, t, d, w, v, lp, to) => { const o = A.createOscillator(), g = A.createGain(), l = A.createBiquadFilter(); o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); l.frequency.value = lp || 9000; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(l).connect(g).connect(rg); o.start(t); o.stop(t + d + .02); return g; };
  const hit = (t, d, v, hp, out = rg) => { const s = A.createBufferSource(), g = A.createGain(), f = A.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d); };
  function seq() {
    const S = STN[st]; if (!A || !S.bpm) return; if (next < A.currentTime) next = A.currentTime + .05;
    while (next < A.currentTime + .25) {
      const i = step % 16, bar = Math.floor(step / 16) % 4, r = S.root + S.ch[bar], t = next;
      if (S.k[i] === 'x') osc(130, t, .22, 'sine', .7, 2000, 42); if (S.s[i] === 'x') { hit(t, .16, .28, 1400); osc(190, t, .1, 'triangle', .2, 3000, 120); } if (S.h[i] === 'x') hit(t, .04, .07, 8000);
      if (i % 2 === 0) osc(mf(r - 12 + (i % 8 === 6 ? 12 : 0)), t, .22, S.w, .2, 480 + 260 * Math.sin(step * .05));
      if ((step * 5 + bar) % 3 !== 1) osc(mf(r + 12 + S.sc[(i + bar) % 8]), t, .28, S.w === 'square' ? 'square' : S.w, .055, 1500 + 900 * Math.sin(step * .03));
      if (i === 0) for (const k of [0, S.sc[1] === 4 ? 4 : 3, 7, 10]) { const g = osc(mf(r + 12 + k), t, 1.9, 'triangle', .06, 1400); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.06, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + 1.9); }
      next += 60 / S.bpm / 4; step++;
    }
  }
  return {
    start() {
      if (A) { A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { A = new C(); } catch (e) { return; }
      master = A.createGain(); master.gain.value = on ? .55 : 0; const cp = A.createDynamicsCompressor(); master.connect(cp).connect(A.destination); rg = A.createGain(); rg.gain.value = .5; rg.connect(master);
      noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      eng = A.createOscillator(); eng.type = 'sawtooth'; eng2 = A.createOscillator(); eng2.type = 'square'; ef = A.createBiquadFilter(); ef.frequency.value = 500; ef.Q.value = 3; eg = A.createGain(); eg.gain.value = 0; eng.connect(ef); eng2.connect(ef); ef.connect(eg).connect(master); eng.start(); eng2.start();
      const loop = (type, f, q) => { const s = A.createBufferSource(); s.buffer = noise; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(master); s.start(); return g; };
      sk = loop('bandpass', 1500, 5); nz = loop('bandpass', 700, .8); wind = loop('lowpass', 420, .3); setInterval(seq, 80);
    },
    update(sp, thr, skid, boost, active) { if (!A) return; const t = A.currentTime, g = Math.min(4, Math.floor(sp / 8.5)), r = active ? 62 + (sp - g * 8.5) * 7 + g * 20 + thr * 14 : 50; eng.frequency.setTargetAtTime(r, t, .05); eng2.frequency.setTargetAtTime(r * 2.02, t, .05); ef.frequency.setTargetAtTime(320 + sp * 26 + thr * 420, t, .06); eg.gain.setTargetAtTime(active ? .055 + thr * .06 : 0, t, .08); sk.gain.setTargetAtTime(active ? skid * .3 : 0, t, .05); nz.gain.setTargetAtTime(active && boost ? .32 : 0, t, .08); wind.gain.setTargetAtTime(active ? Math.min(.22, sp * sp / 6000) : 0, t, .1); },
    beep(f, d = .18, v = .3) { if (!A) return; const o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(v, A.currentTime); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + d); o.connect(g).connect(master); o.start(); o.stop(A.currentTime + d); },
    cash() { this.beep(1320, .07, .1); setTimeout(() => this.beep(1980, .16, .1), 60); }, crash(v) { if (A) hit(A.currentTime, .22, Math.min(.7, v), 180, master); },
    station() { st = (st + 1) % STN.length; step = 0; if (rg) { rg.gain.setTargetAtTime(STN[st].bpm ? .5 : 0, A.currentTime, .05); hit(A.currentTime, .3, .2, 900, master); } return STN[st]; }, get now() { return STN[st]; },
    mute() { on = !on; if (master) master.gain.setTargetAtTime(on ? .55 : 0, A.currentTime, .03); return on; }, pause(p) { if (A) p ? A.suspend() : A.resume(); }
  };
})();
