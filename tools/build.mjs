// Construit dist/tazzdel-outdoor-card.js : la carte + la vue extérieure de tazzdel (src/tazzdel/) intégrée.
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('package.json', root), 'utf8'));
let card = fs.readFileSync(new URL('src/tazzdel-outdoor-card.js', root), 'utf8');
let js = fs.readFileSync(new URL('src/tazzdel/view.js', root), 'utf8');
const css = fs.readFileSync(new URL('src/tazzdel/view.css', root), 'utf8');

// retouches de la vue (chacune doit trouver exactement son texte, sinon la construction s'arrête)
const fails = [];
const patch = (a, b, label, optional) => { const n = js.split(a).length - 1; if (n === 1) js = js.replace(a, () => b); else if (!(optional && n === 0)) fails.push(label + ' : ' + n + ' occurrence(s)'); };
// interrupteurs : deux appuis pour allumer / éteindre (protection contre les appuis par erreur)
patch("if(c&&!c.classList.contains('un')){swToggle(c.getAttribute('data-id'));return}",
  "if(c&&!c.classList.contains('un')){var __id=c.getAttribute('data-id'),__n=Date.now();if(SWS.arm&&SWS.arm.id===__id&&__n<SWS.arm.t){SWS.arm=null;swToggle(__id)}else{SWS.arm={id:__id,t:__n+3000};swDraw();setTimeout(swDraw,3050)}return}", 'interrupteurs : confirmation');
patch("h+='<div class=\"swc'+(o.on?' on':'')+(o.un?' un':'')+'\"", "var __a=SWS.arm&&SWS.arm.id===o.id&&Date.now()<SWS.arm.t;h+='<div class=\"swc'+(o.on?' on':'')+(o.un?' un':'')+(__a?' arm':'')+'\"", 'interrupteurs : surbrillance');
patch("(o.un?'indisponible':o.on?'allumé':'éteint')", "(__a?'toucher encore':o.un?'indisponible':o.on?'allumé':'éteint')", 'interrupteurs : texte');
// pas de cerveau IA ni de robot Watt dans cette carte (ils vivent dans energie-card)
patch("mk('solB18',", "false&&mk('solB18',", 'sans cerveau IA', true);
patch("mk('solB14',", "false&&mk('solB14',", 'sans robot Watt (1)', true);
patch("mk('solB15',", "false&&mk('solB15',", 'sans robot Watt (2)', true);
for (const n of [30, 31, 32, 33]) patch("mk('solB" + n + "',", "false&&mk('solB" + n + "',", 'sans apparences de Watt (' + n + ')', true);
// brouillard : voile qui monte en douceur (l'original commençait net à y = 380, d'où une ligne visible)
patch("if(ST.fog){var fg=fx.createLinearGradient(0,380,0,941);fg.addColorStop(0,'rgba(215,225,235,'+.35*(1-d*.6)+')');fg.addColorStop(1,'rgba(215,225,235,'+.5*(1-d*.6)+')');fx.fillStyle=fg;fx.fillRect(0,380,1672,561)}",
  "if(ST.fog){var fg=fx.createLinearGradient(0,120,0,941);fg.addColorStop(0,'rgba(215,225,235,0)');fg.addColorStop(.4,'rgba(215,225,235,'+.22*(1-d*.6)+')');fg.addColorStop(1,'rgba(215,225,235,'+.4*(1-d*.6)+')');fx.fillStyle=fg;fx.fillRect(0,120,1672,821)}", 'brouillard sans ligne', true);
// brouillard : nuages clairs et légers au lieu de gros nuages gris foncé
patch("var gcol=lerp(255,95,oc)*(1-d*.82)", "var gcol=lerp(255,ST.fog?212:95,oc)*(1-d*.82)", 'brouillard : nuages clairs', true);
patch("drawCloud(c,col,c.a*(oc>.5?.92:.75))", "drawCloud(c,col,c.a*(ST.fog?.5:oc>.5?.92:.75))", 'brouillard : nuages légers', true);
// marque réglable dans les textes dessinés par la carte
patch(">ZENDURE</text>", ">'+__BRI+'</text>", 'marque : icône batterie');
patch("fx.fillText('ZENDURE',cx,top+27)", "fx.fillText(__BRI,cx,top+27,86)", 'marque : blocs');
patch("Carte Zendure (vue simple", "Carte '+__BRL+' (vue simple", 'marque : menu', true);
patch("🤖 Zendure · vue simple", "🤖 '+__BRL+' · vue simple", 'marque : titre', true);
patch("b.textContent='🤖 Zendure'", "b.textContent='🤖 '+__BRL", 'marque : bouton');
// photos de la marque choisie (BRAND.ph, voir src/photos/) à la place des photos nettoyées
patch("var BG='data", "var __PH=(BRAND||{}).ph||{},BG=__PH.BG||'data", 'photos : jour');
patch(",BGN='data", ",BGN=__PH.BGN||'data", 'photos : nuit');
patch(",BGN2='data", ",BGN2=__PH.BGN2||'data", 'photos : crépuscule');
patch('var IMGS=["', 'var IMGS=[((BRAND||{}).ph||{}).ZEN||"', 'photos : vue robots');
if (!fs.existsSync(new URL('src/tazzdel/DEBRANDED', root))) console.warn('Attention : photos non nettoyées (lancez python3 tools/debrand.py)');
if (fails.length) { console.error('Vue tazzdel, retouches impossibles :\n' + fails.join('\n')); process.exit(1); }

const rw = c => c.replace(/(^|[\s,>+~(}{\/])(html|body)(?=[\s.#:\[,{>+~)])/g, (_, p, t) => p + (t === 'html' ? '.tzhtml' : '.tzbody'));
const view = 'const TAZZ = {\nCSS: ' + JSON.stringify(rw(css)) + ',\n' +
  'RUN: function (document, window, self, globalThis, setTimeout, setInterval, clearTimeout, clearInterval, requestAnimationFrame, cancelAnimationFrame, location, getHass, D, UN, derived, toast, batSetInfo, console, BRAND) {\n' +
  "var __BRN=String((BRAND||{}).name==null?'ZENDURE':(BRAND||{}).name).trim(),__BRI=__BRN.toUpperCase(),__BRL=__BRN?__BRN.charAt(0).toUpperCase()+__BRN.slice(1).toLowerCase():'Batteries';\n" +
  // aides de la page d'origine dont la vue a besoin
  "var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};\n" +
  "var ALR={list:[],seen:{},openSince:{},sound:LS.get('zsound')==='1',ctx:null};\n" +
  "function beep(){try{if(!ALR.ctx)ALR.ctx=new (window.AudioContext||window.webkitAudioContext)();var c=ALR.ctx;[0,.3].forEach(function(t){var o=c.createOscillator(),g=c.createGain();o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.2,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.25);o.start(c.currentTime+t);o.stop(c.currentTime+t+.26)})}catch(e){}}\n" +
  "function svc(d,s,x){var h=getHass();if(h)return h.callService(d,s,x)}\n" +
  // verrou de la voiture : détection par défaut (carLkJs la remplace par la sienne) ; D.evLock mis à jour si l'éditeur n'en fixe pas
  "var carLock=function(st){try{var L=Object.keys(st).filter(function(i){return i.indexOf('lock.')===0&&/voiture|car|auto|ev|megane|tesla|zoe|twingo|model/i.test(i+' '+((st[i].attributes||{}).friendly_name||''))});if(!L.length)return null;var un=L.some(function(i){return /unlocked|open|unlocking/.test(st[i].state)});return un?'unlocked':'locked'}catch(e){return null}};\n" +
  "setInterval(function(){try{if(!D.lockCfg){var h=getHass();if(h)D.evLock=carLock(h.states)}}catch(e){}},2000);\n" +
  js + '\n' + fs.readFileSync(new URL('src/brand.js', root), 'utf8') + '\n' + fs.readFileSync(new URL('src/waterheater.js', root), 'utf8') + '\n}\n};';
// photos d'origine de chaque marque (src/photos/<nom>/bg, bgn, bgn2, zen .jpg), embarquées dans la carte
const phDir = new URL('src/photos/', root), PH_FILES = [['BG', 'bg'], ['BGN', 'bgn'], ['BGN2', 'bgn2'], ['ZEN', 'zen']];
const phSets = fs.existsSync(phDir) ? fs.readdirSync(phDir).filter(n => fs.statSync(new URL(n + '/', phDir)).isDirectory()).sort() : [];
const ph = phSets.length ? "// photos d'origine de chaque marque (src/photos/<nom>/bg, bgn, bgn2, zen .jpg)\nconst TZ_PH = {" + phSets.map(n => JSON.stringify(n) + ': {' + PH_FILES.filter(([, f]) => fs.existsSync(new URL(n + '/' + f + '.jpg', phDir))).map(([k, f]) => JSON.stringify(k) + ': ' + JSON.stringify('data:image/jpeg;base64,' + fs.readFileSync(new URL(n + '/' + f + '.jpg', phDir)).toString('base64'))).join(', ') + '}').join(', ') + '};\n\n' : '';
card = card.replace('/*@@VIEW@@*/', () => ph + view).replace(/@@VERSION@@/g, 'v' + pkg.version);
fs.mkdirSync(new URL('dist/', root), { recursive: true });
fs.writeFileSync(new URL('dist/tazzdel-outdoor-card.js', root), card);
console.log('OK : dist/tazzdel-outdoor-card.js (' + Math.round(card.length / 1024) + ' Ko)');
