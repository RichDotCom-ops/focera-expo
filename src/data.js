// AUTO-EXTRACTED from ~/workspace/focera-app/app.js — do not hand-edit.
// Sound definitions, modes, presets and icon paths are byte-identical to the
// web app (the source of truth). Regenerate with the extraction script if the
// web app changes.
export const ICON_PATHS = {
 "wind": "<path d=\"M3 8h8.5a2.8 2.8 0 1 0-2.8-2.8\"/><path d=\"M2 12.5h13a3 3 0 1 1-3 3\"/><path d=\"M4 17h5.5a2.3 2.3 0 1 1-2.3 2.3\"/><circle cx=\"19\" cy=\"6\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>",
 "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5.2\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\" fill=\"currentColor\" stroke=\"none\"/>",
 "moon": "<path d=\"M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z\"/><path d=\"M18.5 4.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z\" fill=\"currentColor\" stroke=\"none\"/>",
 "bolt": "<path d=\"M13.2 2.5 4.8 13.6h5.4L8.8 21.5l8.4-11.1h-5.4z\" fill=\"currentColor\" stroke=\"none\"/>",
 "home": "<path d=\"m3.5 10.8 8.5-7.3 8.5 7.3\"/><path d=\"M5.5 9.8V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.8\"/><path d=\"M9.8 21v-5.2a2.2 2.2 0 0 1 4.4 0V21\"/>",
 "music": "<path d=\"M9.5 18.5v-13L21 3.5v12\"/><circle cx=\"6.5\" cy=\"18.5\" r=\"3\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18\" cy=\"15.5\" r=\"3\" fill=\"currentColor\" stroke=\"none\"/>",
 "layers": "<path d=\"m12 3.2 8.8 4.8L12 12.8 3.2 8z\"/><path d=\"m4 13 8 4.4 8-4.4\"/><path d=\"m4 17.2 8 4.4 8-4.4\"/>",
 "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7.2V12l3.2 2\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\" fill=\"currentColor\" stroke=\"none\"/>",
 "play": "<path d=\"M8 5v14l11-7z\" fill=\"currentColor\" stroke=\"none\"/>",
 "pause": "<rect x=\"6\" y=\"5\" width=\"4\" height=\"14\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"14\" y=\"5\" width=\"4\" height=\"14\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/>",
 "stop": "<rect x=\"6\" y=\"6\" width=\"12\" height=\"12\" rx=\"2\" fill=\"currentColor\" stroke=\"none\"/>",
 "chev": "<path d=\"m9 5 7 7-7 7\"/>",
 "sun": "<circle cx=\"12\" cy=\"12\" r=\"4.2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6\"/>",
 "drop": "<path d=\"M12 3.2s6.2 6.7 6.2 11a6.2 6.2 0 1 1-12.4 0c0-4.3 6.2-11 6.2-11z\"/><circle cx=\"9.6\" cy=\"14.6\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\" opacity=\".55\"/>",
 "waves": "<path d=\"M2.5 8.5c2.4-2.7 4.8-2.7 7.2 0s4.8 2.7 7.2 0 3.4-2.2 4.6-.8\"/><path d=\"M2.5 15.5c2.4-2.7 4.8-2.7 7.2 0s4.8 2.7 7.2 0 3.4-2.2 4.6-.8\"/><circle cx=\"19.5\" cy=\"5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>",
 "flame": "<path d=\"M12 2.8c.9 3.1-2.1 4.6-2.1 7.2a4.1 4.1 0 0 0 8.2 0c0-1.5-.5-2.6-1.1-4.1 2.1 1.3 3.6 3.8 3.6 6.7A6.6 6.6 0 0 1 12 19.4a6.6 6.6 0 0 1-6.6-6.8C5.4 8.2 10 6.1 12 2.8z\"/><path d=\"M12 21.2a3.4 3.4 0 0 1-3.4-3.4c0-1.9 1.6-2.9 3.4-4.6 1.8 1.7 3.4 2.7 3.4 4.6A3.4 3.4 0 0 1 12 21.2z\" fill=\"currentColor\" stroke=\"none\" opacity=\".5\"/>",
 "leaf": "<path d=\"M11 20.5A7 7 0 0 1 4 13.5C4 9.5 8 5.5 13 4.5c3.8-.8 7 .2 7 .2s-.4 4.8-2 7.8c-1.6 3.1-4 8-7 8z\"/><path d=\"M4.5 21c3.8-5.8 7.8-9.8 11.5-11.8\"/>",
 "bird": "<path d=\"M4 15.5c4.2 0 6.3-2.1 7.4-5.2L15.6 7l-1 4.2c2.1 0 4.2 1.1 5.3 3.2-2.1 0-3.2.5-4.2 1.6C14.6 19.4 10.4 21.5 6.3 20.5L4.2 22.6l1-4.2C4.1 17.9 3.6 16.8 4 15.5z\"/><circle cx=\"14.2\" cy=\"9.4\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>",
 "star": "<path d=\"m12 3.2 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9L3.5 9.4l5.9-.8z\" fill=\"currentColor\" stroke=\"none\"/>",
 "gear": "<path d=\"M12 8.2A3.8 3.8 0 1 0 12 15.8 3.8 3.8 0 0 0 12 8.2z\"/><path d=\"M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.7 7.7 0 0 0-2.6-1.5L14 2.5h-4L9.6 5a7.7 7.7 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.7 7.7 0 0 0 2.6-1.5l2.4 1 2-3.4z\"/>",
 "share": "<path d=\"M12 3v13\"/><path d=\"m7 8 5-5 5 5\"/><path d=\"M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7\"/>",
 "replay": "<path d=\"M3 12a9 9 0 1 0 3-6.7\"/><path d=\"M3 4v5h5\"/>",
 "heart": "<path d=\"M19.8 5.1a5 5 0 0 0-7.1 0l-.7.7-.7-.7a5 5 0 1 0-7.1 7.1l7.8 7.8 7.8-7.8a5 5 0 0 0 0-7.1z\" fill=\"currentColor\" stroke=\"none\"/>",
 "trash": "<path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/>",
 "book": "<path d=\"M4.5 19.5A2.5 2.5 0 0 1 7 17h13V3.5H7A2.5 2.5 0 0 0 4.5 6z\"/><path d=\"M4.5 19.5A2.5 2.5 0 0 0 7 22h13v-5\"/><path d=\"M15.5 8.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z\" fill=\"currentColor\" stroke=\"none\"/>",
 "dumbbell": "<path d=\"M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11\"/>",
 "check": "<path d=\"m5 13 4 4L19 7\"/>",
 "plus": "<path d=\"M12 5v14M5 12h14\"/>",
 "back": "<path d=\"m15 5-7 7 7 7\"/>",
 "close": "<path d=\"M6 6l12 12M18 6L6 18\"/>",
 "expand": "<path d=\"M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5\"/>",
 "sparkle": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z\"/>",
};
export const SOUNDS = [
 {
  "id": "calm-rain",
  "name": "Stress-Free Rain",
  "cat": "Calm",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 1400
  },
  "desc": "Soft rain, nothing else to decide"
 },
 {
  "id": "ocean-breath",
  "name": "Ocean Breath",
  "cat": "Calm",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 700,
   "lfo": 0.09,
   "lfoDepth": 0.5
  },
  "desc": "Slow waves that breathe with you"
 },
 {
  "id": "soft-wind",
  "name": "Soft Wind",
  "cat": "Calm",
  "icon": "wind",
  "type": "wind",
  "params": {
   "freq": 480
  },
  "desc": "Real gusts, gentle air moving past"
 },
 {
  "id": "fireplace",
  "name": "Fireplace",
  "cat": "Calm",
  "icon": "flame",
  "type": "fire",
  "params": {
   "freq": 420
  },
  "desc": "Real crackling fire, cozy room"
 },
 {
  "id": "singing-bowl",
  "name": "Singing Bowl",
  "cat": "Calm",
  "icon": "sparkle",
  "type": "bowl",
  "params": {
   "freq": 174
  },
  "desc": "Slow bowl tones, long decay"
 },
 {
  "id": "calm-pad",
  "name": "Calm Pad",
  "cat": "Calm",
  "icon": "heart",
  "type": "pad",
  "params": {
   "root": 174.61,
   "slow": 0.0625
  },
  "desc": "Warm chords on a breathing cycle"
 },
 {
  "id": "gentle-stream",
  "name": "Gentle Stream",
  "cat": "Calm",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 900,
   "q": 0.5
  },
  "desc": "Small water over stones"
 },
 {
  "id": "warm-blanket",
  "name": "Warm Blanket",
  "cat": "Calm",
  "icon": "moon",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 320
  },
  "desc": "Deep, muffled, safe"
 },
 {
  "id": "slow-breathing",
  "name": "Slow Breathing",
  "cat": "Calm",
  "icon": "wind",
  "type": "pad",
  "params": {
   "root": 146.83,
   "slow": 0.0625,
   "noise": 0.25
  },
  "desc": "Pad + air, 8-second cycle"
 },
 {
  "id": "forest-calm",
  "name": "Forest Calm",
  "cat": "Calm",
  "icon": "leaf",
  "type": "chirp",
  "params": {
   "base": 2400,
   "rate": 0.25,
   "noise": 0.18
  },
  "desc": "Distant birds, soft leaves"
 },
 {
  "id": "brown-noise",
  "name": "Brown Noise",
  "cat": "Focus",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 900
  },
  "desc": "The classic ADHD focus bed"
 },
 {
  "id": "white-noise",
  "name": "White Noise",
  "cat": "Focus",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "lowpass",
   "freq": 6000
  },
  "desc": "Bright, even, masking"
 },
 {
  "id": "pink-noise",
  "name": "Pink Noise",
  "cat": "Focus",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 3000
  },
  "desc": "Softer than white, balanced"
 },
 {
  "id": "focus-pad",
  "name": "Focus Pad",
  "cat": "Focus",
  "icon": "target",
  "type": "pad",
  "params": {
   "root": 130.81,
   "slow": 0.05
  },
  "desc": "Steady warm chords for work"
 },
 {
  "id": "lofi-chords",
  "name": "Lo-Fi Piano",
  "cat": "Focus",
  "icon": "music",
  "type": "piano",
  "params": {
   "root": 261.63,
   "slow": 0.8
  },
  "desc": "Dusty slow piano chords"
 },
 {
  "id": "deep-work",
  "name": "Deep Work Drone",
  "cat": "Focus",
  "icon": "target",
  "type": "drone",
  "params": {
   "freq": 98
  },
  "desc": "Low steady drone, zero surprises"
 },
 {
  "id": "rain-window",
  "name": "Rain on Window",
  "cat": "Focus",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 900
  },
  "desc": "Rain from inside a warm room"
 },
 {
  "id": "soft-percussion",
  "name": "Soft Percussion",
  "cat": "Focus",
  "icon": "music",
  "type": "beat",
  "params": {
   "bpm": 72,
   "energy": 0.25,
   "style": "soft"
  },
  "desc": "Barely-there pulse to pace you"
 },
 {
  "id": "study-arp",
  "name": "Study Arp",
  "cat": "Focus",
  "icon": "book",
  "type": "arp",
  "params": {
   "notes": [
    329.63,
    392,
    493.88,
    587.33
   ],
   "step": 0.9,
   "wave": "sine"
  },
  "desc": "Gentle repeating pattern"
 },
 {
  "id": "library-room",
  "name": "Library Room",
  "cat": "Focus",
  "icon": "book",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 450
  },
  "desc": "Quiet room tone"
 },
 {
  "id": "sleep-rain",
  "name": "Sleep Rain",
  "cat": "Sleep",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 800
  },
  "desc": "Darker rain for night"
 },
 {
  "id": "deep-brown",
  "name": "Deep Brown",
  "cat": "Sleep",
  "icon": "moon",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 260
  },
  "desc": "Very deep, very quiet"
 },
 {
  "id": "night-ocean",
  "name": "Night Ocean",
  "cat": "Sleep",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 520,
   "lfo": 0.07,
   "lfoDepth": 0.55
  },
  "desc": "Slow night waves"
 },
 {
  "id": "moon-pad",
  "name": "Moon Pad",
  "cat": "Sleep",
  "icon": "moon",
  "type": "pad",
  "params": {
   "root": 110,
   "slow": 0.045
  },
  "desc": "Low sleepy chords"
 },
 {
  "id": "dream-drone",
  "name": "Dream Drone",
  "cat": "Sleep",
  "icon": "star",
  "type": "drone",
  "params": {
   "freq": 82.41
  },
  "desc": "Sub-soft dream hum"
 },
 {
  "id": "soft-thunder",
  "name": "Soft Thunder",
  "cat": "Sleep",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 180,
   "lfo": 0.04,
   "lfoDepth": 0.7
  },
  "desc": "Far-away rumble"
 },
 {
  "id": "sleepy-piano",
  "name": "Sleepy Piano",
  "cat": "Sleep",
  "icon": "music",
  "type": "piano",
  "params": {
   "root": 261.63,
   "slow": 1
  },
  "desc": "Slow real piano notes, lots of space"
 },
 {
  "id": "cozy-hum",
  "name": "Cozy Hum",
  "cat": "Sleep",
  "icon": "heart",
  "type": "drone",
  "params": {
   "freq": 65.41
  },
  "desc": "Warm low hum"
 },
 {
  "id": "starlight-pad",
  "name": "Starlight Pad",
  "cat": "Sleep",
  "icon": "star",
  "type": "pad",
  "params": {
   "root": 220,
   "slow": 0.04
  },
  "desc": "High, airy, far away"
 },
 {
  "id": "gentle-fan",
  "name": "Gentle Fan",
  "cat": "Sleep",
  "icon": "wind",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 420,
   "q": 0.4
  },
  "desc": "Bedroom fan, steady"
 },
 {
  "id": "workout-128",
  "name": "Workout 128",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 128,
   "energy": 1,
   "style": "edm"
  },
  "desc": "EDM drop energy — kick, claps, big chords"
 },
 {
  "id": "run-140",
  "name": "Run 140",
  "cat": "Energy",
  "icon": "bolt",
  "type": "beat",
  "params": {
   "bpm": 140,
   "energy": 1,
   "style": "run"
  },
  "desc": "Pulsing bass locked to your stride"
 },
 {
  "id": "power-walk",
  "name": "Power Walk 115",
  "cat": "Energy",
  "icon": "bolt",
  "type": "beat",
  "params": {
   "bpm": 115,
   "energy": 0.8,
   "style": "funk"
  },
  "desc": "Funky bass and shakers, strut pace"
 },
 {
  "id": "hiit-150",
  "name": "HIIT 150",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 150,
   "energy": 1.1,
   "style": "hiit"
  },
  "desc": "Aggressive double-kick interval drive"
 },
 {
  "id": "dance-pulse",
  "name": "Dance Pulse 124",
  "cat": "Energy",
  "icon": "music",
  "type": "beat",
  "params": {
   "bpm": 124,
   "energy": 0.95,
   "style": "house"
  },
  "desc": "House piano chords, offbeat hats"
 },
 {
  "id": "gym-bass",
  "name": "Gym Bass",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 132,
   "energy": 1,
   "bassHeavy": 1,
   "style": "trap"
  },
  "desc": "Heavy 808s and rolling hats for lifting"
 },
 {
  "id": "morning-energy",
  "name": "Morning Energy",
  "cat": "Energy",
  "icon": "sun",
  "type": "arp",
  "params": {
   "notes": [
    440,
    523.25,
    659.25,
    783.99
   ],
   "step": 0.42,
   "wave": "triangle"
  },
  "desc": "Bright wake-up pattern"
 },
 {
  "id": "sprint-beat",
  "name": "Sprint Beat 160",
  "cat": "Energy",
  "icon": "bolt",
  "type": "beat",
  "params": {
   "bpm": 160,
   "energy": 1.1,
   "style": "dnb"
  },
  "desc": "Fast breakbeat, sprint fuel"
 },
 {
  "id": "boxing-rhythm",
  "name": "Boxing Rhythm",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 120,
   "energy": 0.9,
   "style": "boxing"
  },
  "desc": "Jab, cross, hook — punch combos"
 },
 {
  "id": "cardio-chords",
  "name": "Cardio Chords",
  "cat": "Energy",
  "icon": "heart",
  "type": "beat",
  "params": {
   "bpm": 126,
   "energy": 0.85,
   "chords": 1,
   "style": "pop"
  },
  "desc": "Bright pop chords that lift you"
 },
 {
  "id": "forest-birds",
  "name": "Forest Birds",
  "cat": "Nature",
  "icon": "bird",
  "type": "chirp",
  "params": {
   "base": 2900,
   "rate": 0.5,
   "noise": 0.12
  },
  "desc": "Morning forest"
 },
 {
  "id": "morning-birds",
  "name": "Morning Birds",
  "cat": "Nature",
  "icon": "sun",
  "type": "chirp",
  "params": {
   "base": 3400,
   "rate": 0.7,
   "noise": 0.08
  },
  "desc": "Bright dawn chorus"
 },
 {
  "id": "river",
  "name": "River",
  "cat": "Nature",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 1100,
   "q": 0.4
  },
  "desc": "Moving water"
 },
 {
  "id": "waterfall",
  "name": "Waterfall",
  "cat": "Nature",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "lowpass",
   "freq": 2400
  },
  "desc": "Big soft roar"
 },
 {
  "id": "thunderstorm",
  "name": "Thunderstorm",
  "cat": "Nature",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 1100,
   "thunder": 1
  },
  "desc": "Rain with distant thunder"
 },
 {
  "id": "beach-waves",
  "name": "Beach Waves",
  "cat": "Nature",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 900,
   "lfo": 0.11,
   "lfoDepth": 0.5
  },
  "desc": "Waves on sand"
 },
 {
  "id": "mountain-wind",
  "name": "Mountain Wind",
  "cat": "Nature",
  "icon": "wind",
  "type": "wind",
  "params": {
   "freq": 720,
   "whistle": 1
  },
  "desc": "High open air, soft whistle"
 },
 {
  "id": "leaves",
  "name": "Leaves",
  "cat": "Nature",
  "icon": "leaf",
  "type": "wind",
  "params": {
   "freq": 2600,
   "leaves": 1
  },
  "desc": "Wind moving through trees"
 },
 {
  "id": "campfire",
  "name": "Campfire",
  "cat": "Nature",
  "icon": "flame",
  "type": "fire",
  "params": {
   "freq": 560,
   "outdoor": 1
  },
  "desc": "Outdoor fire, night air, big crackles"
 },
 {
  "id": "rainforest",
  "name": "Rainforest",
  "cat": "Nature",
  "icon": "leaf",
  "type": "chirp",
  "params": {
   "base": 2100,
   "rate": 0.4,
   "noise": 0.3
  },
  "desc": "Rain + distant calls"
 },
 {
  "id": "soft-piano",
  "name": "Soft Piano",
  "cat": "Music",
  "icon": "music",
  "type": "piano",
  "params": {
   "root": 329.63
  },
  "desc": "Real felt-piano chords and melody"
 },
 {
  "id": "dreamy-arp",
  "name": "Dreamy Arp",
  "cat": "Music",
  "icon": "sparkle",
  "type": "arp",
  "params": {
   "notes": [
    523.25,
    659.25,
    783.99,
    1046.5
   ],
   "step": 0.7,
   "wave": "sine"
  },
  "desc": "Floating high pattern"
 },
 {
  "id": "chill-chords",
  "name": "Chill Chords",
  "cat": "Music",
  "icon": "music",
  "type": "pad",
  "params": {
   "root": 196,
   "slow": 0.07
  },
  "desc": "Relaxed chord wash"
 },
 {
  "id": "ambient-pluck",
  "name": "Acoustic Guitar",
  "cat": "Music",
  "icon": "music",
  "type": "guitar",
  "params": {
   "root": 220
  },
  "desc": "Fingerpicked acoustic guitar"
 },
 {
  "id": "music-box",
  "name": "Music Box",
  "cat": "Music",
  "icon": "star",
  "type": "arp",
  "params": {
   "notes": [
    1046.5,
    1318.5,
    1568,
    1318.5
   ],
   "step": 0.95,
   "wave": "sine",
   "soft": 1
  },
  "desc": "Tiny bell melody"
 },
 {
  "id": "warm-synth",
  "name": "Warm Synth Pad",
  "cat": "Music",
  "icon": "heart",
  "type": "pad",
  "params": {
   "root": 164.81,
   "slow": 0.06
  },
  "desc": "Analog warmth"
 },
 {
  "id": "lofi-beat",
  "name": "Lo-Fi Beat",
  "cat": "Music",
  "icon": "music",
  "type": "beat",
  "params": {
   "bpm": 82,
   "energy": 0.45,
   "chords": 1,
   "style": "lofi"
  },
  "desc": "Dusty slow groove, soft chords"
 },
 {
  "id": "celestial-pad",
  "name": "Celestial Pad",
  "cat": "Music",
  "icon": "sparkle",
  "type": "pad",
  "params": {
   "root": 261.63,
   "slow": 0.035
  },
  "desc": "Heavenly slow chords"
 },
 {
  "id": "happy-plucks",
  "name": "Happy Plucks",
  "cat": "Music",
  "icon": "sun",
  "type": "arp",
  "params": {
   "notes": [
    523.25,
    587.33,
    659.25,
    783.99
   ],
   "step": 0.55,
   "wave": "triangle"
  },
  "desc": "Light and cheerful"
 },
 {
  "id": "night-jazz",
  "name": "Warm Trumpet",
  "cat": "Music",
  "icon": "moon",
  "type": "trumpet",
  "params": {
   "root": 233.08
  },
  "desc": "Soft late-night trumpet phrases"
 },
 {
  "id": "cat-purr",
  "name": "Cat Purr",
  "cat": "Calm",
  "icon": "heart",
  "type": "purr",
  "params": {
   "freq": 50,
   "rate": 22
  },
  "desc": "A cat purring on your chest"
 },
 {
  "id": "wind-chimes",
  "name": "Wind Chimes",
  "cat": "Calm",
  "icon": "sparkle",
  "type": "chimes",
  "params": {},
  "desc": "Sporadic soft chimes in a breeze"
 },
 {
  "id": "tea-steam",
  "name": "Tea Steam",
  "cat": "Calm",
  "icon": "heart",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 3400,
   "q": 0.6
  },
  "desc": "Quiet steam from a fresh cup"
 },
 {
  "id": "tent-rain",
  "name": "Rain on Tent",
  "cat": "Calm",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 720
  },
  "desc": "Rain drumming a canvas tent"
 },
 {
  "id": "underwater",
  "name": "Underwater",
  "cat": "Calm",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 300,
   "lfo": 0.05,
   "lfoDepth": 0.8
  },
  "desc": "Deep muffled water world"
 },
 {
  "id": "whale-song",
  "name": "Whale Song",
  "cat": "Calm",
  "icon": "waves",
  "type": "chirp",
  "params": {
   "base": 460,
   "rate": 0.14,
   "noise": 0.04
  },
  "desc": "Slow distant whale calls"
 },
 {
  "id": "tibetan-bells",
  "name": "Tibetan Bells",
  "cat": "Calm",
  "icon": "sparkle",
  "type": "bowl",
  "params": {
   "freq": 392
  },
  "desc": "Slow temple bell tones"
 },
 {
  "id": "slow-heartbeat",
  "name": "Slow Heartbeat",
  "cat": "Calm",
  "icon": "heart",
  "type": "heartbeat",
  "params": {
   "cycle": 1.3
  },
  "desc": "A calm resting heartbeat"
 },
 {
  "id": "hammock-breeze",
  "name": "Hammock Breeze",
  "cat": "Calm",
  "icon": "wind",
  "type": "wind",
  "params": {
   "freq": 880
  },
  "desc": "Lazy afternoon air"
 },
 {
  "id": "coffee-shop",
  "name": "Coffee Shop",
  "cat": "Focus",
  "icon": "music",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "bandpass",
   "freq": 850,
   "q": 0.3
  },
  "desc": "Warm cafe murmur, no words"
 },
 {
  "id": "train-ride",
  "name": "Train Ride",
  "cat": "Focus",
  "icon": "bolt",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 480,
   "lfo": 0.5,
   "lfoDepth": 0.3
  },
  "desc": "Gentle rolling train sway"
 },
 {
  "id": "airplane-cabin",
  "name": "Airplane Cabin",
  "cat": "Focus",
  "icon": "wind",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 300,
   "q": 0.5
  },
  "desc": "Steady cabin hum at altitude"
 },
 {
  "id": "keyboard-typing",
  "name": "Keyboard Typing",
  "cat": "Focus",
  "icon": "book",
  "type": "crackle",
  "params": {
   "kind": "white",
   "filter": "highpass",
   "freq": 1600
  },
  "desc": "Soft clicks that keep you typing"
 },
 {
  "id": "aquarium",
  "name": "Aquarium Bubbles",
  "cat": "Focus",
  "icon": "drop",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "bandpass",
   "freq": 750,
   "q": 0.8,
   "lfo": 0.8,
   "lfoDepth": 0.6
  },
  "desc": "Bubbly tank water"
 },
 {
  "id": "city-rain",
  "name": "City Rain",
  "cat": "Focus",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 1250
  },
  "desc": "Rain over streets and rooftops"
 },
 {
  "id": "vinyl-crackle",
  "name": "Vinyl Crackle",
  "cat": "Focus",
  "icon": "music",
  "type": "crackle",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 1300
  },
  "desc": "Warm record pops and dust"
 },
 {
  "id": "space-drone",
  "name": "Deep Space Drone",
  "cat": "Focus",
  "icon": "sparkle",
  "type": "drone",
  "params": {
   "freq": 55,
   "noise": 0.08
  },
  "desc": "Vast empty-space hum"
 },
 {
  "id": "night-crickets",
  "name": "Night Crickets",
  "cat": "Sleep",
  "icon": "moon",
  "type": "chirp",
  "params": {
   "base": 4300,
   "rate": 0.9,
   "noise": 0.05
  },
  "desc": "Summer night crickets"
 },
 {
  "id": "distant-owl",
  "name": "Distant Owl",
  "cat": "Sleep",
  "icon": "moon",
  "type": "chirp",
  "params": {
   "base": 340,
   "rate": 0.12,
   "noise": 0.03
  },
  "desc": "A far-off owl, now and then"
 },
 {
  "id": "snowfall",
  "name": "Snowfall",
  "cat": "Sleep",
  "icon": "wind",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "lowpass",
   "freq": 750,
   "lfo": 0.03,
   "lfoDepth": 0.4
  },
  "desc": "Near-silent falling snow"
 },
 {
  "id": "midnight-train",
  "name": "Midnight Train",
  "cat": "Sleep",
  "icon": "moon",
  "type": "noise",
  "params": {
   "kind": "brown",
   "filter": "lowpass",
   "freq": 280,
   "lfo": 0.25,
   "lfoDepth": 0.5
  },
  "desc": "A train passing far away at night"
 },
 {
  "id": "lullaby-box",
  "name": "Lullaby Music Box",
  "cat": "Sleep",
  "icon": "star",
  "type": "arp",
  "params": {
   "notes": [
    1318.5,
    1568,
    1975.5,
    1568
   ],
   "step": 1.25,
   "wave": "sine",
   "soft": 1
  },
  "desc": "Tiny slow lullaby bells"
 },
 {
  "id": "ocean-cave",
  "name": "Ocean Cave",
  "cat": "Sleep",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "pink",
   "filter": "lowpass",
   "freq": 380,
   "lfo": 0.06,
   "lfoDepth": 0.85
  },
  "desc": "Waves swelling inside a cave"
 },
 {
  "id": "ember-fire",
  "name": "Ember Fire",
  "cat": "Sleep",
  "icon": "flame",
  "type": "fire",
  "params": {
   "freq": 360
  },
  "desc": "Low dying embers, soft pops"
 },
 {
  "id": "breathing-guide",
  "name": "Breathing Guide",
  "cat": "Sleep",
  "icon": "heart",
  "type": "pad",
  "params": {
   "root": 98,
   "slow": 0.12
  },
  "desc": "Swells like slow breathing"
 },
 {
  "id": "rainy-cabin",
  "name": "Rainy Cabin",
  "cat": "Sleep",
  "icon": "drop",
  "type": "rain",
  "params": {
   "freq": 580
  },
  "desc": "Rain on a cabin roof, cozy inside"
 },
 {
  "id": "moonlight-piano",
  "name": "Moonlight Piano",
  "cat": "Sleep",
  "icon": "music",
  "type": "piano",
  "params": {
   "root": 196,
   "slow": 1.2
  },
  "desc": "Very slow low piano"
 },
 {
  "id": "jump-rope",
  "name": "Jump Rope 132",
  "cat": "Energy",
  "icon": "bolt",
  "type": "beat",
  "params": {
   "bpm": 132,
   "energy": 0.9,
   "style": "pop"
  },
  "desc": "Bouncy pop beat for rope work"
 },
 {
  "id": "cycling-145",
  "name": "Cycling Sprint 145",
  "cat": "Energy",
  "icon": "bolt",
  "type": "beat",
  "params": {
   "bpm": 145,
   "energy": 1,
   "style": "dnb"
  },
  "desc": "Fast breakbeat pedalling drive"
 },
 {
  "id": "stair-climb",
  "name": "Stair Climb 118",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 118,
   "energy": 0.9,
   "style": "boxing"
  },
  "desc": "Punchy combo rhythm, step by step"
 },
 {
  "id": "zumba-130",
  "name": "Zumba Beat 130",
  "cat": "Energy",
  "icon": "music",
  "type": "beat",
  "params": {
   "bpm": 130,
   "energy": 1,
   "style": "edm"
  },
  "desc": "Big-room dance energy"
 },
 {
  "id": "battle-drums",
  "name": "Battle Drums 100",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 100,
   "energy": 1.1,
   "style": "hiit"
  },
  "desc": "Slow heavy war-drum drive"
 },
 {
  "id": "sunrise-run",
  "name": "Sunrise Run 128",
  "cat": "Energy",
  "icon": "sun",
  "type": "beat",
  "params": {
   "bpm": 128,
   "energy": 0.95,
   "style": "run"
  },
  "desc": "Steady stride bass at dawn pace"
 },
 {
  "id": "core-crusher",
  "name": "Core Crusher 140",
  "cat": "Energy",
  "icon": "dumbbell",
  "type": "beat",
  "params": {
   "bpm": 140,
   "energy": 1,
   "style": "trap"
  },
  "desc": "Hard 808s for floor work"
 },
 {
  "id": "dance-cardio",
  "name": "Dance Cardio 120",
  "cat": "Energy",
  "icon": "heart",
  "type": "beat",
  "params": {
   "bpm": 120,
   "energy": 0.85,
   "chords": 1,
   "style": "pop"
  },
  "desc": "Feel-good pop chords to move to"
 },
 {
  "id": "desert-wind",
  "name": "Desert Wind",
  "cat": "Nature",
  "icon": "wind",
  "type": "wind",
  "params": {
   "freq": 460
  },
  "desc": "Dry wind over open sand"
 },
 {
  "id": "jungle-rain",
  "name": "Jungle Rain",
  "cat": "Nature",
  "icon": "leaf",
  "type": "chirp",
  "params": {
   "base": 1750,
   "rate": 0.3,
   "noise": 0.35
  },
  "desc": "Dense jungle rain and calls"
 },
 {
  "id": "creek-bubbles",
  "name": "Creek Bubbles",
  "cat": "Nature",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 1650,
   "q": 1,
   "lfo": 0.6,
   "lfoDepth": 0.5
  },
  "desc": "A little creek over stones"
 },
 {
  "id": "seagulls",
  "name": "Seagulls",
  "cat": "Nature",
  "icon": "bird",
  "type": "chirp",
  "params": {
   "base": 1350,
   "rate": 0.35,
   "noise": 0.16
  },
  "desc": "Gulls crying over the shore"
 },
 {
  "id": "autumn-forest",
  "name": "Autumn Forest",
  "cat": "Nature",
  "icon": "leaf",
  "type": "wind",
  "params": {
   "freq": 1750,
   "leaves": 1
  },
  "desc": "Dry leaves in October wind"
 },
 {
  "id": "cave-drips",
  "name": "Cave Drips",
  "cat": "Nature",
  "icon": "drop",
  "type": "crackle",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 950,
   "q": 2
  },
  "desc": "Single drips echoing in a cave"
 },
 {
  "id": "meadow-stream",
  "name": "Meadow Stream",
  "cat": "Nature",
  "icon": "waves",
  "type": "noise",
  "params": {
   "kind": "white",
   "filter": "bandpass",
   "freq": 900,
   "q": 0.6,
   "lfo": 0.2,
   "lfoDepth": 0.35
  },
  "desc": "Sunny stream through grass"
 },
 {
  "id": "harp-gliss",
  "name": "Harp Gliss",
  "cat": "Music",
  "icon": "sparkle",
  "type": "arp",
  "params": {
   "notes": [
    523.25,
    587.33,
    659.25,
    783.99,
    880,
    1046.5
   ],
   "step": 0.5,
   "wave": "sine",
   "soft": 1
  },
  "desc": "Cascading harp notes"
 },
 {
  "id": "cello-drone",
  "name": "Cello Drone",
  "cat": "Music",
  "icon": "music",
  "type": "drone",
  "params": {
   "freq": 65.41
  },
  "desc": "One deep cello-like tone"
 },
 {
  "id": "jazz-brushes",
  "name": "Jazz Brushes",
  "cat": "Music",
  "icon": "moon",
  "type": "beat",
  "params": {
   "bpm": 95,
   "energy": 0.4,
   "chords": 1,
   "style": "lofi"
  },
  "desc": "Slow brushed groove, late night"
 },
 {
  "id": "church-organ",
  "name": "Church Organ",
  "cat": "Music",
  "icon": "sparkle",
  "type": "pad",
  "params": {
   "root": 87.31,
   "slow": 0.03
  },
  "desc": "Deep still organ chords"
 },
 {
  "id": "kalimba",
  "name": "Kalimba",
  "cat": "Music",
  "icon": "sun",
  "type": "arp",
  "params": {
   "notes": [
    523.25,
    659.25,
    783.99,
    1046.5,
    783.99
   ],
   "step": 0.8,
   "wave": "triangle",
   "soft": 1
  },
  "desc": "Warm thumb-piano melody"
 },
 {
  "id": "vinyl-piano",
  "name": "Vinyl Piano",
  "cat": "Music",
  "icon": "music",
  "type": "piano",
  "params": {
   "root": 220,
   "slow": 0.9
  },
  "desc": "Low dusty piano, record feel"
 },
 {
  "id": "string-pad",
  "name": "String Pad",
  "cat": "Music",
  "icon": "heart",
  "type": "pad",
  "params": {
   "root": 146.83,
   "slow": 0.05
  },
  "desc": "Slow string ensemble wash"
 },
 {
  "id": "muted-trumpet",
  "name": "Muted Trumpet",
  "cat": "Music",
  "icon": "moon",
  "type": "trumpet",
  "params": {
   "root": 174.61
  },
  "desc": "Even softer, deeper trumpet"
 }
];
export const MODES = [
 {
  "id": "calm",
  "name": "Calm down",
  "sub": "Slow your mind",
  "icon": "wind",
  "bg": "#cfc9ec",
  "mix": [
   [
    "calm-rain",
    0.7
   ],
   [
    "calm-pad",
    0.45
   ]
  ]
 },
 {
  "id": "focus",
  "name": "Focus",
  "sub": "One thing at a time",
  "icon": "target",
  "bg": "#f5d67a",
  "mix": [
   [
    "brown-noise",
    0.75
   ],
   [
    "focus-pad",
    0.4
   ]
  ]
 },
 {
  "id": "moving",
  "name": "Get Moving",
  "sub": "Energy to move your body",
  "icon": "bolt",
  "bg": "#b3c69c",
  "mix": [
   [
    "workout-128",
    0.9
   ]
  ]
 },
 {
  "id": "sleep",
  "name": "Sleep",
  "sub": "Wind down gently",
  "icon": "moon",
  "bg": "#f6ddd2",
  "mix": [
   [
    "sleep-rain",
    0.65
   ],
   [
    "moon-pad",
    0.4
   ]
  ]
 }
];
export const PRESETS = [
 {
  "name": "Study Flow",
  "desc": "Brown noise + rain + soft piano",
  "mix": [
   [
    "brown-noise",
    0.7
   ],
   [
    "rain-window",
    0.35
   ],
   [
    "soft-piano",
    0.3
   ]
  ]
 },
 {
  "name": "Stress-Free",
  "desc": "Rain + ocean breath + calm pad",
  "mix": [
   [
    "calm-rain",
    0.6
   ],
   [
    "ocean-breath",
    0.45
   ],
   [
    "calm-pad",
    0.4
   ]
  ]
 },
 {
  "name": "Deep Work",
  "desc": "Brown noise + deep drone",
  "mix": [
   [
    "brown-noise",
    0.65
   ],
   [
    "deep-work",
    0.4
   ]
  ]
 },
 {
  "name": "Gym Session",
  "desc": "Workout beat + gym bass",
  "mix": [
   [
    "workout-128",
    0.85
   ],
   [
    "gym-bass",
    0.5
   ]
  ]
 },
 {
  "name": "Night Calm",
  "desc": "Sleep rain + moon pad",
  "mix": [
   [
    "sleep-rain",
    0.6
   ],
   [
    "moon-pad",
    0.45
   ],
   [
    "night-ocean",
    0.3
   ]
  ]
 },
 {
  "name": "Morning Wake-Up",
  "desc": "Morning energy + birds",
  "mix": [
   [
    "morning-energy",
    0.6
   ],
   [
    "morning-birds",
    0.35
   ]
  ]
 }
];
export const CAT_GRAD = {
 "Calm": [
  "#cfc9ec",
   "#cfc9ec"
 ],
 "Focus": [
  "#f5d67a",
   "#f5d67a"
 ],
 "Sleep": [
  "#f6ddd2",
   "#f6ddd2"
 ],
 "Energy": [
  "#f2b880",
   "#f2b880"
 ],
 "Nature": [
  "#b3c69c",
   "#b3c69c"
 ],
 "Music": [
  "#b9cfe0",
   "#b9cfe0"
 ]
};
export const CAT_COLOR = {
 "Calm": "#cfc9ec",
 "Focus": "#f5d67a",
 "Sleep": "#f6ddd2",
 "Energy": "#f2b880",
 "Nature": "#b3c69c",
 "Music": "#b9cfe0"
};
export const CATS = ['All','Calm','Focus','Sleep','Energy','Nature','Music'];
export const byId = Object.fromEntries(SOUNDS.map(s => [s.id, s]));
