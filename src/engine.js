'use strict';
/* Focera audio engine — React Native port (react-native-audio-api).
   The Layer class below is ported verbatim from the web app's app.js:
   same generators, same parameters, same sound. Master chain is
   master gain -> destination, with a generated stereo reverb send —
   the web engine's compressor is omitted (see the build 9 note in
   buildContext). Pause fades the master
   gain; the context is never suspended (iOS resume is unreliable).

   LAUNCH SAFETY (build 7 fix): react-native-audio-api runs its native
   install() the moment its module is evaluated, so it is NEVER imported
   at module scope. Build 6 imported it on the boot path
   (App -> store -> engine), so a native install failure killed the app
   before first render — Apple rejected it: "The app crashed after the
   initial launch." The library is now require()d lazily, inside
   try/catch, at first actual audio use; if loading or context creation
   fails, the app keeps running without sound instead of crashing. */

// The lazily-loaded react-native-audio-api module (null until first use).
let audioApi = null;
let audioApiFailed = false;
// Lock-screen listeners requested before the library was loaded
// (wireLockScreenControls runs at boot); flushed on successful load.
const pendingLockListeners = [];

/* BUILD 8 — deferred, observable audio init.
   Build 7 device test (real iPhone, TestFlight): the app launched
   and rendered, but there was NO AUDIO, sound taps appeared dead, and
   the app eventually froze. The structural problem: all audio setup —
   require() of the library (which synchronously runs its native
   install()), the session calls, new AudioContext() and the buffer
   generation — happened synchronously INSIDE the first tap handler
   (store.playSound/playMix -> unlockAudio -> ensureCtx). If any step
   failed on device, the failure was latched silently: Layer threw,
   the store caught it and returned with no state change, so a tap on
   a sound did literally nothing — no sound, no row flip, no message.
   And because a failed context creation was never cached, EVERY later
   audio tap re-ran the whole expensive native init synchronously,
   stalling the JS thread until the app felt (and finally was) frozen.

   Build 8 therefore initializes the engine ONCE, asynchronously,
   shortly after first render (App.js calls initAudio), never inside a
   tap. Taps that arrive before the context exists replay through the
   init promise instead of doing native work themselves. Failures are
   recorded (getAudioStatus) and surfaced to the user (App toast +
   a line in Settings) instead of being swallowed. */
let audioStatus = 'idle'; // 'idle' | 'starting' | 'ready' | 'unavailable'
let audioError = null;    // last init failure message, shown in Settings
let initPromise = null;
const unavailableListeners = new Set();

export function getAudioStatus(){ return { status: audioStatus, error: audioError }; }
export function onAudioUnavailable(fn){
  unavailableListeners.add(fn);
  return () => unavailableListeners.delete(fn);
}
function markUnavailable(err){
  const was = audioStatus;
  audioStatus = 'unavailable';
  audioError = err ? String((err && err.message) || err) : 'unknown audio error';
  initPromise = null;
  if (was !== 'unavailable') unavailableListeners.forEach(fn => { try { fn(audioError); } catch {} });
}
// Build 9: runtime audio failures outside init (e.g. a Layer that
// failed to construct in the store) go through the same channel, so
// they surface in Settings instead of vanishing into a silent catch.
export function noteAudioError(err){
  console.warn('[focera] audio error', err);
  markUnavailable(err);
}

function registerLockListener(name, cb){
  const mgr = audioApi && audioApi.PlaybackNotificationManager;
  if (mgr && mgr.addEventListener) return mgr.addEventListener(name, cb);
  return null;
}

function loadAudioApi(){
  if (audioApi) return audioApi;
  if (audioApiFailed) return null;
  try {
    audioApi = require('react-native-audio-api');
  } catch(e) {
    audioApi = null;
    audioApiFailed = true;
    console.warn('[focera] audio library failed to load; continuing without audio', e);
    return null;
  }
  if (!audioApi || typeof audioApi.AudioContext !== 'function') {
    audioApi = null;
    audioApiFailed = true;
    console.warn('[focera] audio library loaded without an AudioContext; continuing without audio');
    return null;
  }
  if (pendingLockListeners.length) {
    const queued = pendingLockListeners.splice(0, pendingLockListeners.length);
    queued.forEach(({ name, cb }) => { try { registerLockListener(name, cb); } catch {} });
  }
  return audioApi;
}

let ctx = null, master = null, reverbSend = null, noiseBuffers = {};

// Build the context + master graph. Synchronous native work — called
// ONLY from initAudio (post-render, off the tap path), never from a
// tap handler. Returns true on success; on failure it records the
// reason via markUnavailable and leaves ctx null.
function buildContext(api){
  const { AudioContext, AudioManager } = api;
  try {
    // Background playback session: iOS category 'playback' (plays with the
    // phone locked / silent switch on, like the web media-element trick).
    if (AudioManager && AudioManager.setSystemOptions) {
      AudioManager.setSystemOptions({
        ios: { category: 'playback', mode: 'default', options: ['mixWithOthers'] },
        android: {},
      });
    }
  } catch(e) {}
  try {
    ctx = new AudioContext();
  // BUILD 9: no DynamicsCompressor. react-native-audio-api 1.0.2 does
  // not implement it at all (officially "Not yet available") — the web
  // engine has it natively, so the ported call survived every static
  // check and then threw "undefined is not a function" on device,
  // killing audio init in builds 6, 7 and 8 alike. Master now runs
  // straight to the destination, trimmed to 0.8 for the clipping
  // headroom the compressor used to provide.
  master = ctx.createGain(); master.gain.value = 0.8;
  master.connect(ctx.destination);
  // Generated room reverb: makes piano/guitar/trumpet/nature feel real.
  const irLen = Math.floor(ctx.sampleRate * 2.4);
  const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++){
    const d = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/irLen, 2.6);
    }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    reverbSend = ctx.createGain(); reverbSend.gain.value = 1;
    reverbSend.connect(verb); verb.connect(wet); wet.connect(ctx.destination);
    const len = ctx.sampleRate * 4;
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const wd = white.getChannelData(0);
    for (let i=0;i<len;i++) wd[i] = Math.random()*2-1;
    const brown = ctx.createBuffer(1, len, ctx.sampleRate);
    const bd = brown.getChannelData(0); let last = 0;
    for (let i=0;i<len;i++){ const w = Math.random()*2-1; last = (last + 0.02*w) / 1.02; bd[i] = last * 3.2; }
    const pink = ctx.createBuffer(1, len, ctx.sampleRate);
    const pd = pink.getChannelData(0); let b0=0,b1=0,b2=0;
    for (let i=0;i<len;i++){ const w = Math.random()*2-1;
      b0 = 0.997*b0 + 0.029*w; b1 = 0.985*b1 + 0.032*w; b2 = 0.95*b2 + 0.048*w;
      pd[i] = (b0+b1+b2+w*0.05) * 2.4; }
    noiseBuffers = {white, brown, pink};
    } catch(e) {
      // Audio setup failed partway: drop every partial reference so no
      // caller can touch a half-built graph, and record why — build 7
      // swallowed this, which is why dead audio looked like dead taps.
      console.warn('[focera] audio context setup failed; continuing without audio', e);
      ctx = null; master = null; reverbSend = null; noiseBuffers = {};
      markUnavailable(e);
      return false;
    }
    return true;
  }

// Initialize the audio engine once. Safe to call any number of times:
// concurrent calls share one promise, a successful init is cached, and
// a failed init may be retried by a later call (e.g. the next tap) —
// but the retry is async and never blocks the tap that triggered it.
// Resolves true when a context exists, false when audio is unavailable.
export function initAudio(){
  if (ctx) { audioStatus = 'ready'; return Promise.resolve(true); }
  if (initPromise) return initPromise;
  audioStatus = 'starting';
  initPromise = (async () => {
    const api = loadAudioApi();
    if (!api) {
      if (audioStatus !== 'unavailable') markUnavailable(audioError || 'audio library failed to load');
      initPromise = null;
      return false;
    }
    if (!buildContext(api)) { initPromise = null; return false; }
    // Activate the session and start the context, awaited here — the
    // library creates contexts 'suspended' and resume() is a promise;
    // build 7 fired it un-awaited from inside taps and never checked
    // the result, so a failed activation stayed invisible.
    const { AudioManager } = api;
    try {
      if (AudioManager && AudioManager.setAudioSessionActivity) {
        await AudioManager.setAudioSessionActivity(true);
      }
    } catch(e) {}
    try { await ctx.resume(); } catch(e) {}
    // Verify the context actually started (build 9 hardening): build 8
    // set 'ready' unconditionally, so a context stuck 'suspended' after
    // resume would have lied about being usable. Record anything other
    // than 'running' through the same Settings-visible channel.
    if (!ctx || ctx.state !== 'running') {
      markUnavailable(new Error('audio context did not start (state: ' + (ctx ? ctx.state : 'none') + ')'));
      return false;
    }
    audioStatus = 'ready';
    initPromise = null;
    return true;
  })();
  return initPromise;
}

export function ensureCtx(){
  // Sync accessor for code that can only run once audio exists (Layer,
  // chime, timers). It NEVER does native setup inline anymore: if the
  // context isn't built yet it kicks off the async init and reports
  // "not ready", so callers degrade instead of stalling a tap.
  if (ctx) return ctx;
  initAudio().catch(() => {});
  return null;
}
export function unlockAudio(){
  // Called from playback entry points. Must never throw and never
  // block: with no context yet it just makes sure init is under way;
  // with one, it nudges a suspended context back to running and plays
  // the silent-buffer kick (same trick as web).
  try {
    if (!ctx) { initAudio().catch(() => {}); return; }
    if (ctx.state === 'suspended') {
      try { const p = ctx.resume(); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch(e) {}
    }
    try {
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      s.connect(ctx.destination); s.start(0);
    } catch(e) {}
  } catch {}
}
export function getCtx(){ return ctx; }
export function getMaster(){ return master; }
export function setLockScreenInfo(info){
  // Lock-screen / Now Playing controls via the library's
  // PlaybackNotificationManager (MPNowPlayingInfo on iOS). Only touches
  // the library when it is already loaded (i.e. something is playing);
  // it never loads the library just to update metadata.
  try {
    const mgr = audioApi && audioApi.PlaybackNotificationManager;
    if (mgr) {
      const p = mgr.show({
        title: info.title, artist: info.artist, album: info.album || 'Focera',
        state: info.state || 'playing',
      });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch(e) {}
}
export function hideLockScreen(){
  try {
    const mgr = audioApi && audioApi.PlaybackNotificationManager;
    if (mgr) {
      const p = mgr.hide();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch(e) {}
}
export function onLockScreenEvent(name, cb){
  // name: 'playbackNotificationPlay' | 'playbackNotificationPause' | 'playbackNotificationStop'
  // Called at boot by wireLockScreenControls, before any audio use:
  // queue the listener and register it when the library loads at first
  // audio use, so wiring the controls never loads the library (and its
  // native install) on the boot path.
  try {
    if (audioApi) return registerLockListener(name, cb);
    if (!audioApiFailed) pendingLockListeners.push({ name, cb });
  } catch(e) {}
  return null;
}

class Layer {
  constructor(sound, volume){
    // Throws a plain Error when audio is unavailable; playback callers
    // catch it and simply stay silent.
    if (!ensureCtx()) throw new Error('focera: audio unavailable');
    this.sound = sound; this.volume = volume;
    this.gain = ctx.createGain(); this.gain.gain.value = 0;
    this.gain.connect(master);
    if (reverbSend) this.gain.connect(reverbSend);
    this.nodes = []; this.timers = []; this.stopped = false;
    this.build();
    this.gain.gain.linearRampToValueAtTime(volume * 0.9, ctx.currentTime + 1.2);
  }
  setVolume(v){ this.volume = v; if(!this.stopped) this.gain.gain.linearRampToValueAtTime(v*0.9, ctx.currentTime + 0.15); }
  stop(fade=0.8){
    this.stopped = true;
    this.timers.forEach(t => { clearInterval(t); clearTimeout(t); });
    this.gain.gain.cancelScheduledValues(ctx.currentTime);
    this.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + fade);
    const nodes = this.nodes;
    setTimeout(() => nodes.forEach(n => { try{n.stop && n.stop();}catch(e){} try{n.disconnect();}catch(e){} }), fade*1000 + 100);
  }
  noiseSource(kind){ const s = ctx.createBufferSource(); s.buffer = noiseBuffers[kind] || noiseBuffers.white; s.loop = true; this.nodes.push(s); return s; }
  filter(type, freq, q=0.7){ const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; this.nodes.push(f); return f; }
  lfo(rate, depth, target, base){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = rate; g.gain.value = depth;
    o.connect(g); g.connect(target); o.start(); this.nodes.push(o, g);
  }
  build(){
    const p = this.sound.params, type = this.sound.type;
    if (type === 'rain') this.rain(p);
    if (type === 'fire') this.fire(p);
    if (type === 'wind') this.wind(p);
    if (type === 'piano') this.piano(p);
    if (type === 'guitar') this.guitar(p);
    if (type === 'trumpet') this.trumpet(p);
    if (type === 'noise' || type === 'crackle'){
      const kind = type === 'rain' ? 'white' : (p.kind || 'pink');
      const src = this.noiseSource(kind);
      const f = this.filter(p.filter || 'lowpass', p.freq || 900, p.q || 0.7);
      const g = ctx.createGain(); g.gain.value = type === 'crackle' ? 0.35 : 1;
      src.connect(f); f.connect(g); g.connect(this.gain); src.start();
      if (p.lfo) this.lfo(p.lfo, (p.lfoDepth||0.4) * 0.6, g.gain, 1), g.gain.value = 1 - (p.lfoDepth||0.4)*0.3;
      if (type === 'crackle') this.crackles();
    }
    if (type === 'pad' || type === 'drone'){
      const root = p.root || p.freq || 174;
      const ratios = type === 'drone' ? [1, 2, 3] : [1, 1.5, 2, 2.5];
      const f = this.filter('lowpass', 900);
      const g = ctx.createGain(); g.gain.value = type === 'drone' ? 0.5 : 0.34;
      f.connect(g); g.connect(this.gain);
      ratios.forEach((r,i) => {
        const o = ctx.createOscillator(); o.type = i ? 'triangle' : 'sine';
        o.frequency.value = root * r; o.detune.value = (i-1) * 4;
        const og = ctx.createGain(); og.gain.value = 1 / (i+1.4);
        o.connect(og); og.connect(f); o.start(); this.nodes.push(o, og);
      });
      this.lfo(p.slow || 0.05, 0.14, g.gain, g.gain.value);
      if (p.noise){
        const src = this.noiseSource('pink');
        const nf = this.filter('bandpass', 600, 0.5);
        const ng = ctx.createGain(); ng.gain.value = p.noise;
        src.connect(nf); nf.connect(ng); ng.connect(this.gain); src.start();
        this.lfo(0.0625, p.noise*0.6, ng.gain, p.noise);
      }
    }
    if (type === 'arp'){
      let i = 0;
      const play = () => { if (this.stopped) return;
        this.pluck(p.notes[i % p.notes.length], p.wave || 'sine', p.soft ? 0.16 : 0.22, 2.4);
        i++;
      };
      play();
      this.timers.push(setInterval(play, (p.step || 1) * 1000));
    }
    if (type === 'purr'){
      const g = ctx.createGain(); g.gain.value = 0.5; g.connect(this.gain);
      [1, 2].forEach((r, i) => { const o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.value = (p.freq || 50) * r; const og = ctx.createGain(); og.gain.value = i ? 0.25 : 0.8;
        o.connect(og); og.connect(g); o.start(); this.nodes.push(o, og); });
      this.lfo(p.rate || 22, 0.3, g.gain, 0.5);
    }
    if (type === 'chimes'){
      const notes = p.notes || [1567.98, 1760, 2093, 2349.32, 2637.02];
      const strike = () => { if (this.stopped) return;
        const n = notes[Math.floor(Math.random() * notes.length)];
        this.pluck(n, 'sine', 0.11, 6); this.pluck(n * 2.76, 'sine', 0.03, 3);
        this.timers.push(setTimeout(strike, 1400 + Math.random() * 2800));
      };
      strike();
    }
    if (type === 'heartbeat'){
      const thump = (t0, amp) => { const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(64, t0);
        o.frequency.exponentialRampToValueAtTime(38, t0 + 0.16);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        o.connect(g); g.connect(this.gain); o.start(t0); o.stop(t0 + 0.3); };
      const cycle = () => { if (this.stopped) return; const t = ctx.currentTime + 0.05;
        thump(t, 0.85); thump(t + 0.3, 0.5); };
      cycle();
      this.timers.push(setInterval(cycle, (p.cycle || 1.15) * 1000));
    }
    if (type === 'bowl'){
      const strike = () => { if (this.stopped) return;
        [1, 2.76, 5.4].forEach((r, idx) => this.pluck(p.freq * r, 'sine', 0.28/(idx+1), 7));
      };
      strike();
      this.timers.push(setInterval(strike, 9000));
    }
    if (type === 'chirp'){
      if (p.noise){
        const src = this.noiseSource('pink');
        const f = this.filter('bandpass', 800, 0.4);
        const g = ctx.createGain(); g.gain.value = p.noise;
        src.connect(f); f.connect(g); g.connect(this.gain); src.start();
        const leaves = this.noiseSource('white');
        const lf = this.filter('highpass', 3200);
        const lg = ctx.createGain(); lg.gain.value = p.noise * 0.35;
        leaves.connect(lf); lf.connect(lg); lg.connect(this.gain); leaves.start();
        this.lfo(0.11, p.noise * 0.22, lg.gain, lg.gain.value);
      }
      const syllable = (t0, f0, dur, amp, pan) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        const bend = 1.15 + Math.random() * 0.45;
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f0 * bend, t0 + dur * 0.45);
        o.frequency.exponentialRampToValueAtTime(f0 * (0.9 + Math.random()*0.15), t0 + dur);
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        let out = g;
        if (ctx.createStereoPanner){ const pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn); out = pn; }
        o.connect(g); out.connect(this.gain); o.start(t0); o.stop(t0 + dur + 0.05);
      };
      const phrase = () => { if (this.stopped) return;
        const f0 = p.base * (0.8 + Math.random() * 0.55);
        const pan = Math.random() * 1.4 - 0.7;
        const n = 2 + Math.floor(Math.random() * 4);
        let at = ctx.currentTime + 0.05;
        for (let i = 0; i < n; i++){
          const dur = 0.09 + Math.random() * 0.16;
          syllable(at, f0 * (1 + (Math.random()-0.5)*0.12), dur, 0.045 + Math.random()*0.04, pan);
          at += dur + 0.05 + Math.random() * 0.12;
        }
        this.timers.push(setTimeout(phrase, 700 + Math.random() * 3200 / (p.rate || 0.4)));
      };
      phrase();
    }
    if (type === 'beat') this.beat(p);
  }

  /* --- Realistic custom sounds --- */
  noiseLayer(kind, type, freq, q, gainVal){
    const src = this.noiseSource(kind);
    const f = this.filter(type, freq, q);
    const g = ctx.createGain(); g.gain.value = gainVal;
    src.connect(f); f.connect(g); g.connect(this.gain); src.start();
    return {src, f, g};
  }
  tick(freq, q, amp, dur, pan){
    const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); const t0 = ctx.currentTime;
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let out = g;
    if (ctx.createStereoPanner && pan != null){
      const pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn); out = pn;
    }
    src.connect(f); f.connect(g); out.connect(this.gain);
    src.start(t0, Math.random() * 3); src.stop(t0 + dur + 0.05);
  }
  rain(p){
    const base = p.freq || 1100;
    this.noiseLayer('pink', 'lowpass', base, 0.5, 0.85);              // body of the rain
    const patter = this.noiseLayer('white', 'bandpass', 2600, 0.35, 0.20); // high patter
    this.lfo(0.07, 0.07, patter.g.gain, 0.20);
    const drop = () => { if (this.stopped) return;
      this.tick(2200 + Math.random() * 3200, 6, 0.012 + Math.random() * 0.03,
                0.03 + Math.random() * 0.05, Math.random() * 1.6 - 0.8);
      this.timers.push(setTimeout(drop, 25 + Math.random() * 160));
    };
    drop();
    if (p.thunder) this.droplets(true);
  }
  fire(p){
    const rumble = this.noiseLayer('brown', 'lowpass', p.freq || 460, 0.6, 0.75);
    const hiss = this.noiseLayer('pink', 'bandpass', 1100, 0.4, 0.10);
    const flicker = () => { if (this.stopped) return;
      const t0 = ctx.currentTime;
      hiss.g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.11, t0 + 0.25);
      rumble.g.gain.linearRampToValueAtTime(0.6 + Math.random() * 0.3, t0 + 0.4);
      this.timers.push(setTimeout(flicker, 220 + Math.random() * 500));
    };
    flicker();
    const pop = () => { if (this.stopped) return;
      const big = Math.random() < (p.outdoor ? 0.22 : 0.14);
      const n = big ? 3 + Math.floor(Math.random() * 5) : 1;
      for (let i = 0; i < n; i++){
        setTimeout(() => { if (!this.stopped)
          this.tick(700 + Math.random() * 2600, 1.6, (big ? 0.30 : 0.13) * (0.5 + Math.random()),
                    0.03 + Math.random() * 0.09, Math.random() * 1.2 - 0.6);
        }, i * (25 + Math.random() * 70));
      }
      if (Math.random() < 0.10)  // low wood thump
        this.tick(180 + Math.random() * 160, 1.2, 0.22, 0.16, 0);
      this.timers.push(setTimeout(pop, 45 + Math.random() * (p.outdoor ? 420 : 560)));
    };
    pop();
  }
  wind(p){
    const base = p.freq || 520;
    if (p.leaves){
      const l = this.noiseLayer('white', 'highpass', 2400, 0.5, 0.30);
      this.lfo(0.09, 0.17, l.g.gain, 0.30);
      this.lfo(0.23, 0.08, l.g.gain, 0.30);
      return;
    }
    const body = this.noiseLayer('pink', 'bandpass', base, 0.55, 0.85);
    this.lfo(0.045, base * 0.55, body.f.frequency, base);   // sweeping gusts
    this.lfo(0.06, 0.34, body.g.gain, 0.85);
    this.lfo(0.17, 0.13, body.g.gain, 0.85);
    if (p.whistle){
      const w = this.noiseLayer('pink', 'bandpass', 1150, 14, 0.045);
      this.lfo(0.08, 420, w.f.frequency, 1150);
      this.lfo(0.05, 0.03, w.g.gain, 0.045);
    }
  }
  pianoNote(freq, amp, delay = 0){
    const t0 = ctx.currentTime + delay;
    const out = ctx.createGain(); out.gain.value = 1;
    const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 3800;
    out.connect(body); body.connect(this.gain);
    const B = 0.00045;  // string inharmonicity: what makes it sound like piano
    for (let n = 1; n <= 7; n++){
      const f = freq * n * Math.sqrt(1 + B * n * n);
      if (f > 12000) break;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const a = amp / Math.pow(n, 1.55);
      const dec = Math.max(0.5, 4.6 / n);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(a, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(a * 0.32, t0 + 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dec + 0.1);
    }
    // hammer/felt transient
    const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
    const hf = ctx.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 1600;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(amp * 0.20, t0);
    hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
    src.connect(hf); hf.connect(hg); hg.connect(out);
    src.start(t0, Math.random() * 2); src.stop(t0 + 0.08);
  }
  piano(p){
    const root = p.root || 329.63, slow = p.slow || 1;
    // Am – F – C – G, gentle arpeggio with human timing
    const chords = [[1,1.189,1.498],[0.891,1.122,1.335],[1.335,1.682,2],[0.749,0.944,1.122]];
    let bar = 0;
    const playBar = () => { if (this.stopped) return;
      const ch = chords[bar % chords.length]; bar++;
      const beat = 1.15 * slow;
      this.pianoNote(root * ch[0] / 2, 0.20);                              // bass
      ch.forEach((r, i) => this.pianoNote(root * r, 0.115,
        beat * (i + 1) + (Math.random() - 0.5) * 0.05));                   // arpeggio
      if (Math.random() < 0.65)
        this.pianoNote(root * ch[2] * 2, 0.085, beat * 4 + (Math.random() - 0.5) * 0.06); // melody sparkle
      this.timers.push(setTimeout(playBar, beat * 5 * 1000));
    };
    playBar();
  }
  guitarNote(freq, amp, delay = 0){
    // Karplus-Strong plucked string, rendered into a buffer.
    const sr = ctx.sampleRate, dur = 2.6, len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / freq));
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    const damp = freq < 220 ? 0.9965 : 0.9945;
    for (let i = N; i < len; i++)
      d[i] = damp * 0.5 * (d[i - N] + d[i - N + 1 < len ? i - N + 1 : i - N]);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3400;
    const g = ctx.createGain(); g.gain.value = amp;
    src.connect(f); f.connect(g); g.connect(this.gain);
    src.start(ctx.currentTime + delay);
  }
  guitar(p){
    const root = p.root || 220;
    const chords = [[1,1.189,1.498,2],[0.891,1.122,1.335,1.782],[1.335,1.682,2,2.67],[0.749,0.944,1.122,1.498]];
    const pattern = [0, 2, 1, 3, 2, 1, 2, 3];
    let bar = 0;
    const playBar = () => { if (this.stopped) return;
      const ch = chords[bar % chords.length]; bar++;
      const step = 0.46;
      pattern.forEach((idx, i) => {
        const f = root * ch[idx] * (idx === 0 ? 0.5 : 1);
        this.guitarNote(f, idx === 0 ? 0.42 : 0.30 - idx * 0.03,
          i * step + (Math.random() - 0.5) * 0.018);
      });
      this.timers.push(setTimeout(playBar, step * pattern.length * 1000 + 240));
    };
    playBar();
  }
  trumpetNote(freq, amp, dur, delay = 0){
    const t0 = ctx.currentTime + delay;
    const out = ctx.createGain(); out.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(freq * 2.2, t0);
    lp.frequency.linearRampToValueAtTime(freq * 5.5, t0 + 0.22);   // brass opens up
    lp.frequency.linearRampToValueAtTime(freq * 3.4, t0 + dur);
    const f1 = ctx.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 1250; f1.Q.value = 1.1; f1.gain.value = 5;
    const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2500; f2.Q.value = 1.4; f2.gain.value = 3;
    lp.connect(f1); f1.connect(f2); f2.connect(out); out.connect(this.gain);
    const saw = ctx.createOscillator(); saw.type = 'sawtooth'; saw.frequency.value = freq;
    const vib = ctx.createOscillator(); vib.frequency.value = 5.4;
    const vibG = ctx.createGain();
    vibG.gain.setValueAtTime(0, t0);
    vibG.gain.linearRampToValueAtTime(freq * 0.007, t0 + Math.min(0.7, dur * 0.6));
    vib.connect(vibG); vibG.connect(saw.frequency);
    saw.connect(lp);
    // breath noise
    const src = ctx.createBufferSource(); src.buffer = noiseBuffers.pink; src.loop = true;
    const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 1800; bf.Q.value = 0.6;
    const bg = ctx.createGain(); bg.gain.value = amp * 0.10;
    src.connect(bf); bf.connect(bg); bg.connect(out);
    out.gain.linearRampToValueAtTime(amp, t0 + 0.14);
    out.gain.setValueAtTime(amp, t0 + Math.max(0.14, dur - 0.28));
    out.gain.linearRampToValueAtTime(0, t0 + dur);
    saw.start(t0); saw.stop(t0 + dur + 0.1);
    vib.start(t0); vib.stop(t0 + dur + 0.1);
    src.start(t0); src.stop(t0 + dur + 0.1);
  }
  trumpet(p){
    const root = p.root || 233.08;
    const scale = [1, 1.122, 1.26, 1.498, 1.682, 2, 1.682, 1.498];
    let i = 0;
    const phrase = () => { if (this.stopped) return;
      const notes = 3 + Math.floor(Math.random() * 3);
      let at = 0;
      for (let n = 0; n < notes; n++){
        const dur = 0.9 + Math.random() * 1.1;
        this.trumpetNote(root * scale[i % scale.length], 0.16, dur, at);
        i += [1, 1, 2, -1][Math.floor(Math.random() * 4)];
        if (i < 0) i = 2;
        at += dur + 0.12;
      }
      this.timers.push(setTimeout(phrase, (at + 1.6 + Math.random() * 1.8) * 1000));
    };
    phrase();
  }
  droplets(thunder){
    const drop = () => { if (this.stopped) return;
      this.pluck(900 + Math.random()*1400, 'sine', 0.025, 0.18);
      this.timers.push(setTimeout(drop, 120 + Math.random()*700));
    };
    drop();
    if (thunder){
      const rumble = () => { if (this.stopped) return;
        const src = this.noiseSource('brown');
        const f = this.filter('lowpass', 140);
        const g = ctx.createGain(); const t0 = ctx.currentTime;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.7, t0 + 1.2);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 5);
        src.connect(f); f.connect(g); g.connect(this.gain);
        src.start(t0); src.stop(t0 + 5.2);
        this.timers.push(setTimeout(rumble, 9000 + Math.random()*14000));
      };
      this.timers.push(setTimeout(rumble, 3500));
    }
  }
  crackles(){
    const pop = () => { if (this.stopped) return;
      const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
      const f = this.filter('bandpass', 1200 + Math.random()*2200, 2);
      const g = ctx.createGain(); const t0 = ctx.currentTime;
      g.gain.setValueAtTime(0.12 + Math.random()*0.25, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05 + Math.random()*0.08);
      src.connect(f); f.connect(g); g.connect(this.gain);
      src.start(t0, Math.random()*3); src.stop(t0 + 0.2);
      this.timers.push(setTimeout(pop, 60 + Math.random()*650));
    };
    pop();
  }
  pluck(freq, wave, amp, decay){
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime;
    o.type = wave; o.frequency.value = freq;
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    o.connect(g); g.connect(this.gain); o.start(t0); o.stop(t0 + decay + 0.1);
  }
  kick(t0, amp){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t0);
    o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12);
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    o.connect(g); g.connect(this.gain); o.start(t0); o.stop(t0 + 0.3);
  }
  hat(t0, amp){
    const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
    src.connect(f); f.connect(g); g.connect(this.gain);
    src.start(t0, Math.random()*2); src.stop(t0 + 0.08);
  }
  clap(t0, amp){
    for (let i = 0; i < 3; i++){
      const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = 1.4;
      const g = ctx.createGain(); const at = t0 + i * 0.018;
      g.gain.setValueAtTime(amp, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + (i === 2 ? 0.22 : 0.05));
      src.connect(f); f.connect(g); g.connect(this.gain);
      src.start(at, Math.random() * 2); src.stop(at + 0.3);
    }
  }
  snare(t0, amp){
    const src = ctx.createBufferSource(); src.buffer = noiseBuffers.white;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    src.connect(f); f.connect(g); g.connect(this.gain);
    src.start(t0, Math.random() * 2); src.stop(t0 + 0.2);
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.frequency.value = 190;
    og.gain.setValueAtTime(amp * 0.6, t0);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
    o.connect(og); og.connect(this.gain); o.start(t0); o.stop(t0 + 0.1);
  }
  bassNote(t0, freq, amp, dur, wave = 'sawtooth', cutoff = 700){
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = wave; o.frequency.value = freq;
    f.type = 'lowpass'; f.Q.value = 4;
    f.frequency.setValueAtTime(cutoff, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.35), t0 + dur);
    g.gain.setValueAtTime(amp, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f); f.connect(g); g.connect(this.gain);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  stab(t0, freqs, amp, dur, wave = 'sawtooth'){
    freqs.forEach(fr => [-6, 6].forEach(det => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = wave; o.frequency.value = fr; o.detune.value = det;
      f.type = 'lowpass'; f.frequency.value = 2600;
      g.gain.setValueAtTime(amp / freqs.length, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(f); f.connect(g); g.connect(this.gain);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }));
  }
  beat(p){
    const spb = 60 / p.bpm / 2;               // 8th-note steps, 16 per bar
    const e = p.energy || 1, style = p.style || 'edm';
    const roots = [55, 43.65, 65.41, 49];    // Am F C G
    const chords = [[220,261.63,329.63],[174.61,220,261.63],[261.63,329.63,392],[196,246.94,293.66]];
    const arpNotes = [440,523.25,659.25,880,659.25,523.25,587.33,783.99];
    let step = 0, nextTime = ctx.currentTime + 0.06;
    const schedule = () => { if (this.stopped) return;
      if (nextTime < ctx.currentTime - 0.3) nextTime = ctx.currentTime + 0.06;
      while (nextTime < ctx.currentTime + 0.25){
        const t0 = nextTime, s = step % 16, bar = Math.floor(step / 16) % 4;
        const root = roots[bar], chord = chords[bar];
        const quarter = s % 4 === 0, offbeat = s % 4 === 2;
        if (style === 'edm'){
          if (quarter) this.kick(t0, 0.85 * e);
          if (s === 4 || s === 12) this.clap(t0, 0.30 * e);
          if (offbeat) this.hat(t0, 0.20 * e);
          if (s % 2 === 0) this.bassNote(t0, root * 2, 0.20 * e, spb * 0.9, 'sawtooth', 900);
          if (s === 0 || s === 6 || s === 10) this.stab(t0, chord.map(f => f * 2), 0.16 * e, spb * 1.6);
        } else if (style === 'run'){
          if (quarter) this.kick(t0, 0.7 * e);
          if (s % 2 === 0) this.hat(t0, 0.13 * e); else this.hat(t0, 0.07 * e);
          this.bassNote(t0, root * 2, 0.16 * e, spb * 0.8, 'square', 600);   // stride pulse
          if (s % 4 === 0) this.stab(t0, [arpNotes[(step >> 2) % 8]], 0.10 * e, spb * 2, 'triangle');
        } else if (style === 'funk'){
          if (s === 0 || s === 7 || s === 10) this.kick(t0, 0.65 * e);
          if (s === 4 || s === 12) this.snare(t0, 0.28 * e);
          this.hat(t0, (s % 2 ? 0.16 : 0.09) * e);
          const funkLine = [1,0,1,0, 1.5,0,1,0, 1,0,1.189,0, 1.498,0,1.189,0];
          if (funkLine[s]) this.bassNote(t0, root * 2 * funkLine[s], 0.30 * e, spb * 0.85, 'triangle', 1100);
          if (s === 6 || s === 14) this.stab(t0, chord, 0.10 * e, spb * 0.7, 'triangle');
        } else if (style === 'hiit'){
          if (s % 2 === 0) this.kick(t0, 0.9 * e);
          if (s === 14) this.kick(t0 + spb / 2, 0.7 * e);
          if (s === 4 || s === 12) this.clap(t0, 0.34 * e);
          this.hat(t0 + spb / 2, 0.14 * e);
          if (s % 4 === 2) this.bassNote(t0, root, 0.34 * e, spb * 1.7, 'sawtooth', 500);
        } else if (style === 'house'){
          if (quarter) this.kick(t0, 0.78 * e);
          if (offbeat) this.hat(t0, 0.24 * e);
          if (s === 4 || s === 12) this.clap(t0, 0.22 * e);
          if (s === 0 || s === 3 || s === 6 || s === 10 || s === 12)
            chord.forEach(f => this.pianoNote(f * 2, 0.055 * e, t0 - ctx.currentTime));
          if (s % 2 === 0) this.bassNote(t0, root * 2, 0.15 * e, spb * 0.8, 'sine', 500);
        } else if (style === 'trap'){
          if (s === 0 || s === 10) this.bassNote(t0, root, 0.55 * e, spb * 5, 'sine', 220);  // 808
          if (s === 8) this.snare(t0, 0.32 * e);
          this.hat(t0, 0.11 * e);
          if (s === 14) for (let i = 0; i < 4; i++) this.hat(t0 + i * spb / 4, 0.10 * e);      // hat roll
          if (s === 0) this.stab(t0, chord, 0.07 * e, spb * 7, 'triangle');
        } else if (style === 'dnb'){
          if (s === 0 || s === 10) this.kick(t0, 0.8 * e);
          if (s === 4 || s === 12) this.snare(t0, 0.36 * e);
          this.hat(t0, (s % 2 ? 0.17 : 0.10) * e);
          if (s % 8 === 0) this.bassNote(t0, root, 0.36 * e, spb * 6, 'sawtooth', 420);
        } else if (style === 'boxing'){
          if (s === 0 || s === 3 || s === 6) this.kick(t0, 0.85 * e);          // jab jab cross
          if (s === 10) this.snare(t0, 0.4 * e);                               // hook
          if (s === 12) this.clap(t0, 0.3 * e);
          if (s % 4 === 0) this.hat(t0, 0.12 * e);
          if (s === 0) this.bassNote(t0, root, 0.3 * e, spb * 3, 'sine', 300);
        } else if (style === 'pop'){
          if (quarter) this.kick(t0, 0.68 * e);
          if (s === 4 || s === 12) this.clap(t0, 0.26 * e);
          if (s % 2 === 0) this.hat(t0, 0.10 * e);
          if (s === 0 || s === 8) this.stab(t0, chord.map(f => f * 2), 0.15 * e, spb * 3.4, 'triangle');
          this.stab(t0, [chord[s % 3] * 4], 0.06 * e, spb * 0.9, 'sine');
          if (s % 4 === 0) this.bassNote(t0, root * 2, 0.18 * e, spb * 1.8, 'triangle', 700);
        } else if (style === 'lofi'){
          if (s === 0 || s === 10) this.kick(t0, 0.5 * e + 0.1);
          if (s === 4 || s === 12) this.snare(t0, 0.20);
          if (s % 2 === 0) this.hat(t0, 0.07);
          if (s === 0) chord.forEach(f => this.pianoNote(f, 0.07, t0 - ctx.currentTime));
          if (s === 0) this.bassNote(t0, root * 2, 0.16, spb * 6, 'sine', 400);
        } else { // soft
          if (quarter) this.kick(t0, 0.35);
          if (offbeat) this.hat(t0, 0.05);
        }
        nextTime += spb; step++;
      }
    };
    schedule();
    this.timers.push(setInterval(schedule, 90));
  }
}
export { Layer };
