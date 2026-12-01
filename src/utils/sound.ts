let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/** Lively raffle-drum rolling tick while digits are spinning */
export function playSpinTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(760, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.042);
}

/** Crisp ascending bell chime when EACH of the 3 digits (1st, 2nd, 3rd) locks in */
export function playDigitRevealSound(step: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Ascending bright pitches: step 1 (G5) -> step 2 (B5) -> step 3 (D6)
  const pitches = [783.99, 987.77, 1174.66, 1318.51];
  const freq = pitches[Math.min(Math.max(step - 1, 0), pitches.length - 1)];

  // Crisp bell fundamental
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  gain1.gain.setValueAtTime(0.001, now);
  gain1.gain.exponentialRampToValueAtTime(0.24, now + 0.01);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.46);

  // Bright chime octave overtone
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  gain2.gain.setValueAtTime(0.001, now);
  gain2.gain.exponentialRampToValueAtTime(0.1, now + 0.008);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now);
  osc2.stop(now + 0.28);
}

function scheduleFireworkBurst(
  ctx: AudioContext,
  offsetSec: number,
  intensity = 1
): void {
  const start = ctx.currentTime + offsetSec;

  // Punchy firework pop
  const impactOsc = ctx.createOscillator();
  const impactGain = ctx.createGain();
  impactOsc.type = 'triangle';
  impactOsc.frequency.setValueAtTime(195, start);
  impactOsc.frequency.exponentialRampToValueAtTime(46, start + 0.17);

  impactGain.gain.setValueAtTime(0.001, start);
  impactGain.gain.exponentialRampToValueAtTime(0.26 * intensity, start + 0.01);
  impactGain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

  impactOsc.connect(impactGain);
  impactGain.connect(ctx.destination);
  impactOsc.start(start);
  impactOsc.stop(start + 0.24);

  // Sparkling crackle burst
  const burstNoise = ctx.createBufferSource();
  burstNoise.buffer = createNoiseBuffer(ctx, 0.44);
  const burstFilter = ctx.createBiquadFilter();
  burstFilter.type = 'bandpass';
  burstFilter.frequency.setValueAtTime(2100, start);
  burstFilter.frequency.exponentialRampToValueAtTime(620, start + 0.4);
  burstFilter.Q.value = 0.85;

  const burstGain = ctx.createGain();
  burstGain.gain.setValueAtTime(0.001, start);
  burstGain.gain.exponentialRampToValueAtTime(0.17 * intensity, start + 0.012);
  burstGain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

  burstNoise.connect(burstFilter);
  burstFilter.connect(burstGain);
  burstGain.connect(ctx.destination);
  burstNoise.start(start);
  burstNoise.stop(start + 0.44);
}

/**
 * Festive winter-Christmas celebration fanfare + firework bursts (~2.0s):
 * Joyful uplifting Christmas bell fanfare + dual celebratory fireworks & sleigh bells
 */
export function playCelebrationFanfare(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Dual celebratory firework bursts
  scheduleFireworkBurst(ctx, 0.0, 1.0);
  scheduleFireworkBurst(ctx, 0.42, 0.85);

  // Uplifting holiday fanfare phrase: C5 - E5 - G5 - C6 -> G5 - C6!
  const fanfareNotes = [
    { freq: 523.25, offset: 0.0, dur: 0.16 },  // C5
    { freq: 659.25, offset: 0.09, dur: 0.16 }, // E5
    { freq: 783.99, offset: 0.18, dur: 0.16 }, // G5
    { freq: 1046.5, offset: 0.27, dur: 0.28 }, // C6
    { freq: 783.99, offset: 0.5, dur: 0.18 },  // G5
    { freq: 1046.5, offset: 0.64, dur: 1.25 }, // C6 triumphant hold!
  ];

  fanfareNotes.forEach(({ freq, offset, dur }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.21, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  });

  // Rich celebratory major chord at final triumph peak (0.64s)
  const peakTime = now + 0.64;
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, peakTime);

    const vol = idx === 4 ? 0.045 : 0.07;
    gain.gain.setValueAtTime(0.001, peakTime);
    gain.gain.exponentialRampToValueAtTime(vol, peakTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, peakTime + 1.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(peakTime);
    osc.stop(peakTime + 1.38);
  });

  // Crisp sleigh-bell sparkles at 0.27s and 0.64s
  [0.27, 0.64].forEach((offset) => {
    const bellTime = now + offset;
    [2637, 3136, 3951, 4698].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, bellTime);

      gain.gain.setValueAtTime(0.0005, bellTime);
      gain.gain.exponentialRampToValueAtTime(0.022, bellTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, bellTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(bellTime);
      osc.stop(bellTime + 0.32);
    });
  });
}
