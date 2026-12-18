// Verify src/data.js holds exactly 110 unique sound ids, matching the web app.
const fs = require('fs');
function loadData(file) {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/export const /g, 'const ');
  code += '\n;module.exports = { SOUNDS, MODES, PRESETS, CATS, byId };';
  const m = { exports: {} };
  new Function('module', 'exports', code)(m, m.exports);
  return m.exports;
}
const rn = loadData(process.env.HOME + '/workspace/focera-expo/src/data.js');
// web ids
const web = fs.readFileSync(process.env.HOME + '/workspace/focera-app/app.js', 'utf8');
const webIds = [...web.matchAll(/\n  N\('([a-z0-9-]+)'/g)].map(x => x[1]);
const rnIds = rn.SOUNDS.map(s => s.id);
console.log('RN sounds:', rnIds.length, '| unique:', new Set(rnIds).size);
console.log('web ids found:', webIds.length);
const missing = webIds.filter(id => !rnIds.includes(id));
const extra = rnIds.filter(id => !webIds.includes(id));
console.log('missing from RN:', missing, '| extra in RN:', extra);
// deep-compare params for every sound
const webSrc = web.slice(web.indexOf('const SOUNDS'), web.indexOf('const byId'));
const N = (id,name,cat,ic,type,params,desc) => ({id,name,cat,icon:ic,type,params,desc});
const webSounds = new Function('N', 'return ' + webSrc.replace('const SOUNDS =','').replace(/;\s*$/,''))(N);
let diffs = 0;
for (const ws of webSounds) {
  const rs = rn.byId[ws.id];
  if (JSON.stringify(ws) !== JSON.stringify(rs)) { diffs++; console.log('DIFF', ws.id); }
}
console.log('param diffs:', diffs, '| modes:', rn.MODES.length, '| presets:', rn.PRESETS.length);
console.log(rnIds.length === 110 && new Set(rnIds).size === 110 && !missing.length && !diffs ? 'SOUNDS CHECK PASS' : 'SOUNDS CHECK FAIL');
