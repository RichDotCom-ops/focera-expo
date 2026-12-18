// Focera design system — Theme v4 pastel template (matches the web app's
// styles.css "Theme v4" block 1:1). Warm off-white, pastel cards, ink text,
// black primary actions. Only the LOGO tile is true black (#111111);
// buttons/text use the warm ink #211d19 — Hassan was explicit about that.
export const FONT = {
  serif: 'Fraunces_600SemiBold',
  body: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semi: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
};

// Pastel accents — identical in light and dark (cards/tiles keep their fill).
export const PASTEL = {
  lavender: '#cfc9ec',
  butter: '#f5d67a',
  sage: '#b3c69c',
  blush: '#f6ddd2',
  sky: '#b9cfe0',
  peach: '#f2b880',
};

export const LIGHT = {
  bg: '#f6f1e7',
  card: '#fffdf7',
  primary: '#211d19',
  onPrimary: '#ffffff',
  primaryGrad: ['#211d19', '#211d19'],
  gold: '#f5d67a',
  goldLight: '#f5d67a',
  ink: '#211d19',
  muted: '#8a8178',
  line: '#e7ddcb',
  softTile: '#f3ecdc',
  tabBar: '#fffdf7',
  danger: '#a03d2a',
  switchOff: '#ddd2bf',
  modeIconTile: 'rgba(255,255,255,0.8)',
  modeSub: 'rgba(33,29,25,0.62)',
  ...PASTEL,
};
export const DARK = {
  bg: '#1f1b18',
  bgGrad: ['#1f1b18', '#1f1b18'],
  card: '#2b2521',
  primary: '#f6f1e7',
  onPrimary: '#211d19',
  primaryGrad: ['#f6f1e7', '#f6f1e7'],
  gold: '#6b5a26',
  goldLight: '#6b5a26',
  ink: '#f6f1e7',
  muted: '#a79c8f',
  line: '#3a332c',
  softTile: '#3a332c',
  tabBar: '#2b2521',
  danger: '#d97a5f',
  switchOff: '#55483c',
  modeIconTile: 'rgba(255,255,255,0.12)',
  modeSub: 'rgba(33,29,25,0.62)',
  // Pastel cards keep their light fills in dark mode (web parity);
  // the deepened softs below are used for tinted surfaces.
  ...PASTEL,
  lavenderSoft: '#3d3757',
  skySoft: '#2f4256',
  blushSoft: '#57403a',
  sageSoft: '#3f5238',
  butterSoft: '#6b5a26',
};
export const RADIUS = { card: 24, tile: 18, pill: 14 };
export const SHADOW = {
  shadowColor: '#211d19',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.08,
  shadowRadius: 30,
  elevation: 4,
};
