// SVG icon component — renders the web app's ICON_PATHS fragments with
// react-native-svg. Icons only, never emojis (product rule #4).
// The web data names one glyph 'star' (used by a few sleep/music sounds);
// per the current design rules there is no star anywhere in Focera, so
// 'star' renders as 'sparkle' instead. Sound data itself is unchanged.
import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { ICON_PATHS } from '../data';

function parseAttrs(str) {
  const attrs = {};
  const re = /([a-zA-Z-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(str))) attrs[m[1]] = m[2];
  return attrs;
}

function renderFragment(svgInner, color) {
  const els = [];
  const re = /<(path|circle|rect)\s+([^>]*?)\/>/g;
  let m, i = 0;
  while ((m = re.exec(svgInner))) {
    const [, tag, attrStr] = m;
    const a = parseAttrs(attrStr);
    const fill = a.fill === 'currentColor' ? color : a.fill;
    const stroke = a.stroke === 'none' ? 'none' : color;
    const common = {
      key: i++,
      opacity: a.opacity ? parseFloat(a.opacity) : undefined,
      fill: fill || 'none',
      stroke,
      strokeWidth: stroke === 'none' ? 0 : 2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    };
    if (tag === 'path') els.push(<Path {...common} d={a.d} />);
    else if (tag === 'circle')
      els.push(<Circle {...common} cx={parseFloat(a.cx)} cy={parseFloat(a.cy)} r={parseFloat(a.r)} />);
    else if (tag === 'rect')
      els.push(<Rect {...common} x={parseFloat(a.x)} y={parseFloat(a.y)} width={parseFloat(a.width)} height={parseFloat(a.height)} rx={a.rx ? parseFloat(a.rx) : undefined} />);
  }
  return els;
}

export default function Icon({ name, size = 24, color = '#211d19', style }) {
  const key = name === 'star' ? 'sparkle' : name;
  const inner = ICON_PATHS[key] || ICON_PATHS.music;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {renderFragment(inner, color)}
    </Svg>
  );
}
