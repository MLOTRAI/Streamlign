// Goes by itself to the stream that gets loud. Every sound passes a meter first, so streams that are not heard are measured too.
// Streams are not equally loud by nature: each is compared with its own usual loudness as well.

const FLOOR = -62, STAY = 5000, LEAD = 5, SURE = 700;

// Choice between levels, apart from the sound itself. levels: decibels now, null when a stream is off.
export class Chooser {
  constructor(n) { this.short = Array(n).fill(null); this.usual = Array(n).fill(null); this.since = -1e9; this.other = null; }

  pick(ear, levels, now) {
    const dt = Math.min(500, Math.max(1, now - (this.last ?? now - 80)));
    this.last = now;
    const score = levels.map((l, i) => {
      if (l == null) { this.short[i] = null; return null; }
      l = Math.max(FLOOR, l);
      // rises fast, falls slowly, so that breaths between words do not count as silence
      const s = this.short[i] ?? l, k = 1 - Math.exp(-dt / (l > s ? 700 : 1400));
      this.short[i] = s + (l - s) * k;
      this.usual[i] ??= -32;
      this.usual[i] += (this.short[i] - this.usual[i]) * (1 - Math.exp(-dt / 45000));
      return this.short[i] <= FLOOR + 6 ? FLOOR : this.short[i] - 0.6 * Math.max(-50, this.usual[i]);
    });
    let best = ear;
    score.forEach((s, i) => { if (s != null && (score[best] == null || s > score[best])) best = i; });
    if (best === ear) { this.other = null; return ear; }
    if (score[ear] == null) { this.since = now; this.other = null; return best; }        // the heard one went off air
    if (score[best] < score[ear] + LEAD) { this.other = null; return ear; }
    if (this.other !== best) { this.other = best; this.began = now; }
    if (now - this.began < SURE || now - this.since < STAY) return ear;
    this.since = now;
    this.other = null;
    return best;
  }
}

const limiter = (ctx) => { const c = ctx.createDynamicsCompressor(); Object.entries({ threshold: -3, knee: 3, ratio: 20, attack: 0.002, release: 0.12 }).forEach(([k, v]) => { c[k].value = v; }); c.connect(ctx.destination); return c; };

// The loudness of one video, up to twice as loud as it is. Its sound is only taken over when that is asked for.
export class Louder {
  constructor(video) { this.video = video; }

  async set(v) {
    this.want = v;
    if (!this.gain) {
      this.video.volume = Math.min(1, v);
      if (v <= 1) return;
      this.ctx ||= new AudioContext({ latencyHint: 'balanced' });
      await Promise.race([this.ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
      if (this.ctx.state !== 'running' || this.closed || this.gain) return;
      this.gain = this.ctx.createGain();
      this.ctx.createMediaElementSource(this.video).connect(this.gain).connect(limiter(this.ctx));
    }
    this.video.volume = 1;
    this.gain.gain.value = this.want;
  }

  close() { this.closed = true; this.ctx?.close().catch(() => {}); }
}

export class Loudest {
  constructor(decks) { this.decks = decks; this.choose = new Chooser(decks.length); this.data = new Float32Array(2048); this.ready = false; }

  // The sounds are only taken over when the meter really runs, otherwise everything would fall silent.
  async open() {
    if (this.ready) return true;
    this.ctx ||= new AudioContext({ latencyHint: 'balanced' });
    await Promise.race([this.ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    if (this.ctx.state !== 'running' || this.closed) return false;
    this.lines ||= this.decks.map((d) => {
      const meter = this.ctx.createAnalyser(), gain = this.ctx.createGain();
      meter.fftSize = 2048;
      gain.gain.value = 0;
      const from = this.ctx.createMediaElementSource(d.video);
      from.connect(meter);
      from.connect(gain).connect(this.ctx.destination);
      return { meter, gain };
    });
    this.ready = true;
    return true;
  }

  // Above the loudness of the stream a limiter keeps loud moments from crackling.
  boost(on) {
    if (!this.ready || on === Boolean(this.boosted)) return;
    this.boosted = on;
    this.limit ||= limiter(this.ctx);
    for (const { gain } of this.lines) { gain.disconnect(); gain.connect(on ? this.limit : this.ctx.destination); }
  }

  set(i, v) { this.lines[i].gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.06); }

  levels() {
    return this.decks.map((d, i) => {
      if (!d.on || d.trouble || !d.ready()) return null;
      this.lines[i].meter.getFloatTimeDomainData(this.data);
      let sum = 0;
      for (const x of this.data) sum += x * x;
      return 10 * Math.log10(sum / this.data.length + 1e-10);
    });
  }

  pick(ear, now) { return this.choose.pick(ear, this.levels(), now); }

  close() { this.closed = true; this.ready = false; this.ctx?.close().catch(() => {}); }
}
