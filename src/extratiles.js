/* ===== tuiles en option à droite des tuiles du haut =====
   « Chauffe-eau » (config water_heater) et « Chauffage / pompe à chaleur » (config heating).
   Les tuiles existantes se resserrent pour laisser la place (7 ou 8 tuiles sur la ligne).
   Un appui ouvre un panneau ; pour le chauffage on peut allumer, éteindre, régler la consigne, le mode et le préréglage. */
(function () {
  var get = function (k) { return function () { try { return (BRAND && BRAND[k] && BRAND[k]()) || null; } catch (e) { return null; } }; };
  var L0 = 18, L1 = 1562;
  var WS7 = [290, 210, 178, 172, 212, 210], WX7 = 214;          // 6 tuiles + 1 en option
  var WS8 = [250, 182, 164, 150, 186, 178], WX8 = 196;          // 6 tuiles + 2 en option
  var HUD = null, POP = null, BASE = null, sig = '', PEND = {};
  var IC_WH = '<svg viewBox="0 0 64 64"><rect x="16" y="6" width="32" height="50" rx="12" fill="#13305e" stroke="#7fc4ff" stroke-width="2.5"/>'
    + '<path d="M22 20h20" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="28" r="3" fill="#7fc4ff"/>'
    + '<path class="fl" d="M32 50c-6 0-8-5-6-9 1 3 3 3 3 3-1-4 2-8 4-10 0 3 2 5 4 7 2 3 1 9-5 9z" fill="#ff9a3d"/>'
    + '<path d="M24 56v4M40 56v4" stroke="#7fc4ff" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var IC_HP = '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="36" rx="6" fill="#13305e" stroke="#7fc4ff" stroke-width="2.5"/>'
    + '<circle cx="24" cy="32" r="11" fill="none" stroke="#7fc4ff" stroke-width="2.2"/><g class="fan"><path d="M24 32l0-9M24 32l8 5M24 32l-8 5" stroke="#9fd8ff" stroke-width="3" stroke-linecap="round"/></g>'
    + '<path class="fl" d="M46 42c-4 0-6-3-4-7 1 2 2 2 2 2-1-3 1-6 3-7 0 2 1 4 3 5 1 2 1 7-4 7z" fill="#ff9a3d"/>'
    + '<path d="M40 22h12" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/><path d="M14 50v6M50 50v6" stroke="#7fc4ff" stroke-width="2.5" stroke-linecap="round"/></svg>';
  // vue robots : boutons inutiles dans la carte (changer de carte, essais glace / phares / couleurs)
  var CSS = '.zenon #solFlowB,#zenCr{display:none!important}'
    + '#solMenuP .mi.pgh{display:none!important}#solMenuP{overflow:hidden!important;max-height:none!important}'
    + '#mnNav{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;padding-top:6px;border-top:1px solid rgba(120,220,255,.3)}'
    + '#mnNav span.a{font:800 26px/1 Inter,system-ui,sans-serif;color:#fff;background:#173a6b;border:1.5px solid rgba(127,227,255,.75);border-radius:12px;width:64px;height:42px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;user-select:none}'
    + '#mnNav span.a:active{filter:brightness(1.3)}#mnNav span.a.dis{opacity:.25;pointer-events:none}#mnNav .p{display:flex;gap:7px;align-items:center;color:#9fd4ff;font:700 14px Inter,system-ui,sans-serif}#mnNav .p i{width:9px;height:9px;border-radius:50%;background:rgba(127,227,255,.3)}#mnNav .p i.on{background:#7fe3ff;box-shadow:0 0 6px #7fe3ff}'
    + '#xqB,.zcm[title^="Essai du refroidissement"],.zcm[title^="Essai appel de phares"],.zcm[title^="Essai couleur des logos"]{display:none!important}'
    + '#solHud.x7 .sT{gap:8px;padding:0 10px}#solHud.x7 .sT>svg:first-child{width:44px;height:44px}'
    + '#solHud.x7 .sT .nm{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#solHud.x7 .sT .vv{font-size:30px!important;white-space:nowrap}#solHud.x7 .sT .tx>b[id],#solHud.x7 .sT b[id]{font-size:29px!important}#solHud.x7 .sT .sb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#solHud.x7 #solPig{transform:scale(.85);transform-origin:right top}#solHud.x7 .sT .sb{font-size:14px}#solHud.x7 .sT .tx{overflow:hidden}'
    + '#solHud.x8 .sT{gap:6px;padding:0 8px}#solHud.x8 .sT>svg:first-child{width:38px;height:38px}'
    + '#solHud.x8 .sT .nm{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#solHud.x8 .sT .vv{font-size:25px!important;white-space:nowrap}#solHud.x8 .sT b[id]{font-size:25px!important}#solHud.x8 .sT .sb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#solHud.x8 #solPig{transform:scale(.66);transform-origin:right top;right:2px}#solHud.x8 .sT .sb{font-size:13px}#solHud.x8 .sT .tx{overflow:hidden}'
    + '.sT.xt,.sT.xg{cursor:pointer;pointer-events:auto}.sT.xt:active,.sT.xg:active{filter:brightness(1.25)}.sT.xt .more,.sT.xg .more{position:absolute;right:9px;bottom:7px;font-size:15px;color:#7fc4ff;opacity:.8}'
    + '.sT.xt.off .fl{opacity:.2}.sT.xt.cool .fl{fill:#6fc8ff}.sT.xt.run .fan{transform-origin:24px 32px;animation:xtSpin 1.2s linear infinite}@keyframes xtSpin{to{transform:rotate(360deg)}}'
    + '#xtPop{position:absolute;top:148px;width:540px;box-sizing:border-box;padding:12px 16px 10px;z-index:40;pointer-events:auto;color:#e8f4ff;'
    + 'background:linear-gradient(165deg,rgba(14,36,76,.96),rgba(6,16,36,.97));border:1.5px solid rgba(110,215,255,.8);border-radius:16px;box-shadow:0 0 18px rgba(50,170,255,.5);font-family:inherit}'
    + '#xtPop .hd{display:flex;align-items:center;gap:10px;font-size:21px;font-weight:800;margin-bottom:6px}#xtPop .hd svg{width:34px;height:34px}#xtPop .hd small{font-size:14px;font-weight:600;color:#9fd4ff}'
    + '#xtPop .x{margin-left:auto;font-size:26px;line-height:1;cursor:pointer;padding:2px 8px;color:#9fd4ff}'
    + '#xtPop .sum{display:flex;gap:10px;margin:4px 0 8px}#xtPop .sum div{flex:1;background:rgba(40,110,190,.18);border-radius:10px;padding:6px 10px;font-size:14px;color:#a9cdee}#xtPop .sum b{display:block;font-size:24px;color:#fff}'
    + '#xtPop .set{display:flex;align-items:center;justify-content:center;gap:18px;margin:6px 0 10px}#xtPop .set b{font-size:40px;min-width:150px;text-align:center}#xtPop .set small{display:block;font-size:13px;color:#9fd4ff;font-weight:600}'
    + '#xtPop .bt{font:800 18px Inter,system-ui,sans-serif;color:#fff;background:#173a6b;border:1.5px solid rgba(127,227,255,.7);border-radius:12px;padding:8px 14px;cursor:pointer;user-select:none}'
    + '#xtPop .bt.big{font-size:32px;width:62px;height:56px;padding:0;display:inline-flex;align-items:center;justify-content:center;line-height:1}#xtPop .bt.on{background:#e0761a;border-color:#ffc27a}#xtPop .bt.on.cool{background:#1f78c8;border-color:#9fd8ff}#xtPop .bt.on.offm{background:#5a6472;border-color:#c5ced8}'
    + '#xtPop .bt:active{filter:brightness(1.3)}#xtPop .bt.dim{opacity:.55}#xtPop .row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}#xtPop .lab{font-size:13px;color:#9fd4ff;margin:2px 0 4px;font-weight:700}'
    + '#xtPop .r{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:9px 4px;border-top:1px solid rgba(110,215,255,.18);cursor:pointer;font-size:17px}'
    + '#xtPop .r:active{background:rgba(110,215,255,.12)}#xtPop .r span{color:#cfe6ff}#xtPop .r b{color:#fff;text-align:right;white-space:nowrap}'
    + '#xtPop .r.cur{background:rgba(110,215,255,.1);border-radius:8px}#xtPop .r i{font-style:normal;font-size:12px;font-weight:800;color:#0b1d3a;background:#7fe3ff;border-radius:6px;padding:1px 6px;margin-left:8px}#xtPop .r em{font-style:normal;color:#9fd4ff;font-weight:600;margin-left:10px}'
    + '#xtPop .no{font-size:14px;color:#9fc0de;padding:8px 4px;border-top:1px solid rgba(110,215,255,.18)}';
  var MODES = { off: 'Arrêt', heat: 'Chauffage', cool: 'Clim', heat_cool: 'Auto ±', auto: 'Auto', dry: 'Déshum.', fan_only: 'Ventilation' };
  var PRESETS = { none: 'Aucun', eco: 'Éco', comfort: 'Confort', away: 'Absent', boost: 'Boost', sleep: 'Nuit', home: 'Maison', activity: 'Activité', 'frost_protection': 'Hors-gel' };
  var ACTIONS = { heating: 'chauffe', cooling: 'refroidit', idle: 'en attente', off: 'éteint', drying: 'déshumidifie', fan: 'ventile', preheating: 'préchauffe', defrosting: 'dégivre' };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function hs() { var h = getHass(); return h && h.states ? h.states : {}; }
  function st(id) { return id ? hs()[id] : null; }
  function num(s) { if (!s) return null; var v = parseFloat(s.state); return isNaN(v) ? null : v; }
  function watts(id) { var s = st(id), v = num(s); if (v == null) return null; return /^kw$/i.test((s.attributes || {}).unit_of_measurement || '') ? v * 1000 : v; }
  function temp(id) {
    var s = st(id); if (!s) return null;
    if (/^(water_heater|climate)\./.test(id)) { var t = (s.attributes || {}).current_temperature; return t == null || isNaN(+t) ? null : +t; }
    return num(s);
  }
  function fW(w) { w = Math.round(w); return Math.abs(w) >= 1000 ? (Math.round(w / 100) / 10).toString().replace('.', ',') + ' kW' : w + ' W'; }
  function fT(t, d) { var k = d == null ? 10 : Math.pow(10, d); return (Math.round(t * k) / k).toString().replace('.', ',') + ' °C'; }
  function ago(ms) { var m = Math.round(ms / 60000); if (m < 60) return 'il y a ' + Math.max(1, m) + ' min'; var h = Math.round(m / 60); if (h < 48) return 'il y a ' + h + ' h'; return 'il y a ' + Math.round(h / 24) + ' j'; }
  function fmt(id) {
    var s = st(id); if (!s) return 'introuvable';
    if (s.state === 'unavailable') return 'indisponible'; if (s.state === 'unknown') return 'inconnu';
    var a = s.attributes || {}, dc = a.device_class;
    if (dc === 'timestamp' || /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s.state)) {
      var d = new Date(s.state); if (!isNaN(d)) return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + ago(Date.now() - d);
    }
    var h = getHass(); try { if (h && h.formatEntityState) return h.formatEntityState(s); } catch (e) { }
    if (s.state === 'on') return 'activé'; if (s.state === 'off') return 'désactivé';
    return s.state + (a.unit_of_measurement ? ' ' + a.unit_of_measurement : '');
  }
  function list(c) { return (c.entities || []).map(function (e) { return typeof e === 'string' ? { entity: e } : e; }).filter(function (e) { return e && e.entity; }); }
  function label(e) { var s = st(e.entity); return e.name || (s && (s.attributes || {}).friendly_name) || e.entity; }
  function moreInfo(id, el) { try { el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); } catch (e) { } }
  function zones(c) { var e = c && c.entity; return (Array.isArray(e) ? e : e ? [e] : []).filter(Boolean); }
  var ZSEL = 0;
  function zone(c) { var Z = zones(c); if (ZSEL >= Z.length) ZSEL = 0; return Z[ZSEL] || null; }
  function zname(id) { var s = st(id); return (s && (s.attributes || {}).friendly_name) || id; }
  function call(dom, svc, data) { var h = getHass(); try { if (h && h.callService) return h.callService(dom, svc, data); } catch (e) { } }

  /* ---------- énergie / coût (tuile Réseau) ---------- */
  function kwh(id) { var s = st(id), v = num(s); if (v == null) return null; var u = ((s.attributes || {}).unit_of_measurement || '').toLowerCase(); return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; }
  function sp(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function fK(v) { if (v == null) return '—'; var a = Math.abs(v) >= 100 ? sp(String(Math.round(v))) : (Math.round(v * 10) / 10).toFixed(1).replace('.', ','); return a + ' kWh'; }
  function fE(v) { if (v == null) return '—'; var p = v.toFixed(2).split('.'); return sp(p[0]) + ',' + p[1] + ' €'; }
  function pr(v) { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(v) ? null : v; }
  function period(c) {   // 'hc', 'hp' ou null
    var s = st(c.period); if (!s) return null; var v = String(s.state).toLowerCase();
    if (/creuse|^hc|off.?peak|low|nuit/.test(v)) return 'hc'; if (/pleine|^hp|peak|high|jour/.test(v)) return 'hp';
    if (/heures?_?creuses?|hc/.test(c.period)) return v === 'on' ? 'hc' : v === 'off' ? 'hp' : null;
    if (/heures?_?pleines?|hp/.test(c.period)) return v === 'on' ? 'hp' : v === 'off' ? 'hc' : null;
    return null;
  }
  var GR = { k: 'gr', cfg: get('giGet'), icon: '', def: 'Réseau', el: null,
    pop: function (c) {
      var hp = kwh(c.hp), hc = kwh(c.hc), day = c.day ? kwh(c.day) : (hp != null || hc != null ? (hp || 0) + (hc || 0) : null);
      var php = pr(c.price_hp), phc = pr(c.price_hc), ehp = hp != null && php != null ? hp * php : null, ehc = hc != null && phc != null ? hc * phc : null;
      var cost = c.cost ? num(st(c.cost)) : (ehp != null || ehc != null ? (ehp || 0) + (ehc || 0) : (day != null && php != null && !c.hp && !c.hc ? day * php : null));
      var ex = c.export ? kwh(c.export) : null, per = period(c), h = '';
      var v = document.getElementById('sGr'), vs = document.getElementById('sGrS');
      h += '<div class="sum"><div' + (c.day ? ' data-id="' + esc(c.day) + '"' : '') + '>Conso. du jour<b>' + fK(day) + '</b></div>';
      if (cost != null || c.cost) h += '<div' + (c.cost ? ' data-id="' + esc(c.cost) + '"' : '') + '>Coût du jour<b>' + fE(cost) + '</b></div>';
      if (c.export) h += '<div data-id="' + esc(c.export) + '">Injecté<b>' + fK(ex) + '</b></div>';
      h += '</div>';
      if (v) h += '<div class="r"' + (c.grid ? ' data-id="' + esc(c.grid) + '"' : '') + '><span>En ce moment</span><b>' + esc(v.textContent) + (vs && vs.textContent ? '<em>' + esc(vs.textContent) + '</em>' : '') + '</b></div>';
      if (c.hp) h += '<div class="r' + (per === 'hp' ? ' cur' : '') + '" data-id="' + esc(c.hp) + '"><span>Heures pleines' + (per === 'hp' ? '<i>EN COURS</i>' : '') + '</span><b>' + fK(hp) + (ehp != null ? '<em>' + fE(ehp) + '</em>' : '') + '</b></div>';
      if (c.hc) h += '<div class="r' + (per === 'hc' ? ' cur' : '') + '" data-id="' + esc(c.hc) + '"><span>Heures creuses' + (per === 'hc' ? '<i>EN COURS</i>' : '') + '</span><b>' + fK(hc) + (ehc != null ? '<em>' + fE(ehc) + '</em>' : '') + '</b></div>';
      if (c.period && !(per && c.hp && c.hc)) h += '<div class="r" data-id="' + esc(c.period) + '"><span>Période en cours</span><b>' + esc(per === 'hc' ? 'Heures creuses' : per === 'hp' ? 'Heures pleines' : fmt(c.period)) + '</b></div>';
      if (!c.day && !c.hp && !c.hc && !c.cost) h += '<div class="no">Choisissez la consommation du jour (ou HP / HC), le coût et le prix du kWh dans l\'éditeur : section « Réseau : consommation du jour ».</div>';
      return h;
    }, hint: 'Réseau → Autres entités : couleur Tempo, puissance souscrite, index du compteur…' };

  /* ---------- production solaire : jour, mois, année, économies (tuile Production solaire) ---------- */
  var SV = { k: 'sv', cfg: get('siGet'), icon: '', def: 'Production solaire', el: null,
    pop: function (c) {
      var day = c.pv_day ? kwh(c.pv_day) : null, mo = c.month ? kwh(c.month) : null, yr = c.year ? kwh(c.year) : null, tot = c.total ? kwh(c.total) : null;
      var ex = c.export ? kwh(c.export) : null, pz = pr(c.price), sav = c.savings ? num(st(c.savings)) : null, h = '', bx = 0;
      var v = document.getElementById('sPv');
      h += '<div class="sum">';
      if (c.pv_day) { h += '<div data-id="' + esc(c.pv_day) + '">Aujourd\'hui<b>' + fK(day) + '</b></div>'; bx++; }
      if (c.year) { h += '<div data-id="' + esc(c.year) + '">Cette année<b>' + fK(yr) + '</b></div>'; bx++; }
      else if (c.month) { h += '<div data-id="' + esc(c.month) + '">Ce mois<b>' + fK(mo) + '</b></div>'; bx++; }
      if (c.savings) { h += '<div data-id="' + esc(c.savings) + '">Économies<b>' + fE(sav) + '</b></div>'; bx++; }
      else if (pz != null && (yr != null || day != null)) { h += '<div>Économies ' + (yr != null ? 'année' : 'du jour') + '<b>' + fE((yr != null ? yr : day) * pz) + '</b></div>'; bx++; }
      h += '</div>'; if (!bx) h = '';
      if (v) h += '<div class="r"' + (c.pv ? ' data-id="' + esc(c.pv) + '"' : '') + '><span>En ce moment</span><b>' + esc(v.textContent) + '</b></div>';
      if (c.pv_day) h += '<div class="r" data-id="' + esc(c.pv_day) + '"><span>Aujourd\'hui</span><b>' + fK(day) + (pz != null && day != null ? '<em>' + fE(day * pz) + '</em>' : '') + '</b></div>';
      if (c.pv_day && c.export && day != null && ex != null && day > 0) { var au = Math.max(0, day - ex); h += '<div class="r" data-id="' + esc(c.export) + '"><span>Autoconsommé · injecté</span><b>' + Math.round(au / day * 100) + ' %<em>' + fK(ex) + ' injectés</em></b></div>'; }
      if (c.month) h += '<div class="r" data-id="' + esc(c.month) + '"><span>Ce mois</span><b>' + fK(mo) + (pz != null && mo != null ? '<em>' + fE(mo * pz) + '</em>' : '') + '</b></div>';
      if (c.year) h += '<div class="r" data-id="' + esc(c.year) + '"><span>Cette année</span><b>' + fK(yr) + (pz != null && yr != null ? '<em>' + fE(yr * pz) + '</em>' : '') + '</b></div>';
      if (c.total) h += '<div class="r" data-id="' + esc(c.total) + '"><span>Depuis l\'installation</span><b>' + (tot != null && tot >= 10000 ? (Math.round(tot / 100) / 10).toFixed(1).replace('.', ',') + ' MWh' : fK(tot)) + (pz != null && tot != null ? '<em>' + fE(tot * pz) + '</em>' : '') + '</b></div>';
      if (!c.month && !c.year && !c.total && !c.savings) h += '<div class="no">Choisissez la production du mois, de l\'année, le total et les économies dans l\'éditeur : section « Production solaire : mois, année, économies ».</div>';
      else if (pz != null && !c.savings) h += '<div class="no">€ = production × ' + String(pz).replace('.', ',') + ' €/kWh (estimation).</div>';
      return h;
    }, hint: 'Production solaire → Autres entités : pic du jour, prévision, onduleur…' };

  function attach(K, id) {
    var vv = document.getElementById(id), T = vv && vv.closest ? vv.closest('.sT') : null;
    if (!T || K.el === T) return;
    K.el = T; T.classList.add('xg'); var sv = T.querySelector('svg'); K.icon = sv ? sv.outerHTML : '';
    if (!T.querySelector('.more')) { var mo = document.createElement('span'); mo.className = 'more'; mo.textContent = '▾'; T.appendChild(mo); }
    T.addEventListener('click', function (e) { e.stopPropagation(); setOpen(POP.__k === K && POP.style.display !== 'none' ? null : K); });
  }

  /* ---------- définitions des deux tuiles ---------- */
  var KINDS = [
    { k: 'wh', cfg: get('whGet'), icon: IC_WH, def: 'Chauffe-eau', on: function (c) { return !!(c && (c.power || c.temperature)); },
      show: function (c) {
        var p = watts(c.power), t = temp(c.temperature), heat = p != null && p > 20, r = { cls: '' };
        if (c.power) { r.vv = p == null ? '—' : fW(p); r.col = heat ? '#ff9a3d' : '#fff'; r.sb = (t != null ? fT(t) : '') + (heat ? (t != null ? ' · ' : '') + 'chauffe' : ''); r.cls = heat ? '' : 'off'; }
        else { r.vv = t == null ? '—' : fT(t); r.col = '#ff9a3d'; r.sb = st(c.temperature) && /^water_heater\./.test(c.temperature) ? fmt(c.temperature) : ''; }
        return r;
      },
      pop: function (c) {
        var p = watts(c.power), t = temp(c.temperature), h = '<div class="sum">';
        if (c.power) h += '<div data-id="' + esc(c.power) + '">Puissance<b>' + (p == null ? '—' : fW(p)) + '</b></div>';
        if (c.temperature) h += '<div data-id="' + esc(c.temperature) + '">Température<b>' + (t == null ? '—' : fT(t)) + '</b></div>';
        return h + '</div>';
      }, hint: 'Chauffe-eau → Autres entités : petite chauffe, grande chauffe, dernière désinfection…' },
    { k: 'hp', cfg: get('hpGet'), icon: IC_HP, def: 'Chauffage', on: function (c) { return !!(c && (c.entity || c.power || c.temperature)); },
      show: function (c) {
        var Z = zones(c);
        if (Z.length > 1) {
          var ts = [], heat = 0, cool = 0, on = 0;
          Z.forEach(function (id) { var e = st(id), a = (e && e.attributes) || {}; if (!e) return; var t = /^climate\./.test(id) ? temp(id) : null; if (t != null) ts.push(t); if (e.state !== 'off') on++; if (a.hvac_action === 'heating' || a.hvac_action === 'preheating' || (!/^climate\./.test(id) && e.state === 'on')) heat++; if (a.hvac_action === 'cooling') cool++; });
          var tt = c.temperature ? temp(c.temperature) : ts.length ? ts.reduce(function (x, y) { return x + y; }, 0) / ts.length : null, pw = watts(c.power);
          return { vv: tt != null ? fT(tt) : pw != null ? fW(pw) : Z.length + ' zones', col: !on ? '#9aa8b6' : cool ? '#6fc8ff' : heat ? '#ff9a3d' : '#fff',
            sb: !on ? 'Tout éteint' : Z.length + ' zones' + (heat ? ' · ' + heat + ' chauffe' + (heat > 1 ? 'nt' : '') : cool ? ' · ' + cool + ' refroidi' + (cool > 1 ? 'ssent' : 't') : ' · en attente') + (pw != null && tt != null ? ' · ' + fW(pw) : ''),
            cls: !on ? 'off' : cool ? 'cool run' : heat ? 'run' : '' };
        }
        c = Object.assign({}, c, { entity: Z[0] || null }); var e = st(c.entity), a = (e && e.attributes) || {}, clim = /^climate\./.test(c.entity || ''), r = { cls: '' };
        var t = c.temperature ? temp(c.temperature) : clim ? temp(c.entity) : null, p = watts(c.power);
        var off = e ? (clim ? e.state === 'off' : e.state === 'off') : (p != null && p < 20);
        var act = a.hvac_action || (e && !clim && e.state === 'on' ? 'heating' : ''), tg = PEND[c.entity] != null ? PEND[c.entity] : a.temperature;
        r.vv = t != null ? fT(t) : p != null ? fW(p) : (e ? fmt(c.entity) : '—');
        r.col = off ? '#9aa8b6' : act === 'cooling' ? '#6fc8ff' : act === 'heating' || act === 'preheating' ? '#ff9a3d' : '#fff';
        var bits = [];
        if (off) bits.push('Éteint'); else { if (tg != null) bits.push('→ ' + fT(+tg)); if (act && ACTIONS[act]) bits.push(ACTIONS[act]); }
        if (p != null && t != null && !off) bits.push(fW(p));
        r.sb = bits.join(' · ');
        r.cls = off ? 'off' : (act === 'cooling' ? 'cool run' : act === 'heating' || act === 'preheating' ? 'run' : act === 'fan' ? 'run' : '');
        return r;
      },
      pop: function (c) {
        var Z = zones(c), multi = Z.length > 1, h = '';
        if (multi) {
          h += '<div class="lab">Zones</div><div class="row">';
          Z.forEach(function (id, i) { var e = st(id), a = (e && e.attributes) || {}, t = /^climate\./.test(id) ? temp(id) : null, ht = a.hvac_action === 'heating' || a.hvac_action === 'preheating';
            h += '<span class="bt' + (i === ZSEL ? ' on' : '') + (e && e.state === 'off' && i !== ZSEL ? ' dim' : '') + '" data-act="zone:' + i + '">' + esc(zname(id)) + (t != null ? ' · ' + fT(t) : '') + (ht ? ' 🔥' : a.hvac_action === 'cooling' ? ' ❄' : '') + '</span>'; });
          h += '</div>';
          c = Object.assign({}, c, { entity: zone(c), temperature: null });
        } else c = Object.assign({}, c, { entity: Z[0] || null });
        var e = st(c.entity), a = (e && e.attributes) || {}, clim = /^climate\./.test(c.entity || '');
        var t = c.temperature ? temp(c.temperature) : clim ? temp(c.entity) : null, p = multi ? null : watts(c.power);
        if (t != null || p != null) {
          h += '<div class="sum">';
          if (t != null) h += '<div data-id="' + esc(c.temperature || c.entity) + '">Température<b>' + fT(t) + '</b></div>';
          if (p != null) h += '<div data-id="' + esc(c.power) + '">Puissance<b>' + fW(p) + '</b></div>';
          h += '</div>';
        }
        if (e && clim) {
          var tg = PEND[c.entity] != null ? PEND[c.entity] : a.temperature;
          if (tg != null) h += '<div class="set"><span class="bt big" data-act="dn">−</span><b><small>Consigne</small>' + fT(+tg) + '</b><span class="bt big" data-act="up">+</span></div>';
          var md = a.hvac_modes || [];
          if (md.length) { h += '<div class="lab">Mode</div><div class="row">'; md.forEach(function (m) { h += '<span class="bt' + (e.state === m ? ' on' + (m === 'cool' ? ' cool' : m === 'off' ? ' offm' : '') : '') + '" data-act="mode:' + esc(m) + '">' + esc(MODES[m] || m) + '</span>'; }); h += '</div>'; }
          var pr = a.preset_modes || [];
          if (pr.length) { h += '<div class="lab">Préréglage</div><div class="row">'; pr.forEach(function (m) { h += '<span class="bt' + (a.preset_mode === m ? ' on' : '') + '" data-act="preset:' + esc(m) + '">' + esc(PRESETS[m] || m) + '</span>'; }); h += '</div>'; }
          var fm = a.fan_modes || [];
          if (fm.length) { h += '<div class="lab">Ventilation</div><div class="row">'; fm.forEach(function (m) { h += '<span class="bt' + (a.fan_mode === m ? ' on' : '') + '" data-act="fan:' + esc(m) + '">' + esc(m) + '</span>'; }); h += '</div>'; }
        } else if (e) {
          h += '<div class="row"><span class="bt' + (e.state === 'on' ? ' on' : '') + '" data-act="sw:on">Allumer</span><span class="bt' + (e.state === 'off' ? ' on offm' : '') + '" data-act="sw:off">Éteindre</span></div>';
        } else if (c.entity) h += '<div class="no">Entité introuvable : ' + esc(c.entity) + '</div>';
        return h;
      }, hint: 'Chauffage → Autres entités : température extérieure de la PAC, consommation du jour, COP…' }
  ];

  function act(K, c, a, el) {
    if (a.indexOf('zone:') === 0) { ZSEL = +a.slice(5) || 0; POP.__h = ''; drawPop(); return; }
    var id = K.k === 'hp' ? zone(c) : c.entity; if (!id) return;
    if (a === 'up' || a === 'dn') {
      var s = st(id), at = (s && s.attributes) || {}, step = +at.target_temp_step || (at.target_temp_step === undefined ? .5 : 1);
      var cur = PEND[id] != null ? PEND[id] : +at.temperature; if (!isFinite(cur)) return;
      var v = Math.round((cur + (a === 'up' ? step : -step)) * 10) / 10;
      if (at.min_temp != null) v = Math.max(+at.min_temp, v); if (at.max_temp != null) v = Math.min(+at.max_temp, v);
      PEND[id] = v; clearTimeout(PEND['_' + id]);
      PEND['_' + id] = setTimeout(function () { call('climate', 'set_temperature', { entity_id: id, temperature: v }); setTimeout(function () { delete PEND[id]; }, 4000); }, 700);
    } else if (a.indexOf('mode:') === 0) call('climate', 'set_hvac_mode', { entity_id: id, hvac_mode: a.slice(5) });
    else if (a.indexOf('preset:') === 0) call('climate', 'set_preset_mode', { entity_id: id, preset_mode: a.slice(7) });
    else if (a.indexOf('fan:') === 0) call('climate', 'set_fan_mode', { entity_id: id, fan_mode: a.slice(4) });
    else if (a === 'sw:on' || a === 'sw:off') call('homeassistant', a === 'sw:on' ? 'turn_on' : 'turn_off', { entity_id: id });
    POP.__h = ''; drawPop();
  }

  function base() { return Array.prototype.filter.call(HUD.querySelectorAll('.sT'), function (t) { return !t.classList.contains('xt'); }); }
  function layout(shownK) {
    var T = base(); if (!BASE) BASE = T.map(function (t) { return [t.style.left, t.style.width]; });
    var n = shownK.length; HUD.classList.toggle('x7', n === 1); HUD.classList.toggle('x8', n >= 2);
    KINDS.forEach(function (K) { if (K.el) K.el.style.display = shownK.indexOf(K) > -1 ? '' : 'none'; });
    var fb = document.getElementById('solFlowB'); if (fb) { if (fb.__l == null) fb.__l = fb.style.left; fb.style.left = n ? '1588px' : fb.__l; }
    if (!n) { T.forEach(function (t, i) { if (BASE[i]) { t.style.left = BASE[i][0]; t.style.width = BASE[i][1]; } }); setOpen(null); return; }
    var ws = (n === 1 ? WS7 : WS8).slice(0, T.length), wx = n === 1 ? WX7 : WX8, all = T.concat(shownK.map(function (K) { return K.el; })), W = ws.concat(shownK.map(function () { return wx; }));
    var sum = W.reduce(function (a, b) { return a + b; }, 0), g = (L1 - L0 - sum) / (W.length - 1), x = L0;
    all.forEach(function (t, i) { t.style.left = x + 'px'; t.style.width = W[i] + 'px'; x += W[i] + g; });
  }
  function setOpen(K) { if (!POP) return; POP.__k = K; POP.style.display = K ? '' : 'none'; if (HUD) HUD.style.zIndex = K ? '64' : ''; POP.__h = ''; if (K) drawPop(); }
  function drawPop() {
    var K = POP && POP.__k; if (!K || POP.style.display === 'none') return; var c = K.cfg(); if (!c) { setOpen(null); return; }
    var zid = K.k === 'hp' ? zone(c) : K.k === 'gr' || K.k === 'sv' ? null : c.entity, L = list(c), e = zid && st(zid), sub = e && /^climate\./.test(zid) && e.attributes.hvac_action ? ' <small>' + esc(ACTIONS[e.attributes.hvac_action] || e.attributes.hvac_action) + '</small>' : '';
    var h = '<div class="hd">' + K.icon + esc(c.name || K.def) + (K.k === 'hp' && zones(c).length > 1 ? ' <small>· ' + esc(zname(zid)) + '</small>' : '') + sub + '<span class="x" data-x="1">×</span></div>' + K.pop(c);
    if (L.length) L.forEach(function (x) { h += '<div class="r" data-id="' + esc(x.entity) + '"><span>' + esc(label(x)) + '</span><b>' + esc(fmt(x.entity)) + '</b></div>'; });
    else if (!(K.k === 'gr' && !c.day && !c.hp && !c.hc && !c.cost) && !(K.k === 'sv' && !c.month && !c.year && !c.total && !c.savings)) h += '<div class="no">Ajoutez d\'autres entités dans l\'éditeur (' + K.hint + ')</div>';
    if (POP.__h !== h) { POP.innerHTML = h; POP.__h = h; }
    var tl = parseFloat(K.el.style.left) || 0, tw = parseFloat(K.el.style.width) || 200;
    POP.style.left = Math.max(10, Math.min(1672 - 550, tl + tw - 540)) + 'px';
  }
  function tick() {
    var hud = document.getElementById('solHud'); if (!hud) return;
    if (hud !== HUD || !POP || !POP.parentNode) {
      HUD = hud; BASE = null; sig = '';
      if (!document.getElementById('xtCss')) { var sc = document.createElement('style'); sc.id = 'xtCss'; sc.textContent = CSS; HUD.appendChild(sc); }
      KINDS.forEach(function (K) {
        var el = document.createElement('div'); el.className = 'sT xt'; el.id = K.k + 'Tile'; el.style.display = 'none';
        el.innerHTML = K.icon + '<div class="tx"><div class="nm"></div><div class="vv"></div><div class="sb"></div></div><span class="more">▾</span>';
        HUD.appendChild(el); K.el = el;
        el.addEventListener('click', function (e) { e.stopPropagation(); setOpen(POP.__k === K && POP.style.display !== 'none' ? null : K); });
      });
      POP = document.createElement('div'); POP.id = 'xtPop'; POP.style.display = 'none'; HUD.appendChild(POP);
      POP.addEventListener('click', function (e) {
        e.stopPropagation(); var el = e.target, K = POP.__k, c = K && K.cfg();
        while (el && el !== POP) {
          if (el.getAttribute) {
            if (el.getAttribute('data-x')) { setOpen(null); return; }
            if (el.getAttribute('data-act') && c) { act(K, c, el.getAttribute('data-act'), el); return; }
            if (el.getAttribute('data-id')) { moreInfo(el.getAttribute('data-id'), el); return; }
          }
          el = el.parentNode;
        }
      });
    }
    attach(GR, 'sGr'); attach(SV, 'sPv');
    try { var zb = document.querySelector('.tzbody'); if (zb && zb.classList.contains('zenon') && POP && POP.__k) setOpen(null); } catch (e) { }
    var shownK = KINDS.filter(function (K) { return K.on(K.cfg()); }), s = shownK.map(function (K) { return K.k; }).join(',');
    if (s !== sig) { layout(shownK); sig = s; }
    shownK.forEach(function (K) {
      var c = K.cfg(), r = K.show(c), el = K.el, nm = c.name || K.def;
      var n = el.querySelector('.nm'), v = el.querySelector('.vv'), b = el.querySelector('.sb');
      if (n.textContent !== nm) n.textContent = nm; if (v.textContent !== r.vv) v.textContent = r.vv; v.style.color = r.col || '#fff';
      if (b.textContent !== (r.sb || ' ')) b.textContent = r.sb || ' ';
      el.className = 'sT xt' + (r.cls ? ' ' + r.cls : '');
    });
    if (POP.__k && POP.__k !== GR && POP.__k !== SV && shownK.indexOf(POP.__k) < 0) setOpen(null);
    drawPop();
  }
  /* ---------- menu en pages : flèche droite / flèche gauche au lieu d'une longue liste ---------- */
  var MPG = 0, MPER = 12;
  function menuPage() {
    var M = HUD && HUD.getRootNode && HUD.getRootNode().getElementById ? HUD.getRootNode().getElementById('solMenuP') : null; if (!M) return;
    if (!M.classList.contains('on')) MPG = 0;
    var it = Array.prototype.filter.call(M.children, function (e) { return e.classList && e.classList.contains('mi'); });
    var n = Math.max(1, Math.ceil(it.length / MPER)), per = Math.ceil(Math.ceil(it.length / n) / 2) * 2; if (MPG >= n) MPG = n - 1; if (MPG < 0) MPG = 0;
    it.forEach(function (e, i) { var h = n > 1 && Math.floor(i / per) !== MPG; if (e.classList.contains('pgh') !== h) e.classList.toggle('pgh', h); });
    var nav = M.querySelector('#mnNav');
    if (n < 2) { if (nav) nav.remove(); return; }
    if (!nav) {
      nav = document.createElement('div'); nav.id = 'mnNav'; nav.__n = -1;
      nav.addEventListener('click', function (e) { e.stopPropagation(); var a = e.target.closest && e.target.closest('[data-pg]'); if (!a) return; MPG += +a.getAttribute('data-pg'); nav.__n = -1; menuPage(); });
    }
    if (nav.parentNode !== M || M.lastElementChild !== nav) M.appendChild(nav);
    if (nav.__n !== n || nav.__p !== MPG) {
      var d = ''; for (var i = 0; i < n; i++) d += '<i class="' + (i === MPG ? 'on' : '') + '"></i>';
      nav.innerHTML = '<span class="a' + (MPG === 0 ? ' dis' : '') + '" data-pg="-1">‹</span><div class="p">' + d + ' &nbsp;' + (MPG + 1) + ' / ' + n + '</div><span class="a' + (MPG === n - 1 ? ' dis' : '') + '" data-pg="1">›</span>';
      nav.__n = n; nav.__p = MPG;
    }
  }
  setInterval(function () { try { menuPage(); } catch (e) { } }, 400);
  setInterval(function () { try { tick(); } catch (e) { } }, 1000);
  setTimeout(function () { try { tick(); } catch (e) { } }, 300);
})();
