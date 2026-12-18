// The Focera brand logo — ported 1:1 from focera-app/icons/icon.svg:
// a near-black (#111111, true black — logo only) rounded-square tile on
// cream, holding a cream sound mark (dot + two arcs) with one butter-yellow
// dot accent, and soft pastel dots on the outer tile. No star, no ripple.
import React from 'react';
import Svg, { Rect, Circle, Path, Defs, LinearGradient, Stop } from 'react-native-svg';

export default function BrandLogo({ size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Defs>
        <LinearGradient id="brandBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fdfaf2" />
          <Stop offset="1" stopColor="#f1e8d8" />
        </LinearGradient>
      </Defs>
      <Rect width="512" height="512" rx="112" fill="url(#brandBg)" />
      <Circle cx="96" cy="404" r="34" fill="#cfc9ec" opacity={0.65} />
      <Circle cx="420" cy="96" r="24" fill="#b3c69c" opacity={0.65} />
      <Rect x="118" y="118" width="276" height="276" rx="72" fill="#111111" />
      <Circle cx="352" cy="160" r="17" fill="#f5d67a" />
      <Circle cx="206" cy="256" r="27" fill="#f6f1e7" />
      <Path d="M262 208a68 68 0 0 1 0 96" stroke="#f6f1e7" strokeWidth="26" strokeLinecap="round" fill="none" />
      <Path d="M300 176a114 114 0 0 1 0 160" stroke="#f6f1e7" strokeWidth="26" strokeLinecap="round" fill="none" opacity={0.55} />
    </Svg>
  );
}

// Large breathing artwork for the Now Playing screen — the brand mark
// inside a lavender circle, exactly like the web player's hero SVG.
export function PlayerArtwork({ size = 220 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="88" fill="#cfc9ec" />
      <Rect x="46" y="46" width="108" height="108" rx="30" fill="#111111" />
      <Circle cx="130" cy="66" r="7" fill="#f5d67a" />
      <Circle cx="81" cy="100" r="11" fill="#f6f1e7" />
      <Path d="M104 81a27 27 0 0 1 0 38" stroke="#f6f1e7" strokeWidth="10" strokeLinecap="round" fill="none" />
      <Path d="M119 68a45 45 0 0 1 0 64" stroke="#f6f1e7" strokeWidth="10" strokeLinecap="round" fill="none" opacity={0.55} />
    </Svg>
  );
}
