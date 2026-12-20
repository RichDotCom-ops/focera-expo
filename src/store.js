// Focera playback store — mirrors the web app's state functions in app.js
// (playSound / playMix / stopAll / togglePauseAll / sleep timer) with
// AsyncStorage in place of localStorage. Pause fades the master gain;
// the audio context is never suspended.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Layer, unlockAudio, getCtx, getMaster, setLockScreenInfo, hideLockScreen, onLockScreenEvent, initAudio, noteAudioError } from './engine';
import { byId } from './data';

const listeners = new Set();
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { store.version++; listeners.forEach(f => f()); }

export const store = {
  layers: new Map(),      // soundId -> Layer
  volumes: {},            // soundId -> 0..1 (remembered)
  paused: false,
  nowName: '',
  saved: [],              // [{name, mix:[[id, vol], ...]}]
  start: null,            // user's chosen start: {type:'sound',id} | {type:'mix',name,mix}
  last: null,             // most recently played mix snapshot {name, mix}
  userName: '',           // name the user gave in onboarding ('focera-name')
  version: 0,
  hydrated: false,
};

export const volOf = id => store.volumes[id] ?? 0.7;
export const activeIds = () => [...store.layers.keys()];
export const isPlaying = () => store.layers.size > 0 && !store.paused;

export async function hydrate() {
  try {
    const [saved, volumes, start, last, userName] = await Promise.all([
      AsyncStorage.getItem('focera-saved'),
      AsyncStorage.getItem('focera-volumes'),
      AsyncStorage.getItem('focera-start'),
      AsyncStorage.getItem('focera-last'),
      AsyncStorage.getItem('focera-name'),
    ]);
    if (saved) store.saved = JSON.parse(saved) || [];
    if (volumes) store.volumes = JSON.parse(volumes) || {};
    if (start) store.start = JSON.parse(start) || null;
    if (last) store.last = JSON.parse(last) || null;
    if (userName) store.userName = userName;
  } catch (e) {}
  store.hydrated = true;
  emit();
}

/* ---------- Your name (asked in onboarding, editable in Settings) ---------- */
export function setUserName(name) {
  const v = (name || '').trim();
  store.userName = v;
  if (v) AsyncStorage.setItem('focera-name', v).catch(() => {});
  else AsyncStorage.removeItem('focera-name').catch(() => {});
  emit();
}
function persistVolumes() {
  AsyncStorage.setItem('focera-volumes', JSON.stringify(store.volumes)).catch(() => {});
}
export function persistSaved() {
  AsyncStorage.setItem('focera-saved', JSON.stringify(store.saved)).catch(() => {});
}

/* ---------- Your start (personal start sound/mix, web parity) ---------- */
export function setStart(choice) {
  store.start = choice;
  if (choice) AsyncStorage.setItem('focera-start', JSON.stringify(choice)).catch(() => {});
  else AsyncStorage.removeItem('focera-start').catch(() => {});
  emit();
}
export function getStartChoice() {
  const st = store.start;
  if (st && st.type === 'sound' && byId[st.id]) {
    const s = byId[st.id];
    return { label: s.name, sub: 'Your start sound', mix: [[st.id, volOf(st.id)]], icon: s.icon, cat: s.cat, picked: true };
  }
  if (st && st.type === 'mix' && Array.isArray(st.mix)) {
    const mix = st.mix.filter(([id]) => byId[id]);
    if (mix.length) return { label: st.name || 'Your mix', sub: 'Your start mix · ' + mix.map(([id]) => byId[id].name).join(' + '), mix, icon: 'layers', cat: null, picked: true };
  }
  if (store.last && Array.isArray(store.last.mix)) {
    const mix = store.last.mix.filter(([id]) => byId[id]);
    if (mix.length) return { label: store.last.name || 'Your last mix', sub: 'Last played · ' + mix.map(([id]) => byId[id].name).join(' + '), mix, icon: 'replay', cat: null, picked: false };
  }
  return null;
}
function recordLast(name, mix) {
  store.last = { name: name || '', mix: mix.filter(([id]) => byId[id]).map(([id, v]) => [id, v]) };
  AsyncStorage.setItem('focera-last', JSON.stringify(store.last)).catch(() => {});
}

function updateLockScreen() {
  const ids = activeIds();
  if (!ids.length) return;
  setLockScreenInfo({
    title: store.nowName || 'Focera mix',
    artist: ids.map(id => byId[id].name).join(' + '),
    album: 'Focera',
    state: store.paused ? 'paused' : 'playing',
  });
}

// Lock-screen transport controls -> same actions as the in-app buttons.
let lockWired = false;
export function wireLockScreenControls() {
  if (lockWired) return;
  lockWired = true;
  onLockScreenEvent('playbackNotificationPlay', () => { if (store.paused) togglePauseAll(); });
  onLockScreenEvent('playbackNotificationPause', () => { if (!store.paused) togglePauseAll(); });
  onLockScreenEvent('playbackNotificationStop', () => stopAll());
}

export function playSound(id, volume) {
  // Build 8: if the engine isn't initialized yet (App inits it shortly
  // after first render), replay this tap through the init promise
  // instead of doing native audio setup synchronously in the handler —
  // build 7 did it inline, failed silently, and the tap looked dead.
  if (!getCtx()) { initAudio().then(ok => { if (ok) playSound(id, volume); }).catch(() => {}); return; }
  unlockAudio();
  if (store.layers.has(id)) { if (volume != null) setLayerVolume(id, volume); return; }
  const v = volume ?? volOf(id);
  store.volumes[id] = v;
  // If the audio layer failed to load, Layer throws: leave the store
  // untouched rather than crashing on a tap, but surface the reason
  // through the audio-status channel (build 9) instead of swallowing
  // it silently the way builds 7/8 did.
  try { store.layers.set(id, new Layer(byId[id], v)); }
  catch (e) { noteAudioError(e); return; }
  store.paused = false;
  recordLast(store.layers.size === 1 ? byId[id].name : 'Your mix',
    [...store.layers.keys()].map(k => [k, volOf(k)]));
  const master = getMaster(), ctx = getCtx();
  if (master && ctx && master.gain.value < 0.5) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.value = 0.8;
  }
  updateLockScreen();
  emit();
}
export function stopSound(id) {
  const l = store.layers.get(id);
  if (!l) return;
  l.stop();
  store.layers.delete(id);
  emit();
}
export function toggleSound(id) { store.layers.has(id) ? stopSound(id) : playSound(id); }
export function setLayerVolume(id, v) {
  store.volumes[id] = v;
  persistVolumes();
  const l = store.layers.get(id);
  if (l) l.setVolume(v);
  emit();
}
export function playMix(mix, name) {
  // Same deferred-init replay as playSound (build 8).
  if (!getCtx()) { initAudio().then(ok => { if (ok) playMix(mix, name); }).catch(() => {}); return; }
  unlockAudio();
  const wanted = new Set(mix.map(m => m[0]));
  [...store.layers.keys()].forEach(id => {
    if (!wanted.has(id)) { store.layers.get(id).stop(); store.layers.delete(id); }
  });
  mix.forEach(([id, v]) => {
    if (!byId[id]) return;
    store.volumes[id] = v;
    if (store.layers.has(id)) store.layers.get(id).setVolume(v);
    else { try { store.layers.set(id, new Layer(byId[id], v)); } catch (e) { noteAudioError(e); } }
  });
  store.paused = false;
  store.nowName = name || '';
  recordLast(name, mix);
  persistVolumes();
  updateLockScreen();
  emit();
}
export function stopAll() {
  store.layers.forEach(l => l.stop(0.5));
  store.layers.clear();
  store.paused = false;
  store.nowName = '';
  const master = getMaster(), ctx = getCtx();
  if (master && ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.value = 0.8;
  }
  hideLockScreen();
  emit();
}
export function togglePauseAll() {
  if (!store.layers.size) return;
  unlockAudio();
  const ctx = getCtx(), master = getMaster();
  if (!ctx) return;
  if (store.paused) {
    store.paused = false;
    if (ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} }
    if (master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.3);
    }
  } else {
    store.paused = true;
    if (master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    }
  }
  updateLockScreen();
  emit();
}

/* ---------- Sleep timer (15/30/45/60, 20s fade, like web) ---------- */
let sleepTimeout = null;
let sleepFadeTimeout = null;
export function clearSleepTimer() {
  if (sleepTimeout) clearTimeout(sleepTimeout);
  if (sleepFadeTimeout) clearTimeout(sleepFadeTimeout);
  sleepTimeout = sleepFadeTimeout = null;
}
export function setSleepTimer(mins, onFired) {
  clearSleepTimer();
  if (!mins) return;
  sleepTimeout = setTimeout(() => {
    const master = getMaster(), ctx = getCtx();
    if (master && ctx) master.gain.linearRampToValueAtTime(0, ctx.currentTime + 20);
    sleepFadeTimeout = setTimeout(() => {
      stopAll();
      const m2 = getMaster();
      if (m2) m2.gain.value = 0.8;
      sleepTimeout = sleepFadeTimeout = null;
      if (onFired) onFired();
    }, 20500);
  }, mins * 60000);
}
export const sleepTimerActive = () => !!sleepTimeout;

/* ---------- Share-my-mix link (same format as web) ---------- */
export function mixLink() {
  const ids = activeIds();
  if (!ids.length) return null;
  const name = encodeURIComponent(store.nowName || 'My Mix');
  const parts = ids.map(id => id + '.' + Math.round(volOf(id) * 100)).join(',');
  return 'https://richdotcom-ops.github.io/focera-app-/#mix=' + name + ':' + parts;
}
export function parseMixLink(url) {
  if (!url) return null;
  const m = String(url).match(/#mix=([^:]+):(.+)$/);
  if (!m) return null;
  try {
    const name = decodeURIComponent(m[1]);
    const mix = m[2].split(',').map(part => {
      const [id, v] = part.split('.');
      return byId[id] ? [id, Math.min(1, Math.max(0.05, (+v || 70) / 100))] : null;
    }).filter(Boolean);
    return mix.length ? { name, mix } : null;
  } catch (e) { return null; }
}
