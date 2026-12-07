// Construit dist/tazzdel-outdoor-card.js : la carte + la vue extérieure de tazzdel (src/tazzdel/) intégrée.
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('package.json', root), 'utf8'));
let card = fs.readFileSync(new URL('src/tazzdel-outdoor-card.js', root), 'utf8');
let js = fs.readFileSync(new URL('src/tazzdel/view.js', root), 'utf8');
const css = fs.readFileSync(new URL('src/tazzdel/view.css', root), 'utf8');

// retouches de la vue (chacune doit trouver exactement son texte, sinon la construction s'arrête)
const fails = [];
const patch = (a, b, label, optional) => { const n = js.split(a).length - 1; if (n === 1) js = js.replace(a, () => b); else if (!(optional && n === 0)) fails.push(label + ' : ' + n + ' occurrence(s)'); else console.warn('  (retouche sans objet dans cette version : ' + label + ')'); };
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
// réseau : « + » = prélèvement, « − » = injection (comme les capteurs Home Assistant et le panneau énergie)
patch("T('sGr',(g<-50?'+ ':g>50?'− ':'')", "T('sGr',(g<-50?'− ':g>50?'+ ':'')", 'réseau : signe de la tuile');
patch("$('sGr').style.fontSize=Math.abs(g)>=1000?'27px':'';", "$('sGr').style.fontSize=Math.abs(g)>=1000?'27px':Math.abs(g)>50?'33px':'';", 'réseau : taille avec le signe', true);
// couleurs des batteries : charge = vert (bulles qui montent), décharge = orange (bulles qui descendent)
patch("chg=w>0,gc=chg?'255,185,70':'80,255,160';", "chg=w>0,gc=chg?'80,255,160':'255,185,70';", 'batteries : couleur des blocs');
patch("py=chg?(y-ZH-10+u*(ZH+16)):(y-6-u*(ZH+16));", "py=chg?(y-6-u*(ZH+16)):(y-ZH-10+u*(ZH+16));", 'batteries : sens des bulles');
patch("fx.fillStyle=Math.abs(w)<15?'#6b7a8a':chg?'#e8740a':'#0f9a4a';", "fx.fillStyle=Math.abs(w)<15?'#6b7a8a':chg?'#0f9a4a':'#e8740a';", 'batteries : texte des blocs');
patch("var c=p>20?'#ffa64a':p<-20?'#7dff9a':'#bcd';", "var c=p>20?'#7dff9a':p<-20?'#ffa64a':'#bcd';", 'batteries : cartes du bas (couleur)');
patch("q>20?'#e8740a'||'#f5a04a':q<-20?'#4fe8a0':'#9fd8ff'", "q>20?'#4fe8a0':q<-20?'#f5a04a':'#9fd8ff'", 'batteries : vue robots (couleur)', true);
patch("(q>20?'#f5a04a':q<-20?'#4fe8a0':'#9fd8ff')", "(q>20?'#4fe8a0':q<-20?'#f5a04a':'#9fd8ff')", 'batteries : pages vue robots (couleur)', true);
patch("c=pw>20?'#f08a2a':pw<-20?'#2fbf6b':'#7f93a3'", "c=pw>20?'#2fbf6b':pw<-20?'#f08a2a':'#7f93a3'", 'batteries : panneau énergie (couleur)', true);
// vue robots : flux de chaque batterie (charge = vert vers la batterie, décharge = orange qui en sort)
patch("run(PA['b'+i],w>20?'#ffb04a':'#4fe8a0',Math.abs(w),w>20,t,5)", "run(PA['b'+i],w>20?'#4fe8a0':'#ffb04a',Math.abs(w),w<-20,t,5)", 'vue robots : flux des batteries', true);
// vue robots : têtes plus calmes (le mouvement déformait le décor derrière)
patch(" var e1=rotp(1181,311,1207,350,hR)", " var __hm=((BRAND||{}).heads&&!BRAND.heads())?0:.4;hL*=__hm;hLy*=__hm*1.1;hLx*=__hm;hR*=__hm;hRy*=__hm*1.1;hRx*=__hm;var e1=rotp(1181,311,1207,350,hR)", 'vue robots : têtes plus calmes', true);
// vue robots : le décor derrière les robots ne se déforme plus (fond sans les têtes + photo intacte hors des robots)
patch("function mkRB(box,ims){", fs.readFileSync(new URL('src/zenplate.js', root), 'utf8') + "\nfunction mkRB(box,ims){", 'robots : fond sans les têtes');
patch("uniform sampler2D I,W1,W2,W3;", "uniform sampler2D I,W1,W2,W3,P;", 'robots : texture du fond');
patch("vec3 c=texture2D(I,q/R).rgb;", "vec4 m1=texture2D(W1,q/R),m2=texture2D(W2,q/R),m3=texture2D(W3,q/R),h0=texture2D(W1,p/R);float mk=clamp(1.5*max(max(max(m1.r,m1.g),max(m1.b,m1.a)),max(max(max(m2.r,m2.g),max(m2.b,m2.a)),max(max(m3.r,m3.g),max(m3.b,m3.a)))),0.,1.);vec3 bg=mix(texture2D(I,p/R).rgb,texture2D(P,v).rgb,smoothstep(0.,.12,max(h0.r,h0.b)));vec3 c=mix(bg,texture2D(I,q/R).rgb,mk);", 'robots : composition');
patch("['I','W1','W2','W3','R','BX'", "['I','W1','W2','W3','P','R','BX'", 'robots : uniform du fond');
patch("g.uniform1i(U[['I','W1','W2','W3'][i]],i)});", "g.uniform1i(U[['I','W1','W2','W3'][i]],i)});var __pl=tzPlate(box,ims[0]),__tp=g.createTexture();g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,__tp);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,__pl);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.uniform1i(U.P,4);", 'robots : chargement du fond');
// extérieur : énergie des batteries vers la maison en orange (vert = charge)
patch("dots('bus'+NB,nrate(Fl,400,8),E.dis>E.pv*.6&&E.dis>25?GRN:GOLD", "dots('bus'+NB,nrate(Fl,400,8),E.dis>E.pv*.6&&E.dis>25?ORG:GOLD", 'flux : batteries vers maison (câble)');
patch("dots('house',nrate(E.house,320,9),E.dis>E.pv*.6&&E.dis>25?GRN:GOLD", "dots('house',nrate(E.house,320,9),E.dis>E.pv*.6&&E.dis>25?ORG:GOLD", 'flux : batteries vers maison (entrée)');
// guirlande de Noël : accrochée sous le bord du toit du bâtiment (elle partait vers le ciel à gauche)
patch("var P=[[[452,262],[740,254],[900,280],[1042,297]],", "var P=[[[450,306],[737,247],[900,278],[1042,303]],", 'guirlande : bord du toit', true);
// pylône : câbles animés parallèles deux à deux (gauche remontés, bas droite remonté au bout)
patch("['hv1','M 840 276 Q 960 232 1072 206", "['hv1','M 756 257 Q 915 233 1072 206", 'pylône : câble haut gauche');
patch("['hv2','M 872 296 Q 970 272 1062 249", "['hv2','M 872 279 Q 968 265 1062 249", 'pylône : câble bas gauche');
patch("['hv3','M 1330 252 Q 1240 224 1154 203", "['hv3','M 1394 267 Q 1273 236 1154 203", 'pylône : câble haut droite');
patch("['hv4','M 1285 292 Q 1220 268 1165 247", "['hv4','M 1310 285 Q 1238 267 1165 247", 'pylône : câble bas droite');
// vue robots : flux des batteries vers le bas de leur tube (au lieu de s'arrêter au milieu du bloc), flux maison jusqu'au pied du bâtiment
patch("b0:pl([[560,716],[560,640],[560,560]]),b1:pl([[785,716],[785,640],[785,560]]),b2:pl([[960,716],[960,640],[960,560]]),b3:pl([[1092,716],[1092,640],[1092,560]])", "b0:pl([[466,716],[466,681],[466,646]]),b1:pl([[709,718],[709,680],[709,642]]),b2:pl([[903,718],[903,676],[903,637]]),b3:pl([[1043,715],[1043,672],[1043,629]])", 'vue robots : flux vers les tubes', true);
patch("hs:pl([[882,716],[882,560],[880,455],[880,345]])", "hs:pl([[882,716],[882,580],[881,455]])", 'vue robots : flux maison', true);
// vue robots : câble au sol toujours de gauche (soleil, batteries) vers la droite (maison, réseau) ; orange en décharge, vert en charge, or pour le solaire seul
patch("run(PA.bus,d.chg>=d.dis?'#4fe8a0':'#ffb04a',Math.max(d.chg,d.dis,d.pv*.6),d.dis>d.chg&&d.pv<50,t,6);", "run(PA.bus,d.dis>d.chg+20?'#ffb04a':d.chg>20?'#4fe8a0':'#ffd23a',Math.max(d.chg,d.dis,d.pv*.6),false,t,6);", 'vue robots : sens du câble au sol', true);
// voiture : seuil « en charge » réglable (100 W par défaut au lieu de 1500 W, sinon une recharge lente ne s'affichait pas)
patch("E.ev=D.ev>=1500?D.ev:0;", "E.ev=D.ev>=(D.evMin!=null?D.evMin:100)?D.ev:0;", 'voiture : seuil de charge');
// blocs batteries de la scène : socle (trappe, portes, cadre) effacé quand le bloc est sorti ; texte de puissance un peu plus bas
patch("fx.fillStyle='#030609';fx.fillRect(cx-76,y-8,152,20);", "var __pv=1-clamp((h-.6)/.38,0,1);fx.globalAlpha=__pv;fx.fillStyle='#030609';fx.fillRect(cx-76,y-8,152,20);", 'batteries : socle (1)');
patch("/* bloc */", "fx.globalAlpha=1;/* bloc */", 'batteries : socle (2)');
patch("/* portes */", "/* portes */fx.globalAlpha=__pv;", 'batteries : socle (3)');
patch("fx.strokeStyle='rgba(120,140,160,.9)';fx.lineWidth=2;fx.strokeRect(cx-88,y-9,176,22);", "fx.strokeStyle='rgba(120,140,160,.9)';fx.lineWidth=2;fx.strokeRect(cx-88,y-9,176,22);fx.globalAlpha=1;", 'batteries : socle (4)');
patch("fx.moveTo(x0+12,top+60+v*5);fx.lineTo(x0+ZW-12,top+60+v*5)", "fx.moveTo(x0+12,top+72+v*5);fx.lineTo(x0+ZW-12,top+72+v*5)", 'batteries : rayures');
patch("fx.strokeText(wt,cx,top+58)", "fx.strokeText(wt,cx,top+66)", 'batteries : texte (1)');
patch("fx.fillText(wt,cx,top+58)", "fx.fillText(wt,cx,top+66)", 'batteries : texte (2)');
// vue robots, menu Options : libellés sur 2 lignes si besoin, bouton ON/OFF centré à droite (il passait sous la case)
patch(".zcm.xqr{position:static;width:100%;height:38px;border-radius:9px;text-align:left;padding:0 12px;font-size:15px;font-weight:700;margin-top:5px;white-space:nowrap;overflow:hidden}", ".zcm.xqr{position:static;width:100%;height:auto;min-height:40px;border-radius:9px;text-align:left;padding:5px 8px 5px 12px;font-size:14px;line-height:1.2;font-weight:700;margin-top:5px;white-space:normal;overflow:hidden;display:flex;align-items:center;gap:8px}", 'options robots : cases');
patch(".xqs{float:right;font-size:12px;font-weight:800;padding:3px 8px;border-radius:9px;background:rgba(60,220,140,.28);color:#9dffd0;margin-top:3px}", ".xqs{margin-left:auto;flex:none;white-space:nowrap;font-size:12px;font-weight:800;padding:3px 8px;border-radius:9px;background:rgba(60,220,140,.28);color:#9dffd0}", 'options robots : bouton ON');
// vue robots : occupe toute la carte (1672×941, plus de bandes noires) et la jauge voiture ne dépasse plus à droite
patch("#zenV{position:absolute;left:0;top:0;width:1600px;height:900px;", "#zenV{position:absolute;left:0;top:0;width:1672px;height:941px;", 'vue robots plein cadre');
patch("SC=1600/1672,", "SC=1,", 'vue robots échelle 1');
patch("#zev{position:absolute;left:1330px;top:738px;width:332px;", "#zev{position:absolute;left:1296px;top:738px;width:332px;", 'jauge voiture vue robots');
// Décors de Noël / saison coupés depuis le panneau Options (window.__noelOff, voir src/extras.js)
patch("var X2={eco:false,", "var X2=window.__X2={eco:false,", 'X2 accessible');
patch("function feteNow(){if(X2.feteForce!=null)", "function feteNow(){if(window.__noelOff&&X2.feteForce==null)return null;if(X2.feteForce!=null)", 'Noël coupé');
// production solaire du jour (kWh) sur la tuile
patch("T('sPvS',Math.round(ST.pvN*100)+' % du max');", "T('sPvS',(D.pvDay!=null&&isFinite(D.pvDay)?'Auj. '+(Math.round(D.pvDay*10)/10).toString().replace('.',',')+' kWh · ':'')+Math.round(ST.pvN*100)+' %'+(D.pvDay!=null&&isFinite(D.pvDay)?'':' du max'));", 'production du jour');
// batteries : « Charge » / « Décharge » en toutes lettres au lieu des flèches (positif = charge, comme derived())
patch("T('sBtS',(bn>=0?'+ ':'− ')+nS(Math.abs(bn))+' W');", "var __kw=function(v){v=Math.round(v);return v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+' kW':v+' W'};var __bt=bn>20?'Charge '+__kw(bn):bn<-20?'Décharge '+__kw(-bn):'Veille';T('sBtS',__bt);var __be=$('sBtS');if(__be)__be.style.fontSize=__bt.length>13?'14px':'';", 'batteries : tuile du haut');
patch('<span style="color:#7dff9a">▲ Charge ', '<span style="color:#7dff9a">Charge ', 'batteries : horloge vue robots (1)', true);
patch('<span style="color:#ffa24a">▼ Décharge ', '<span style="color:#ffa24a">Décharge ', 'batteries : horloge vue robots (2)', true);
patch("T('scw'+i,(p>20?'▼ ':p<-20?'▲ ':'● ')+nS(Math.abs(p))+' W');", "T('scw'+i,(p>20?'Charge ':p<-20?'Décharge ':'Veille ')+(Math.abs(p)>20?nS(Math.abs(p))+' W':''));", 'batteries : cartes du bas');
patch("var wt=(chg?'▼ ':'▲ ')+Math.abs(Math.round(w))+' W';fx.font='800 21px Inter,system-ui';", "var wt=Math.abs(w)<15?'Veille':(chg?'Charge ':'Décharge ')+Math.abs(Math.round(w))+' W';fx.font='800 '+(wt.length>13?17:20)+'px Inter,system-ui';", 'batteries : blocs de la scène');
patch("tx=(pw>20?'▼ '+Math.round(pw)+' W':pw<-20?'▲ '+Math.round(-pw)+' W':'● veille')", "tx=(pw>20?'Charge '+Math.round(pw)+' W':pw<-20?'Décharge '+Math.round(-pw)+' W':'Veille')", 'batteries : panneau énergie', true);
patch("T('zbw'+i,(q>20?'▼ ':q<-20?'▲ ':'● ')+nW(Math.abs(q))", "T('zbw'+i,(q>20?'Charge ':q<-20?'Décharge ':'Veille ')+(Math.abs(q)>20?nW(Math.abs(q)):'')", 'batteries : vue robots', true);
patch("(q>20?'▼ ':q<-20?'▲ ':'● ')+nw(Math.abs(q))", "(q>20?'Charge ':q<-20?'Décharge ':'Veille ')+(Math.abs(q)>20?nw(Math.abs(q)):'')", 'batteries : pages vue robots', true);
// caméras : panneau dans la carte avec une croix (au lieu d'une nouvelle fenêtre qu'il fallait quitter)
patch("function openCams(){var w=window.open('','_blank');", "function openCams(){if(window.__tzCams){window.__tzCams();return}var w=window.open('','_blank');", 'caméras : panneau dans la carte');
// vue robots (v3.8) : textes de la marque choisie ; néons ZENDURE seulement sur les photos ZENDURE
patch("fx.fillText('INFORMATIONS · ZENDURE',", "fx.fillText('INFORMATIONS · '+__BRI,", 'marque : panneau d\'informations', true);
patch("function neonDraw(na,now){neonInit();", "function neonDraw(na,now){if(((BRAND||{}).photos||'')!=='zendure')return;neonInit();", 'marque : néons', true);
patch("'Tube Zendure vivant','Particules dans le tube Zendure'", "'Tube '+__BRL+' vivant','Particules dans le tube '+__BRL", 'marque : option tube', true);
patch("le givre sur les Zendure'", "le givre sur les batteries'", 'marque : option seuil', true);
patch("rayons glacés sur les Zendure'", "rayons glacés sur les batteries'", 'marque : option givre', true);
patch("'❄ TEST · REFROIDISSEMENT DES ZENDURE'", "'❄ TEST · REFROIDISSEMENT DES BATTERIES'", 'marque : givre (test)', true);
patch("+' · REFROIDISSEMENT DES ZENDURE'", "+' · REFROIDISSEMENT DES BATTERIES'", 'marque : givre', true);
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
  js + '\n' + fs.readFileSync(new URL('src/brand.js', root), 'utf8') + '\n' + fs.readFileSync(new URL('src/extratiles.js', root), 'utf8') + '\n' + fs.readFileSync(new URL('src/cams.js', root), 'utf8') + '\n' + fs.readFileSync(new URL('src/extras.js', root), 'utf8') + '\n}\n};';
// photos d'origine de chaque marque (src/photos/<nom>/bg, bgn, bgn2, zen .jpg), embarquées dans la carte
const phDir = new URL('src/photos/', root), PH_FILES = [['BG', 'bg'], ['BGN', 'bgn'], ['BGN2', 'bgn2'], ['ZEN', 'zen']];
const phSets = fs.existsSync(phDir) ? fs.readdirSync(phDir).filter(n => fs.statSync(new URL(n + '/', phDir)).isDirectory()).sort() : [];
const ph = phSets.length ? "// photos d'origine de chaque marque (src/photos/<nom>/bg, bgn, bgn2, zen .jpg)\nconst TZ_PH = {" + phSets.map(n => JSON.stringify(n) + ': {' + PH_FILES.filter(([, f]) => fs.existsSync(new URL(n + '/' + f + '.jpg', phDir))).map(([k, f]) => JSON.stringify(k) + ': ' + JSON.stringify('data:image/jpeg;base64,' + fs.readFileSync(new URL(n + '/' + f + '.jpg', phDir)).toString('base64'))).join(', ') + '}').join(', ') + '};\n\n' : '';
card = card.replace('/*@@VIEW@@*/', () => ph + view).replace(/@@VERSION@@/g, 'v' + pkg.version);
fs.mkdirSync(new URL('dist/', root), { recursive: true });
fs.writeFileSync(new URL('dist/tazzdel-outdoor-card.js', root), card);
console.log('OK : dist/tazzdel-outdoor-card.js (' + Math.round(card.length / 1024) + ' Ko)');
