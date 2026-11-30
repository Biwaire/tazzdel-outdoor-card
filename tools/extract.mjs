// Extrait la vue « Installation solaire extérieur » d'un fichier energy-dashboard de tazzdel.
// Usage : node tools/extract.mjs chemin/energy-dashboard-v3_x.html
// Produit src/tazzdel/view.css et src/tazzdel/view.js (à reconstruire ensuite avec tools/build.mjs).
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('Usage : node tools/extract.mjs energy-dashboard.html'); process.exit(1); }
const html = fs.readFileSync(file, 'utf8');
const root = new URL('../', import.meta.url);

// scripts et styles de la vue extérieure, dans l'ordre de la page
const SCRIPTS = ['solJs', 'zenJs', 'camJs', 'calJs', 'carLkJs', 'windJs', 'robotJs', 'humanoidJs', 'saucerJs'];
const STYLES = ['solCss'];
const grab = (tag, id) => {
  const a = html.indexOf('<' + tag + ' id="' + id + '">');
  if (a < 0) return null;
  const s = a + ('<' + tag + ' id="' + id + '">').length;
  return html.slice(s, html.indexOf('</' + tag + '>', s));
};
let js = '', css = '';
const found = [], missing = [];
for (const id of SCRIPTS) { const b = grab('script', id); if (b == null) { missing.push(id); continue; } found.push(id); js += '\n/* ===== ' + id + ' ===== */\ntry {\n' + b + '\n} catch (e) { console.error("[tazzdel-outdoor-card] ' + id + '", e); }\n'; }
for (const id of STYLES) { const b = grab('style', id); if (b == null) { missing.push(id); continue; } found.push(id); css += b + '\n'; }

// libellés météo de la page d'origine
const wx = html.match(/const WXFR=\{[^}]*\};\s*const WXI=\{[^}]*\};/);
const ver = (html.match(/energy-dashboard[-_ ]v?(\d+[._]\d+)/i) || [])[1] || '';
fs.mkdirSync(new URL('src/tazzdel/', root), { recursive: true });
fs.writeFileSync(new URL('src/tazzdel/view.js', root), (wx ? wx[0].replace(/const /g, 'var ') + '\n' : '') + js);
fs.writeFileSync(new URL('src/tazzdel/view.css', root), css);
fs.writeFileSync(new URL('src/tazzdel/SOURCE.txt', root), 'Vue extraite de ' + file.split('/').pop() + (ver ? ' (v' + ver + ')' : '') + '\nÉléments : ' + found.join(', ') + (missing.length ? '\nAbsents : ' + missing.join(', ') : '') + '\n');
console.log('OK : ' + found.join(', ') + (missing.length ? ' · absents : ' + missing.join(', ') : '') + ' · ' + Math.round((js.length + css.length) / 1024) + ' Ko');
