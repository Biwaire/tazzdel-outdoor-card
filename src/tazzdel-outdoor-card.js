/* tazzdel-outdoor-card @@VERSION@@ · vue « Installation solaire extérieur » de tazzdel, en carte Home Assistant.
   Création : tazzdel · intégration en carte : Biwaire. Projet communautaire non officiel.
   © 2026 tazzdel et Biwaire · code : GPL-3.0-or-later · images intégrées : CC BY-NC 4.0 (voir LICENSE et LICENSE-IMAGES.md). */
const VERSION = '@@VERSION@@';

/*@@VIEW@@*/

// feuilles de style ajoutées par la vue : html/body → conteneurs de la carte
const rwCss = css => css.replace(/(^|[\s,>+~(}{\/])(html|body)(?=[\s.#:\[,{>+~)])/g, (_, p, t) => p + (t === 'html' ? '.tzhtml' : '.tzbody'));
const TZ_SCOPED = new Set(['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'mousemove', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel',
  'touchstart', 'touchend', 'touchmove', 'touchcancel', 'keydown', 'keyup', 'wheel', 'input', 'change']);
// température intérieure (thermostat, salon…) et verrou de la voiture : même détection que tazzdel
function houseTemp(st) {
  const ok = /salon|maison|living|s[eé]jour|int[eé]rieur|interieur|chambre|bureau|cuisine|indoor|thermostat|ambiance/i,
    ko = /ext[eé]rieur|exterieur|outdoor|dehors|garage|batter|cpu|zendure|solarflow|hyper|ballon|eau|cumulus|shelly|forecast|prevision|pr[eé]vision/i;
  let best = null, bs = -1;
  Object.keys(st).forEach(i => {
    const o = st[i], a = (o && o.attributes) || {}, nm = i + ' ' + (a.friendly_name || ''); let v = null, sc = 0;
    if (i.indexOf('climate.') === 0) { v = a.current_temperature; sc = 2; }
    else if (i.indexOf('sensor.') === 0 && a.device_class === 'temperature') { v = parseFloat(o.state); sc = 1; } else return;
    if (v == null || !isFinite(+v) || +v < -5 || +v > 45 || ko.test(nm)) return;
    if (ok.test(nm)) sc += 3; else if (sc < 2) return;
    if (sc > bs) { bs = sc; best = +v; }
  });
  return best;
}


// jeux de photos : 'izypower' = photos d'origine (marque peinte), 'neutre' = photos sans marque + texte réglable
// (un nouveau jeu = un dossier src/photos/<nom>/ et une ligne dans PHOTO_SETS)
const PHOTO_SETS = {
  izypower: { label: 'IZYPOWER (photos d\'origine)', name: 'IZYPOWER', sub: 'SuperCharged' },
  zendure: { label: 'ZENDURE (photos d\'origine)', name: 'ZENDURE', sub: 'SuperCharged' },
  isypower: { label: 'ISYPOWER (nouveau logo)', name: 'ISYPOWER', sub: 'SuperCharged' }
};
const photoMode = c => { const m = c && c.photos; if (m === 'neutre' || PHOTO_SETS[m]) return m; return c && (c.brand != null || c.brand_logo) ? 'neutre' : 'izypower'; };
// couleur de l'éditeur ([r, g, b]) ou texte CSS (#ff9a3d, red…) → couleur CSS
const rgbCss = v => Array.isArray(v) && v.length === 3 ? 'rgb(' + v.map(n => Math.max(0, Math.min(255, +n || 0))).join(',') + ')' : (typeof v === 'string' && v.trim() ? v.trim() : '');


class TazzdelOutdoorCard extends HTMLElement {
  static getConfigElement() { return document.createElement('tazzdel-outdoor-card-editor'); }
  static getStubConfig() { return {}; }
  setConfig(c) {
    if (!c) throw new Error('configuration manquante');
    const k = o => JSON.stringify([o && o.brand, o && o.brand_sub, o && o.brand_logo, o && o.brand_color, o && o.brand_sub_color, photoMode(o)]), re = this._built && this._c && k(this._c) !== k(c);
    this._c = Object.assign({ has_car: true, fullscreen_button: true }, c); this._det = null;
    const fsb = this.shadowRoot && this.shadowRoot.getElementById('tzfs'); if (fsb) fsb.style.display = this._c.fullscreen_button === false ? 'none' : '';
    if (re) { this._teardown(); if (this._h && this.isConnected) this._build(); }   // marque changée : on reconstruit la vue
  }
  set hass(h) { this._h = h; if (!this._built && this.isConnected) this._build(); }
  get hass() { return this._h; }
  get _hass() { return this._h; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }
  connectedCallback() { if (!this._built && this._h) this._build(); }
  disconnectedCallback() { this._teardown(); }
  _build() { this._built = true; this._buildTazz(); }
  _stop() {}
  _teardown() {
    const z = this._tz; this._tz = null;
    if (z) { z.dead = true; z.timers.forEach(clearTimeout); z.intervals.forEach(clearInterval); z.rafs.forEach(cancelAnimationFrame);
      z.listeners.forEach(([t, ty, f, o]) => { try { t.removeEventListener(ty, f, o); } catch (e) {} }); z.mo && z.mo.disconnect(); z.ro && z.ro.disconnect(); clearInterval(z.pump); }
    if (this._io) this._io.disconnect(); if (this._ro0) this._ro0.disconnect();
    if (this.shadowRoot) this.shadowRoot.innerHTML = '';
    this._built = false; this._card = null;
  }
  _buildTazz() {
    const r = this.shadowRoot || this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>
      :host{display:block}
      ha-card.tz{overflow:hidden;background:#03070c;border-radius:var(--ha-card-border-radius,12px);position:relative}
      .tzw{position:relative;width:100%;aspect-ratio:1672/941;overflow:hidden;margin:0 auto}
      .tzhtml,.tzbody{position:absolute;inset:0;margin:0;font-family:Inter,Roboto,system-ui,sans-serif;color:#eaf6ff;line-height:normal;letter-spacing:normal}
      #stage{position:absolute;left:0;top:0;width:1672px;height:941px;transform-origin:0 0;transform:scale(var(--s,.5));overflow:hidden}
      #lum{position:absolute;left:0;top:0;width:1672px;height:941px;display:block}
      #bnDock{display:none!important}
      #solSw .swc.arm{outline:3px solid #ffd24a!important;outline-offset:-3px}
      .tzmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;font:700 16px Inter,Roboto,sans-serif;color:#9fc8ff}
      .tzt{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);z-index:99999;max-width:80%;padding:10px 18px;border-radius:12px;background:rgba(4,12,26,.92);border:1px solid rgba(127,212,255,.6);color:#eaf6ff;font:600 15px Inter,Roboto,sans-serif;pointer-events:none;transition:opacity .4s}
      .fsb{position:absolute;right:10px;bottom:10px;z-index:99998;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(4,10,18,.66);border:1px solid rgba(127,212,255,.5);color:#cfeaff;font-size:18px}
      ha-card.tz.fs,ha-card.tz:fullscreen{position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center}
      ha-card.tz.fs .tzw,ha-card.tz:fullscreen .tzw{width:min(100vw,calc(100vh * 1672 / 941))}
    </style><ha-card class="tz"><div class="tzw"><div class="tzhtml"><div class="tzbody lum sol"><div id="stage"><div id="lum"></div><div id="bnDock"></div></div></div></div>
      <div class="tzmsg" id="tzmsg">Chargement de la vue extérieure…</div></div><div class="fsb" id="tzfs" title="Plein écran">⛶</div></ha-card>`;
    const card = this._card = r.querySelector('ha-card'), box = r.querySelector('.tzw'), stage = r.getElementById('stage');
    r.getElementById('tzfs').style.display = this._c.fullscreen_button === false ? 'none' : '';
    const fit = () => { const w = box.clientWidth; if (w) stage.style.setProperty('--s', (w / 1672).toFixed(5)); };
    const z = this._tz = { dead: false, timers: new Set(), intervals: new Set(), rafs: new Set(), listeners: [], own: Object.create(null) };
    z.ro = new ResizeObserver(fit); z.ro.observe(box); fit();
    r.getElementById('tzfs').onclick = e => {
      e.stopPropagation(); const d = document, cur = d.fullscreenElement || d.webkitFullscreenElement;
      if (cur || card.classList.contains('fs')) { if (cur) (d.exitFullscreen || d.webkitExitFullscreen).call(d); card.classList.remove('fs'); setTimeout(fit, 80); return; }
      const req = card.requestFullscreen || card.webkitRequestFullscreen, fake = () => card.classList.add('fs');
      try { const p = req ? req.call(card, { navigationUI: 'hide' }) : (fake(), null); p && p.catch && p.catch(fake); } catch (x) { fake(); }
      try { screen.orientation.lock('landscape').catch(() => {}); } catch (x) {}
      setTimeout(fit, 120);
    };
    setTimeout(() => { if (z.dead) return; const m = r.getElementById('tzmsg'); m && m.remove(); this._runTazz(TAZZ, r, z); }, 0);
  }
  _brand() {
    const c = this._c, m = photoMode(c), P = PHOTO_SETS[m];
    const whGet = () => this._c && this._c.water_heater, hpGet = () => this._c && this._c.heating, heads = () => !(this._c && this._c.robot_heads === false);
    const siGet = () => { if (!this._c) return null; const E = k => { try { return this._ent(k); } catch (e) { return null; } }; return Object.assign({ pv: E('pv'), pv_day: E('pv_day'), export: (this._c.grid_info || {}).export }, this._c.solar_info || {}); };
    const giGet = () => { if (!this._c) return null; let g = null; try { g = this._ent('grid'); } catch (e) { } return Object.assign({ grid: g }, this._c.grid_info || {}); };
    if (P) return { photos: m, ph: (typeof TZ_PH !== 'undefined' && TZ_PH[m]) || null, name: P.name, sub: P.sub, whGet, hpGet, giGet, siGet, heads };
    return { photos: 'neutre', name: c.brand || '', sub: c.brand_sub || '', logo: c.brand_logo, color: rgbCss(c.brand_color), sub_color: rgbCss(c.brand_sub_color), whGet, hpGet, giGet, siGet, heads };
  }
  _tazzData(D, UN, X) {
    const h = this._h; if (!h) return; const S = h.states, c = this._c;
    const inv = c.invert_grid ? -1 : 1, pv = Math.max(0, this._num(this._ent('pv')) || 0), grid = (this._num(this._ent('grid')) || 0) * inv;
    const bats = this._bats().slice(0, 4).map((b, i) => {
      let p = (b.power_in || b.power_out) ? (this._num(b.power_in) || 0) - (this._num(b.power_out) || 0) : (this._num(b.power) || 0);
      if (b.invert) p = -p; if (c.invert_bat) p = -p;
      return { name: b.name || 'Batterie ' + (i + 1), id: b.level || b.power || ('b' + i), lvlE: b.level, min: b.min, max: b.max, p, lvl: this._num(b.level), tmp: b.temperature ? this._num(b.temperature) : null };
    });
    const batSum = bats.reduce((a, b) => a + b.p, 0), car = c.has_car !== false;
    const ev = car ? Math.max(0, this._num(this._ent('ev')) || 0) : 0, homeE = this._ent('home');
    const home = homeE ? Math.max(0, this._num(homeE) || 0) : Math.max(0, pv + grid - batSum - ev);
    const we = this._st(c.weather || this._detect().weather), sc = this._solcast(), num = id => id ? this._num(id) : null;
    const ent = c.entities || {}, lock = ent.ev_lock && S[ent.ev_lock];
    Object.assign(D, { live: true, pv, grid, ev, evMin: isFinite(+c.ev_min) && c.ev_min !== '' && c.ev_min != null ? +c.ev_min : 100, evExt: false, evSoc: num(ent.ev_soc) || 0, lockCfg: !!ent.ev_lock, ...(ent.ev_lock ? { evLock: lock ? (/unlocked|open|unlocking|on/.test(lock.state) ? 'unlocked' : 'locked') : null } : {}),
      wx: we ? we.state : 'sunny', temp: we && we.attributes && isFinite(+we.attributes.temperature) ? +we.attributes.temperature : null,
      tin: ent.house_temp ? num(ent.house_temp) : houseTemp(S), today: num(sc.today) || 0, tomorrow: num(sc.tomorrow) || 0 });
    const pdE = this._ent('pv_day'), pdS = pdE && S[pdE], pdV = pdS ? parseFloat(pdS.state) : NaN, pdU = pdS ? (pdS.attributes.unit_of_measurement || '').toLowerCase() : '';
    D.pvDay = isFinite(pdV) ? (pdU === 'wh' ? pdV / 1000 : pdU === 'mwh' ? pdV * 1000 : pdV) : null;
    D.lvl = bats.map(b => b.lvl == null ? null : b.lvl); D.p = bats.map(b => b.p); D.tmp = bats.map(b => b.tmp);
    UN.length = 0; bats.forEach(b => UN.push({ name: b.name, id: b.id, lvl: b.lvlE }));
    this._bInfo = bats;
    // prévision Solcast détaillée du jour : [[heure, kW], …]
    const sd = this._st(sc.today), det = sd && sd.attributes && (sd.attributes.detailedForecast || sd.attributes.detailed_forecast);
    D.fc = Array.isArray(det) ? det.map(d => { const t = new Date(d.period_start); return [t.getHours() + t.getMinutes() / 60, +(d.pv_estimate ?? d.pv_estimate50 ?? 0)]; }) : [];
    X.house = home; X.chg = bats.reduce((a, b) => a + Math.max(0, b.p), 0); X.dis = bats.reduce((a, b) => a + Math.max(0, -b.p), 0);
  }
  _runTazz(T, root, z) {
    const card = this, Wn = window, Dc = document;
    const zh = root.querySelector('.tzhtml'), zb = root.querySelector('.tzbody');
    const head = Dc.createElement('div'); head.className = 'zhead'; root.insertBefore(head, root.firstChild);
    const base = Dc.createElement('style'); base.textContent = T.CSS; head.appendChild(base);
    const fail = e => console.error('[solar-outdoor-card · tazzdel]', e);
    const sT = (fn, ms, ...a) => { const id = Wn.setTimeout(() => { z.timers.delete(id); if (z.dead) return; try { typeof fn === 'function' && fn(...a); } catch (e) { fail(e); } }, ms); z.timers.add(id); return id; };
    const sI = (fn, ms, ...a) => { const id = Wn.setInterval(() => { if (z.dead) return; try { typeof fn === 'function' && fn(...a); } catch (e) { fail(e); } }, ms); z.intervals.add(id); return id; };
    const cT = id => { z.timers.delete(id); Wn.clearTimeout(id); }, cI = id => { z.intervals.delete(id); Wn.clearInterval(id); };
    const rAF = fn => { const id = Wn.requestAnimationFrame(t => { z.rafs.delete(id); if (z.dead) return; if (Dc.hidden) { rAF(fn); return; } try { fn(t); } catch (e) { fail(e); } }); z.rafs.add(id); return id; };
    const cAF = id => { z.rafs.delete(id); Wn.cancelAnimationFrame(id); };
    const addL = (tgt, scoped) => (ty, fn, o) => { if (ty === 'resize') return; const t = TZ_SCOPED.has(ty) ? root : tgt; t.addEventListener(ty, fn, o); z.listeners.push([t, ty, fn, o]); };
    const remL = tgt => (ty, fn, o) => (TZ_SCOPED.has(ty) ? root : tgt).removeEventListener(ty, fn, o);
    const toast = m => { let t = root.querySelector('.tzt'); if (!t) { t = Dc.createElement('div'); t.className = 'tzt'; root.querySelector('.tzw').appendChild(t); } t.textContent = m; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = 0; }, 3500); };
    const getHass = () => card._h;
    const loc = { search: '', hash: '', href: location.href, pathname: location.pathname };
    const bound = new Map(), bind = (o, v) => { let b = bound.get(v); if (!b) { b = v.bind(o); bound.set(v, b); } return b; };
    let winP, docP;
    const WOV = { setTimeout: sT, setInterval: sI, clearTimeout: cT, clearInterval: cI, requestAnimationFrame: rAF, cancelAnimationFrame: cAF,
      addEventListener: addL(Wn), removeEventListener: remL(Wn), getHass, location: loc,
      innerWidth: () => zh.clientWidth || Wn.innerWidth, innerHeight: () => zh.clientHeight || Wn.innerHeight };
    winP = new Proxy({}, {
      get(t, k) { if (k === 'window' || k === 'self' || k === 'globalThis' || k === 'parent' || k === 'top') return winP; if (k === 'document') return docP;
        if (k === 'innerWidth' || k === 'innerHeight') return WOV[k](); if (typeof k === 'string' && k in WOV) return WOV[k];
        if (k in z.own) return z.own[k]; const v = Wn[k]; return typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? bind(Wn, v) : v; },
      set(t, k, v) { z.own[k] = v; return true; }, has(t, k) { return k in z.own || k in Wn; }, deleteProperty(t, k) { delete z.own[k]; return true; }
    });
    const DOV = { body: () => zb, head: () => head, documentElement: () => zh, defaultView: () => winP,
      getElementById: () => id => root.getElementById(id), querySelector: () => q => root.querySelector(q), querySelectorAll: () => q => root.querySelectorAll(q),
      elementFromPoint: () => (x, y) => root.elementFromPoint(x, y), addEventListener: () => addL(Dc), removeEventListener: () => remL(Dc), location: () => loc };
    docP = new Proxy({}, { get(t, k) { if (typeof k === 'string' && DOV[k]) return DOV[k](); const v = Dc[k]; return typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? bind(Dc, v) : v; },
      set(t, k, v) { Dc[k] = v; return true; }, has(t, k) { return k in Dc; } });
    // styles ajoutés par la vue : html/body → conteneurs
    const done = new WeakMap(), fix = el => { const tx = el.textContent; if (done.get(el) === tx) return; const w = rwCss(tx); done.set(el, w); if (w !== tx) el.textContent = w; };
    z.mo = new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') { const p = m.target.parentNode; p && p.nodeName === 'STYLE' && fix(p); return; }
      if (m.target.nodeName === 'STYLE') fix(m.target); m.addedNodes.forEach(n => { if (n.nodeName === 'STYLE') fix(n); else if (n.querySelectorAll) n.querySelectorAll('style').forEach(fix); }); }));
    z.mo.observe(root, { childList: true, subtree: true, characterData: true });
    // données Home Assistant → D (format de la carte energie-card de tazzdel)
    const D = { live: true, pv: 0, grid: 0, ev: 0, evSoc: 0, lvl: [], p: [], tmp: [], wx: 'sunny', temp: null, tin: null, today: 0, tomorrow: 0 }, UN = [], X = { house: 0, chg: 0, dis: 0 };
    const pump = () => { try { this._tazzData(D, UN, X); } catch (e) { fail(e); } };
    pump(); z.pump = Wn.setInterval(pump, 1000);
    try { T.RUN(docP, winP, winP, winP, sT, sI, cT, cI, rAF, cAF, loc, getHass, D, UN, () => X, toast, () => this._batSet(), Wn.console, this._brand()); } catch (e) { fail(e); }
  }

  // réglages de chaque batterie (SOC mini / maxi) : ceux de l'éditeur, sinon trouvés par le nom (comme la page de tazzdel)
  _batSet() {
    if (this._bsT && Date.now() - this._bsT < 10000) return this._bsC; this._bsT = Date.now();
    const h = this._h, S = (h && h.states) || {}, mk = id => { const s = S[id]; if (!s) return null; const a = s.attributes || {}; return { id, v: +s.state, lo: a.min != null ? +a.min : 0, hi: a.max != null ? +a.max : 100, st: a.step != null ? +a.step : 1 }; };
    return this._bsC = (this._bInfo || []).map((u, i) => {
      const o = { u, i, min: u.min ? mk(u.min) : null, max: u.max ? mk(u.max) : null, cand: [] };
      const pre = (u.lvlE || '').replace(/^sensor\./, '').replace(/_(electric_level|soc|battery_level|niveau|level)$/, '');
      if (pre && (!o.min || !o.max)) Object.keys(S).forEach(id => {
        if (!id.startsWith('number.') || !id.includes(pre)) return; const un = (S[id].attributes || {}).unit_of_measurement; if (un && /^(w|kw|a|v|wh|kwh|°c|c)$/i.test(un)) return; const k = id.slice(7); o.cand.push(id);
        if (!o.min && /min.?soc|soc.?min|minsoc|discharge.?limit|limite.?decharge|reserve|minimum/.test(k)) o.min = mk(id);
        else if (!o.max && !/discharge|decharge|min/.test(k) && /soc.?set|socset|max.?soc|soc.?max|charge.?limit|limite.?charge|upper/.test(k)) o.max = mk(id);
      });
      // Izypower : les réglages SOC sont sur l'appareil « Cluster » (pas de préfixe commun) → pris s'il n'y en a qu'un
      if (!o.min || !o.max) {
        const one = re => { const L = Object.keys(S).filter(id => id.startsWith('number.') && re.test(id)); return L.length === 1 ? L[0] : null; };
        if (!o.max) { const id = one(/charge_soc_max|soc_max_charge/); if (id) o.max = mk(id); }
        if (!o.min) { const id = one(/soc_security|discharge_soc_min/); if (id) o.min = mk(id); }
      }
      return o;
    });
  }


  // ── lecture des capteurs ──
  _st(e) { return e && this._h && this._h.states[e]; }
  _num(e) {
    const s = this._st(e); if (!s) return null; const v = parseFloat(s.state); if (!isFinite(v)) return null;
    const u = (s.attributes.unit_of_measurement || '').toLowerCase();
    return u === 'kw' ? v * 1000 : u === 'mw' ? v * 1e6 : v;
  }
  _detect() {                  // détection automatique quand rien n'est renseigné
    if (this._det) return this._det;
    const S = this._h.states, ids = Object.keys(S), d = { bats: [] };
    const pw = id => id.startsWith('sensor.') && /^(w|kw)$/i.test(S[id].attributes.unit_of_measurement || '');
    const nm = id => (id + ' ' + (S[id].attributes.friendly_name || '')).toLowerCase();
    const find = (re, bad) => ids.find(id => pw(id) && re.test(nm(id)) && !(bad && bad.test(nm(id))));
    d.pv = find(/solaire|solar|pv_power|photovolt|production/, /prev|forecast|solcast|estim|jour|day|total|energy/);
    d.grid = find(/r[ée]seau|grid|linky|compteur|import/, /export|injection|total|energy/);
    d.weather = ids.find(id => id.startsWith('weather.'));
    // production solaire du jour (kWh)
    d.pv_day = ids.find(id => id.startsWith('sensor.') && /^(k?wh)$/i.test(S[id].attributes.unit_of_measurement || '') && /solaire|solar|pv|photovolt|production/.test(nm(id)) && /jour|today|daily|aujourd/.test(nm(id)) && !/prev|forecast|solcast|estim|tomorrow|demain|import|export|consom|grid|r[ée]seau|batt/.test(nm(id)));
    // Izypower / Isypower Titan : xxx_pile_average (%) + xxx_ac_input_and_output (W)
    ids.filter(id => /_pile_average$/.test(id)).slice(0, 7).forEach((lv, i) => {
      const p = lv.replace(/_pile_average$/, ''), pwr = ids.find(x => x.startsWith(p) && /ac_input_and_output|bat_in_out|_power$/.test(x) && pw(x));
      d.bats.push({ name: (S[lv].attributes.friendly_name || 'Batterie ' + (i + 1)).replace(/\s*(pile )?average.*$/i, '').trim() || 'Batterie ' + (i + 1), level: lv, power: pwr });
    });
    // Zendure : electric_level + output/input pack power
    if (!d.bats.length) ids.filter(id => /_electric_level$/.test(id)).slice(0, 7).forEach((lv, i) => {
      const p = lv.replace(/_electric_level$/, '');
      d.bats.push({ name: S[lv].attributes.friendly_name ? S[lv].attributes.friendly_name.replace(/\s*electric level.*$/i, '') : 'Batterie ' + (i + 1), level: lv, power_in: ids.find(x => x === p + '_output_pack_power'), power_out: ids.find(x => x === p + '_pack_input_power') });
    });
    return (this._det = d);
  }
  _ent(k) { const e = (this._c.entities || {})[k]; if (e) return e; if (k === 'pv' || k === 'grid' || k === 'pv_day') return this._detect()[k]; return null; }
  _bats() { const b = (this._c.batteries || []).filter(x => x && (x.level || x.power || x.power_in || x.power_out)); return (b.length ? b : this._detect().bats).slice(0, 7); }

  // météo → décor ; soleil → jour / coucher / nuit
  _solcast() {
    const c = this._c.solcast || {}, S = this._h.states, ids = Object.keys(S);
    const kwh = id => /^(k?wh)$/i.test((S[id].attributes || {}).unit_of_measurement || '');
    const f = (re, bad) => ids.find(id => id.startsWith('sensor.') && /solcast/.test(id) && kwh(id) && re.test(id) && !(bad && bad.test(id)));
    return {
      today: c.today || f(/forecast_today$|(prevision|previsions)(_pour)?_aujourd_?hui$/, /remaining|restant/),
      tomorrow: c.tomorrow || f(/forecast_tomorrow$|(prevision|previsions)(_pour)?_demain$/, /day_\d|jour_\d/),
      remaining: c.remaining || f(/remaining|restant/)
    };
  }
}
customElements.define('tazzdel-outdoor-card', TazzdelOutdoorCard);

// ── éditeur visuel ──
const SENSOR = { entity: { domain: 'sensor' } };
const LBL = {
  entities: 'Capteurs (vides = détection automatique)', pv: 'Production solaire (W)', pv_day: 'Production du jour (kWh)', grid: 'Réseau (W, positif = import)', home: 'Consommation maison (W)', ev: 'Recharge voiture (W)',
  ev_soc: 'Batterie de la voiture (%)', ev_lock: 'Verrou de la voiture', house_temp: 'Température intérieure (vide = automatique)',
  weather: 'Météo', solcast: 'Prévisions Solcast (vides = automatiques)', today: 'Prévision du jour (kWh)', tomorrow: 'Prévision de demain (kWh)',
  name: 'Nom', level: 'Niveau (%)', power: 'Puissance (W, un seul capteur)', power_in: 'Puissance de charge (W)', power_out: 'Puissance de décharge (W)', temperature: 'Température',
  min: 'Réglage SOC mini (number.*)', max: 'Réglage SOC maxi (number.*)', invert: 'Charge/décharge inversée',
  photos: 'Photos', brand: 'Marque écrite sur la photo (vide = aucune)', brand_sub: 'Sous-titre (vide = aucun)', brand_logo: 'Ou une image de logo (ex. /local/logo.png)', brand_color: 'Couleur de la marque', brand_sub_color: 'Couleur du sous-titre', marque: 'Marque',
  fullscreen_button: 'Bouton plein écran', robot_heads: 'Têtes des robots qui bougent', ev_min: 'Voiture en charge à partir de (W)',
  wh_name: 'Nom de la tuile', wh_power: 'Puissance (W)', wh_temp: 'Température', wh_entities: 'Autres entités (affichées en touchant la tuile)',
  hp_name: 'Nom de la tuile', hp_entity: 'Thermostats / pompes à chaleur (un ou plusieurs)', hp_power: 'Puissance (W)', hp_temp: 'Température intérieure (facultatif)', hp_entities: 'Autres entités (affichées en touchant la tuile)',
  si_month: 'Production du mois (kWh)', si_year: 'Production de l\'année (kWh)', si_total: 'Production totale (kWh)', si_savings: 'Économies (€)', si_price: 'Prix du kWh acheté (€/kWh)', si_entities: 'Autres entités (affichées en touchant la tuile)',
  gi_name: 'Nom', gi_day: 'Consommation du jour (kWh)', gi_hp: 'Heures pleines du jour (kWh)', gi_hc: 'Heures creuses du jour (kWh)', gi_cost: 'Coût du jour (€)', gi_export: 'Injection du jour (kWh)',
  gi_period: 'Période en cours (HP / HC)', gi_price_hp: 'Prix du kWh HP (ou base)', gi_price_hc: 'Prix du kWh HC', gi_entities: 'Autres entités (affichées en touchant la tuile)',
  has_car: 'Voiture électrique', invert_grid: 'Réseau inversé', invert_bat: 'Toutes les batteries inversées'
};
for (let i = 1; i <= 4; i++) LBL['bat' + i] = 'Batterie ' + i;
// exemples affichés sous chaque champ de l'éditeur
const HELP = {
  photos: 'Marque peinte sur les photos, ou « Sans marque » pour écrire la vôtre.',
  pv: 'Ex. : sensor.…_production_solaire · sensor.…_pv_power',
  pv_day: 'Affichée sur la tuile Production solaire. Vide = détection automatique. Ex. : sensor.…_production_today · sensor.…_energie_solaire_jour',
  grid: 'Positif = achat au réseau. Ex. : sensor.…_meter_connection · sensor.…_grid_power',
  home: 'Vide = calculée (solaire + réseau ± batteries).',
  ev: 'Ex. : sensor.…_puissance de la borne de recharge',
  ev_soc: 'Ex. : sensor.…_batterie de la voiture',
  ev_lock: 'Ex. : lock.… · binary_sensor.…_lock',
  house_temp: 'Ex. : sensor.salon_temperature · climate.…',
  weather: 'Ex. : weather.maison',
  today: 'Ex. : sensor.solcast_pv_forecast_previsions_pour_aujourd_hui', tomorrow: 'Ex. : sensor.solcast_pv_forecast_previsions_pour_demain',
  name: 'Texte affiché sur le bloc.',
  level: 'Ex. : sensor.…_pile_average · sensor.…_electric_level',
  power: 'Un seul capteur pour charge et décharge. Ex. : sensor.…_ac_input_and_output',
  temperature: 'Ex. : sensor.…_battery_temperature · sensor.…_hyper_tmp',
  power_in: 'Si deux capteurs séparés. Ex. : sensor.…_output_pack_power',
  power_out: 'Si deux capteurs séparés. Ex. : sensor.…_pack_input_power',
  min: 'Réserve de décharge. Ex. : number.…_soc_security_esp · number.…_min_soc',
  max: 'Maximum de charge, utilisé par le calibrage. Ex. : number.…_charge_soc_max · number.…_soc_set',
  invert: 'À cocher si la charge s\'affiche comme une décharge.',
  brand_logo: 'Ex. : /local/mon-logo.png (fichier dans config/www).',
  wh_name: 'Vide = « Chauffe-eau ».', wh_power: 'Ex. : sensor.…_chauffe_eau_power · sensor.…_cumulus_puissance',
  wh_temp: 'Ex. : sensor.…_ballon_temperature · water_heater.…',
  wh_entities: 'Ex. : petite chauffe, grande chauffe, dernière désinfection… La tuile apparaît dès qu\'une puissance ou une température est choisie.',
  robot_heads: 'Vue robots : à couper si le mouvement des têtes vous gêne.',
  ev_min: 'En dessous, la tuile Voiture affiche le % de batterie au lieu de la puissance. 100 W par défaut.',
  hp_name: 'Vide = « Chauffage ».', hp_entity: 'Plusieurs thermostats = une seule tuile avec un choix de zone dans le panneau. Une entité climate.… permet d\'allumer, éteindre, régler la consigne, le mode et le préréglage depuis la carte. Un switch.… permet seulement allumer / éteindre.',
  hp_power: 'Ex. : sensor.…_pac_puissance · sensor.…_heat_pump_power', hp_temp: 'Vide = température du thermostat.',
  hp_entities: 'Ex. : température extérieure de la PAC, consommation du jour, COP… La tuile apparaît dès qu\'un thermostat, une puissance ou une température est choisi.',
  si_month: 'Ex. : sensor.…_production_mois · sensor.…_energy_this_month', si_year: 'Ex. : sensor.…_production_annee · sensor.…_energy_this_year',
  si_total: 'Ex. : sensor.…_total_energy · sensor.…_production_totale', si_savings: 'Si vous avez déjà un capteur d\'économies. Sinon, indiquez le prix du kWh : la carte estime (production × prix).',
  si_price: 'En €/kWh, ex. 0,2516. Sert à estimer la valeur de la production.', si_entities: 'Ex. : pic de production du jour, onduleur, prévision…',
  gi_day: 'Vide = HP + HC additionnées. Ex. : sensor.…_consommation_jour · sensor.…_energy_import_today',
  gi_hp: 'Ex. : sensor.…_hp_today · sensor.…_heures_pleines_jour (utility_meter avec tarifs)', gi_hc: 'Ex. : sensor.…_hc_today · sensor.…_heures_creuses_jour',
  gi_cost: 'Vide = calculé avec les prix ci-dessous. Ex. : sensor.…_cout_jour · sensor.…_cost',
  gi_export: 'Ex. : sensor.…_injection_jour · sensor.…_energy_export_today',
  gi_period: 'Met en avant la ligne HP ou HC en cours. Ex. : sensor.…_periode_tarifaire · binary_sensor.…_heures_creuses · select.…_tarif',
  gi_price_hp: 'En €/kWh, ex. 0,2700. Sert seulement si vous n\'avez pas de capteur de coût. Un seul prix = tarif base.', gi_price_hc: 'En €/kWh, ex. 0,2068.',
  gi_entities: 'Ex. : couleur Tempo, puissance souscrite, index du compteur…',
  invert_grid: 'Si l\'achat s\'affiche comme une injection.', invert_bat: 'Inverse le sens de toutes les batteries d\'un coup.'
};
const bat = i => ({ type: 'expandable', name: 'bat' + i, title: 'Batterie ' + i, schema: [
  { type: 'grid', name: '', schema: [{ name: 'name', selector: { text: {} } }, { name: 'level', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power', selector: SENSOR }, { name: 'temperature', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power_in', selector: SENSOR }, { name: 'power_out', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'min', selector: { entity: { domain: 'number' } } }, { name: 'max', selector: { entity: { domain: 'number' } } }] },
  { name: 'invert', selector: { boolean: {} } }] });
const SCHEMA = [
  { name: 'photos', selector: { select: { mode: 'dropdown', options: [...Object.keys(PHOTO_SETS).map(k => ({ value: k, label: PHOTO_SETS[k].label })), { value: 'neutre', label: 'Sans marque (photos neutres, texte réglable ci-dessous)' }] } } },
  { type: 'expandable', name: '', flatten: true, title: 'Marque et logos (mode « Sans marque »)', icon: 'mdi:tag-text', schema: [
    { type: 'grid', name: '', schema: [{ name: 'brand', selector: { text: {} } }, { name: 'brand_sub', selector: { text: {} } }] }, { name: 'brand_logo', selector: { text: {} } },
    { type: 'grid', name: '', schema: [{ name: 'brand_color', selector: { color_rgb: {} } }, { name: 'brand_sub_color', selector: { color_rgb: {} } }] }] },
  { type: 'expandable', name: 'entities', title: 'Capteurs (vides = détection automatique)', icon: 'mdi:flash', schema: [
    { type: 'grid', name: '', schema: [{ name: 'pv', selector: SENSOR }, { name: 'pv_day', selector: SENSOR }, { name: 'grid', selector: SENSOR }, { name: 'home', selector: SENSOR }, { name: 'ev', selector: SENSOR },
      { name: 'ev_soc', selector: SENSOR }, { name: 'ev_lock', selector: { entity: { domain: ['lock', 'binary_sensor'] } } }, { name: 'house_temp', selector: { entity: { domain: ['sensor', 'climate'] } } }] }] },
  { name: 'weather', selector: { entity: { domain: 'weather' } } },
  { type: 'expandable', name: 'solcast', title: 'Prévisions Solcast', icon: 'mdi:weather-sunny', schema: [{ type: 'grid', name: '', schema: [{ name: 'today', selector: SENSOR }, { name: 'tomorrow', selector: SENSOR }] }] },
  { type: 'expandable', name: '', flatten: true, title: 'Batteries (4 maximum, vides = détection automatique)', icon: 'mdi:battery-charging', schema: [1, 2, 3, 4].map(bat) },
  { type: 'expandable', name: 'water_heater', title: 'Chauffe-eau (tuile en option)', icon: 'mdi:water-boiler', schema: [
    { type: 'grid', name: '', schema: [{ name: 'wh_name', selector: { text: {} } }, { name: 'wh_power', selector: SENSOR }] },
    { name: 'wh_temp', selector: { entity: { domain: ['sensor', 'water_heater', 'climate'] } } },
    { name: 'wh_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'heating', title: 'Chauffage / pompe à chaleur (tuile en option)', icon: 'mdi:heat-pump', schema: [
    { type: 'grid', name: '', schema: [{ name: 'hp_name', selector: { text: {} } }, { name: 'hp_entity', selector: { entity: { multiple: true, domain: ['climate', 'switch', 'input_boolean'] } } }] },
    { type: 'grid', name: '', schema: [{ name: 'hp_power', selector: SENSOR }, { name: 'hp_temp', selector: { entity: { domain: ['sensor', 'climate'] } } }] },
    { name: 'hp_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'solar_info', title: 'Production solaire : mois, année, économies (option)', icon: 'mdi:solar-power-variant', schema: [
    { type: 'grid', name: '', schema: [{ name: 'si_month', selector: SENSOR }, { name: 'si_year', selector: SENSOR }, { name: 'si_total', selector: SENSOR }, { name: 'si_savings', selector: SENSOR },
      { name: 'si_price', selector: { number: { min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: '€/kWh' } } }] },
    { name: 'si_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'grid_info', title: 'Réseau : consommation du jour, HP / HC, coût (option)', icon: 'mdi:transmission-tower', schema: [
    { type: 'grid', name: '', schema: [{ name: 'gi_day', selector: SENSOR }, { name: 'gi_cost', selector: SENSOR }, { name: 'gi_hp', selector: SENSOR }, { name: 'gi_hc', selector: SENSOR }, { name: 'gi_export', selector: SENSOR },
      { name: 'gi_period', selector: { entity: { domain: ['sensor', 'binary_sensor', 'select', 'input_select', 'input_boolean'] } } }] },
    { type: 'grid', name: '', schema: [{ name: 'gi_price_hp', selector: { number: { min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: '€/kWh' } } }, { name: 'gi_price_hc', selector: { number: { min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: '€/kWh' } } }] },
    { name: 'gi_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: '', flatten: true, title: 'Affichage et options', icon: 'mdi:tune', schema: [
    { type: 'grid', name: '', schema: [{ name: 'has_car', selector: { boolean: {} } }, { name: 'fullscreen_button', selector: { boolean: {} } }, { name: 'robot_heads', selector: { boolean: {} } }] },
    { name: 'ev_min', selector: { number: { min: 0, max: 7400, step: 50, mode: 'box', unit_of_measurement: 'W' } } },
    { type: 'grid', name: '', schema: [ { name: 'invert_grid', selector: { boolean: {} } }, { name: 'invert_bat', selector: { boolean: {} } }] }] }
];
const clean = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) if (o[k] !== '' && o[k] != null && o[k] !== false) r[k] = o[k]; return Object.keys(r).length ? r : null; };
function toForm(c) {
  const d = Object.assign({}, c); d.has_car = c.has_car !== false; d.fullscreen_button = c.fullscreen_button !== false; d.robot_heads = c.robot_heads !== false; d.photos = photoMode(c); d.brand = c.brand || ''; d.brand_sub = c.brand_sub || '';
  (c.batteries || []).slice(0, 4).forEach((b, i) => { d['bat' + (i + 1)] = Object.assign({}, b); }); delete d.batteries;
  const hp = c.heating || {}; d.heating = { hp_name: hp.name || '', hp_entity: (Array.isArray(hp.entity) ? hp.entity : hp.entity ? [hp.entity] : []), hp_power: hp.power || '', hp_temp: hp.temperature || '', hp_entities: (hp.entities || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean) };
  const si = c.solar_info || {}; d.solar_info = { si_month: si.month || '', si_year: si.year || '', si_total: si.total || '', si_savings: si.savings || '', si_price: si.price, si_entities: (si.entities || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean) };
  const gi = c.grid_info || {}; d.grid_info = { gi_day: gi.day || '', gi_hp: gi.hp || '', gi_hc: gi.hc || '', gi_cost: gi.cost || '', gi_export: gi.export || '', gi_period: gi.period || '', gi_price_hp: gi.price_hp, gi_price_hc: gi.price_hc, gi_entities: (gi.entities || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean) };
  const w = c.water_heater || {}; d.water_heater = { wh_name: w.name || '', wh_power: w.power || '', wh_temp: w.temperature || '', wh_entities: (w.entities || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean) };
  return d;
}
function fromForm(d, type, prev) {
  const c = { type }, bats = [];
  Object.keys(d).forEach(k => {
    if (k === 'type') return;
    if (/^bat[1-4]$/.test(k)) { const b = clean(d[k]); if (b) bats[+k.slice(3) - 1] = b; return; }
    if (k === 'has_car' || k === 'fullscreen_button' || k === 'robot_heads') { if (d[k] === false) c[k] = false; return; }
    if (k === 'brand_color' || k === 'brand_sub_color') { if (Array.isArray(d[k]) ? d[k].length === 3 : d[k]) c[k] = d[k]; return; }
    if (k === 'brand' || k === 'brand_sub') { const v = (d[k] || '').trim(); if (v) c[k] = v; return; }
    if (k === 'entities' || k === 'solcast') { const v = clean(d[k]); if (v) c[k] = v; return; }
    if (k === 'heating') {
      const f = d[k] || {}, old = ((prev && prev.heating && prev.heating.entities) || []).filter(e => e && typeof e === 'object');
      const ents = (f.hp_entities || []).filter(Boolean).map(id => old.find(e => e.entity === id) || id);
      const he = (Array.isArray(f.hp_entity) ? f.hp_entity : f.hp_entity ? [f.hp_entity] : []).filter(Boolean);
      const w = clean({ name: (f.hp_name || '').trim(), entity: he.length > 1 ? he : he[0], power: f.hp_power, temperature: f.hp_temp }) || {};
      if (ents.length) w.entities = ents; if (Object.keys(w).length) c.heating = w; return;
    }
    if (k === 'solar_info') {
      const f = d[k] || {}, old = ((prev && prev.solar_info && prev.solar_info.entities) || []).filter(e => e && typeof e === 'object');
      const ents = (f.si_entities || []).filter(Boolean).map(id => old.find(e => e.entity === id) || id);
      const g = clean({ name: prev && prev.solar_info && prev.solar_info.name, month: f.si_month, year: f.si_year, total: f.si_total, savings: f.si_savings, price: f.si_price }) || {};
      if (ents.length) g.entities = ents; if (Object.keys(g).length) c.solar_info = g; return;
    }
    if (k === 'grid_info') {
      const f = d[k] || {}, old = ((prev && prev.grid_info && prev.grid_info.entities) || []).filter(e => e && typeof e === 'object');
      const ents = (f.gi_entities || []).filter(Boolean).map(id => old.find(e => e.entity === id) || id);
      const g = clean({ name: prev && prev.grid_info && prev.grid_info.name, day: f.gi_day, hp: f.gi_hp, hc: f.gi_hc, cost: f.gi_cost, export: f.gi_export, period: f.gi_period, price_hp: f.gi_price_hp, price_hc: f.gi_price_hc }) || {};
      if (ents.length) g.entities = ents; if (Object.keys(g).length) c.grid_info = g; return;
    }
    if (k === 'water_heater') {
      const f = d[k] || {}, old = ((prev && prev.water_heater && prev.water_heater.entities) || []).filter(e => e && typeof e === 'object');
      const ents = (f.wh_entities || []).filter(Boolean).map(id => { const o = old.find(e => e.entity === id); return o || id; });
      const w = clean({ name: (f.wh_name || '').trim(), power: f.wh_power, temperature: f.wh_temp }) || {};
      if (ents.length) w.entities = ents; if (Object.keys(w).length) c.water_heater = w; return;
    }
    if (d[k] !== '' && d[k] != null && d[k] !== false) c[k] = d[k];
  });
  if (bats.some(Boolean)) c.batteries = bats.filter(Boolean);
  return c;
}
class TazzdelOutdoorCardEditor extends HTMLElement {
  setConfig(c) { this._cfg = c; this._render(); }
  set hass(h) { this._h = h; if (this._f) this._f.hass = h; else this._render(); }
  _render() {
    if (!this._h || !this._cfg) return;
    if (!this._f) {
      this._f = document.createElement('ha-form'); this._f.computeLabel = s => LBL[s.name] || s.title || s.name; this._f.computeHelper = s => HELP[s.name] || '';
      this._f.addEventListener('value-changed', e => { e.stopPropagation(); this._cfg = fromForm(e.detail.value, this._cfg.type, this._cfg); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._cfg }, bubbles: true, composed: true })); });
      const n = document.createElement('div'); n.style.cssText = 'padding:4px 0 12px;font-size:13px;color:var(--secondary-text-color)';
      n.textContent = 'Tout est détecté automatiquement (solaire, réseau, batteries Zendure ou Izypower, météo, Solcast). « Photos » : ZENDURE, IZYPOWER ou ISYPOWER, ou « Sans marque » pour une photo neutre où vous écrivez la marque de votre choix (ou rien).';
      this.append(n, this._f);
    }
    this._f.hass = this._h; this._f.schema = SCHEMA; this._f.data = toForm(this._cfg);
  }
}
customElements.define('tazzdel-outdoor-card-editor', TazzdelOutdoorCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'tazzdel-outdoor-card', name: 'Installation solaire extérieure (tazzdel)', description: 'La vue extérieure animée de tazzdel : panneaux, batteries (marque réglable), voiture, météo, prévisions.', preview: false });
console.info('%c TAZZDEL-OUTDOOR-CARD %c ' + VERSION + ' ', 'background:#ff9a3d;color:#000;font-weight:700', 'background:#1a2436;color:#fff');
