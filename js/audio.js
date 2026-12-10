/* موسیقی و صدای باران، همه با Web Audio ساخته می‌شوند (بدون فایل صوتی، کاملاً آفلاین) */
window.Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, master, sadBus, happyBus, send, rainGain, noiseBuf;
  let mode = 'sad', step = 0, nextTime = 0, timer = null, muted = false, started = false;
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);

  function reverbIR(sec, decay) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function build() {
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain(); master.gain.value = 0;
    master.connect(comp); comp.connect(ctx.destination);

    const conv = ctx.createConvolver(); conv.buffer = reverbIR(3.4, 2.4);
    send = ctx.createGain(); send.gain.value = 0.45;
    send.connect(conv); conv.connect(master);

    sadBus = ctx.createGain(); happyBus = ctx.createGain(); happyBus.gain.value = 0;
    [sadBus, happyBus].forEach(b => { b.connect(master); b.connect(send); });

    // نویز باران
    const len = ctx.sampleRate * 3;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = w * 0.5 + last * 6; }
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    rainGain = ctx.createGain(); rainGain.gain.value = 0;
    src.connect(hp); hp.connect(lp); lp.connect(rainGain); rainGain.connect(master);
    src.start();
  }

  function pluck(freq, t, dur, vol, bus, bright = 2600, type = 'triangle') {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2; g2.gain.value = 0.25;
    f.type = 'lowpass'; f.frequency.setValueAtTime(bright, t); f.frequency.exponentialRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(bus);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function bell(freq, t, dur, vol, bus) {
    [[1, 1], [2.76, 0.25], [5.4, 0.08]].forEach(([r, a]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq * r;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / r ** 0.3);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function tick(t, vol) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(happyBus); s.start(t, Math.random() * 2, 0.06);
  }
  function chirp(t) {
    const o = ctx.createOscillator(), g = ctx.createGain(), base = 2400 + Math.random() * 1200;
    o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 1.5, t + 0.08); o.frequency.exponentialRampToValueAtTime(base * 1.1, t + 0.16);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(happyBus); o.start(t); o.stop(t + 0.2);
  }

  /* آهنگ غمگین: Am F C G، آرپژ آرام + ملودی کم‌صدا */
  const SAD = [
    { arp: [45, 52, 57, 60, 64, 60, 57, 52], mel: { 0: 76, 4: 72 } },
    { arp: [41, 48, 53, 57, 60, 57, 53, 48], mel: { 0: 72, 4: 69 } },
    { arp: [48, 55, 60, 64, 67, 64, 60, 55], mel: { 0: 76, 3: 74, 6: 72 } },
    { arp: [43, 50, 55, 59, 62, 59, 55, 50], mel: { 0: 74, 4: 71 } },
  ];
  /* آهنگ شاد: C G Am F */
  const HAPPY = [
    { bass: 48, arp: [60, 64, 67, 72, 67, 64, 60, 64] },
    { bass: 43, arp: [59, 62, 67, 71, 67, 62, 59, 62] },
    { bass: 45, arp: [60, 64, 69, 72, 69, 64, 60, 64] },
    { bass: 41, arp: [57, 60, 65, 69, 65, 60, 57, 60] },
  ];
  const PENT = [72, 74, 76, 79, 81, 84];

  const stepDur = () => mode === 'sad' ? 60 / 62 / 2 : 60 / 118 / 2;

  function playStep(s, t) {
    const bar = Math.floor(s / 8) % 4, i = s % 8;
    if (mode === 'sad') {
      const c = SAD[bar];
      pluck(midi(c.arp[i]), t, 2.4, i === 0 ? 0.17 : 0.1, sadBus, 1800);
      if (c.mel[i] && Math.random() > 0.2) pluck(midi(c.mel[i]), t, 2.8, 0.09, sadBus, 2200, 'sine');
    } else {
      const c = HAPPY[bar];
      if (i === 0 || i === 4) pluck(midi(c.bass), t, 0.7, 0.18, happyBus, 900, 'sine');
      pluck(midi(c.arp[i]), t, 0.6, 0.09, happyBus, 3500);
      if (i % 2 === 1) tick(t, 0.05);
      if (i % 2 === 0 && Math.random() < 0.5) bell(midi(PENT[Math.floor(Math.random() * PENT.length)]), t, 1.2, 0.07, happyBus);
      if (i === 5 && Math.random() < 0.25) chirp(t + 0.05);
    }
  }

  function tickScheduler() {
    while (nextTime < ctx.currentTime + 0.6) { playStep(step, nextTime); nextTime += stepDur(); step++; }
  }

  function ramp(param, v, sec) {
    param.cancelScheduledValues(ctx.currentTime);
    param.setValueAtTime(param.value, ctx.currentTime);
    param.linearRampToValueAtTime(v, ctx.currentTime + sec);
  }

  return {
    start() {
      if (started || !AC) return; started = true;
      build(); ctx.resume();
      nextTime = ctx.currentTime + 0.3;
      timer = setInterval(tickScheduler, 120);
      ramp(master.gain, muted ? 0 : 0.9, 6);
      ramp(rainGain.gain, 0.3, 8);
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) ctx.suspend(); else ctx.resume();
      });
    },
    toHappy() {
      if (!started) return;
      mode = 'happy'; step = 0; nextTime = ctx.currentTime + 0.4;
      ramp(sadBus.gain, 0, 3); ramp(happyBus.gain, 1, 3); ramp(rainGain.gain, 0, 4);
    },
    toggleMute() {
      muted = !muted;
      if (started) ramp(master.gain, muted ? 0 : 0.9, 0.5);
      return muted;
    },
  };
})();
