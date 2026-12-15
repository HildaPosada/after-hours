let ctx,
  enabled = false,
  track = new Audio(),
  beat = 0;
function note(freq, duration = 1, volume = 0.05, pan = 0) {
  if (!enabled) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    p = ctx.createStereoPanner(),
    t = ctx.currentTime;
  p.pan.value = pan;
  o.frequency.value = freq;
  g.gain.value = 0.0001;
  g.gain.exponentialRampToValueAtTime(volume, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(p).connect(ctx.destination);
  o.start();
  o.stop(t + duration);
}
function speak(src) {
  track.onended = null;
  track.pause();
  if (enabled && src) {
    track.src = src;
    track.play().catch(() => {});
  }
}
function toggleSound() {
  enabled = !enabled;
  if (!ctx) {
    ctx = new AudioContext();
    const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 0.024 - 0.012;
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.connect(ctx.destination);
    s.start();
    setInterval(() => {
      if (!enabled) return;
      note(
        [146.83, 220, 293.66, 233.08, 146.83, 196, 174.61, 110][beat % 8],
        4,
        0.032,
        Math.sin(beat),
      );
      if (beat % 4 === 0) note(73.42, 7, 0.065);
      if (beat % 12 === 4)
        for (let i = 0; i < 15; i++)
          note(32 + Math.random() * 40, 2 + Math.random() * 3, 0.019, -0.7);
      beat++;
    }, 1150);
  }
  if (enabled) {
    ctx.resume();
    note(392);
  } else {
    ctx.suspend();
    track.pause();
  }
  document.querySelector("#sound").textContent =
    "♫ Sound " + (enabled ? "on" : "off");
}
