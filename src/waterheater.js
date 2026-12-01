/* ===== tuile « Chauffe-eau » en option (config : water_heater) =====
   Ajoutée à droite des tuiles du haut ; les 7 tuiles se resserrent pour tenir sur la ligne.
   Un appui ouvre un panneau avec les autres entités (petite chauffe, grande chauffe, désinfection…) ;
   un appui sur une ligne ouvre la fenêtre Home Assistant de l'entité. */
(function () {
  var CFG = function () { try { return (BRAND && BRAND.whGet && BRAND.whGet()) || null; } catch (e) { return null; } };
  var L0 = 18, L1 = 1562, WS = [290, 210, 178, 172, 212, 210, 214];   // largeurs quand la tuile est là (total 1486 + 6 écarts)
  var HUD = null, TILE = null, POP = null, BASE = null, shown = false;
  var ICON = '<svg viewBox="0 0 64 64"><rect x="16" y="6" width="32" height="50" rx="12" fill="#13305e" stroke="#7fc4ff" stroke-width="2.5"/>'
    + '<path d="M22 20h20" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="28" r="3" fill="#7fc4ff"/>'
    + '<path id="whFl" d="M32 50c-6 0-8-5-6-9 1 3 3 3 3 3-1-4 2-8 4-10 0 3 2 5 4 7 2 3 1 9-5 9z" fill="#ff9a3d"/>'
    + '<path d="M24 56v4M40 56v4" stroke="#7fc4ff" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var CSS = '#solHud.whOn .sT{gap:8px;padding:0 10px}#solHud.whOn .sT>svg:first-child{width:44px;height:44px}'
    + '#solHud.whOn .sT .nm{font-size:15px}#solHud.whOn .sT .vv{font-size:31px}#solHud.whOn .sT .sb{font-size:14px}'
    + '#solHud .sT .tx{overflow:hidden}'
    + '.sT.wh{cursor:pointer;pointer-events:auto}.sT.wh:active{filter:brightness(1.25)}.sT.wh .more{position:absolute;right:9px;bottom:7px;font-size:15px;color:#7fc4ff;opacity:.8}'
    + '.sT.wh.off #whFl{opacity:.25}'
    + '#whPop{position:absolute;top:148px;width:520px;box-sizing:border-box;padding:12px 16px 10px;z-index:40;pointer-events:auto;color:#e8f4ff;'
    + 'background:linear-gradient(165deg,rgba(14,36,76,.96),rgba(6,16,36,.97));border:1.5px solid rgba(110,215,255,.8);border-radius:16px;'
    + 'box-shadow:0 0 18px rgba(50,170,255,.5);font-family:inherit}'
    + '#whPop .hd{display:flex;align-items:center;gap:10px;font-size:21px;font-weight:800;margin-bottom:6px}#whPop .hd svg{width:34px;height:34px}'
    + '#whPop .x{margin-left:auto;font-size:26px;line-height:1;cursor:pointer;padding:2px 8px;color:#9fd4ff}'
    + '#whPop .sum{display:flex;gap:10px;margin:4px 0 8px}#whPop .sum div{flex:1;background:rgba(40,110,190,.18);border-radius:10px;padding:6px 10px;font-size:14px;color:#a9cdee}'
    + '#whPop .sum b{display:block;font-size:24px;color:#fff}'
    + '#whPop .r{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:9px 4px;border-top:1px solid rgba(110,215,255,.18);cursor:pointer;font-size:17px}'
    + '#whPop .r:active{background:rgba(110,215,255,.12)}#whPop .r span{color:#cfe6ff}#whPop .r b{color:#fff;text-align:right;white-space:nowrap}'
    + '#whPop .no{font-size:14px;color:#9fc0de;padding:8px 4px;border-top:1px solid rgba(110,215,255,.18)}';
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
  function fT(t) { return (Math.round(t * 10) / 10).toString().replace('.', ',') + ' °C'; }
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
  function setOpen(o) { if (!POP) return; POP.style.display = o ? '' : 'none'; if (HUD) HUD.style.zIndex = o ? '60' : ''; POP.__h = ''; }
  function tiles() { return Array.prototype.filter.call(HUD.querySelectorAll('.sT'), function (t) { return t !== TILE; }); }
  function layout(on) {
    var T = tiles(); if (!BASE) BASE = T.map(function (t) { return [t.style.left, t.style.width]; });
    HUD.classList.toggle('whOn', on); TILE.style.display = on ? '' : 'none';
    var fb = document.getElementById('solFlowB'); if (fb) { if (fb.__l == null) fb.__l = fb.style.left; fb.style.left = on ? '1588px' : fb.__l; }
    if (!on) { T.forEach(function (t, i) { if (BASE[i]) { t.style.left = BASE[i][0]; t.style.width = BASE[i][1]; } }); setOpen(false); return; }
    var ws = WS.slice(0, T.length).concat([WS[6]]), sum = ws.reduce(function (a, b) { return a + b; }, 0), g = (L1 - L0 - sum) / (ws.length - 1), x = L0;
    T.concat([TILE]).forEach(function (t, i) { t.style.left = x + 'px'; t.style.width = ws[i] + 'px'; x += ws[i] + g; });
  }
  function drawPop(c) {
    if (!POP || POP.style.display === 'none') return;
    var p = watts(c.power), t = temp(c.temperature), L = list(c), h = '<div class="hd">' + ICON + esc(c.name || 'Chauffe-eau') + '<span class="x" data-x="1">×</span></div><div class="sum">';
    if (c.power) h += '<div data-id="' + esc(c.power) + '">Puissance<b>' + (p == null ? '—' : fW(p)) + '</b></div>';
    if (c.temperature) h += '<div data-id="' + esc(c.temperature) + '">Température<b>' + (t == null ? '—' : fT(t)) + '</b></div>';
    h += '</div>';
    if (L.length) L.forEach(function (e) { h += '<div class="r" data-id="' + esc(e.entity) + '"><span>' + esc(label(e)) + '</span><b>' + esc(fmt(e.entity)) + '</b></div>'; });
    else h += '<div class="no">Ajoutez d\'autres entités dans l\'éditeur (Chauffe-eau → Autres entités) : petite chauffe, grande chauffe, dernière désinfection…</div>';
    if (POP.__h !== h) { POP.innerHTML = h; POP.__h = h; }
    var tl = parseFloat(TILE.style.left) || 0, tw = parseFloat(TILE.style.width) || 214;
    POP.style.left = Math.max(10, Math.min(1672 - 530, tl + tw - 520)) + 'px';
  }
  function tick() {
    var hud = document.getElementById('solHud'); if (!hud) return;
    if (hud !== HUD || !TILE || !TILE.parentNode) {
      HUD = hud; BASE = null; shown = false;
      if (!document.getElementById('whCss')) { var sc = document.createElement('style'); sc.id = 'whCss'; sc.textContent = CSS; HUD.appendChild(sc); }
      TILE = document.createElement('div'); TILE.className = 'sT wh'; TILE.id = 'whTile'; TILE.style.display = 'none';
      TILE.innerHTML = ICON + '<div class="tx"><div class="nm" id="whN"></div><div class="vv" id="whV"></div><div class="sb" id="whS"></div></div><span class="more">▾</span>';
      HUD.appendChild(TILE);
      POP = document.createElement('div'); POP.id = 'whPop'; POP.style.display = 'none'; HUD.appendChild(POP);
      TILE.addEventListener('click', function (e) { e.stopPropagation(); setOpen(POP.style.display === 'none'); var c = CFG(); if (c) drawPop(c); });
      POP.addEventListener('click', function (e) {
        e.stopPropagation(); var el = e.target;
        while (el && el !== POP) { if (el.getAttribute && el.getAttribute('data-x')) { setOpen(false); return; } if (el.getAttribute && el.getAttribute('data-id')) { moreInfo(el.getAttribute('data-id'), el); return; } el = el.parentNode; }
      });
    }
    var c = CFG(), on = !!(c && (c.power || c.temperature));
    if (on !== shown) { layout(on); shown = on; }
    if (!on) return;
    var p = watts(c.power), t = temp(c.temperature), heat = p != null && p > 20, vv, sb, col = '#fff';
    if (c.power) { vv = p == null ? '—' : fW(p); col = heat ? '#ff9a3d' : '#fff'; sb = (t != null ? fT(t) : '') + (heat ? (t != null ? ' · ' : '') + 'chauffe' : ''); }
    else { vv = t == null ? '—' : fT(t); col = '#ff9a3d'; var s = st(c.temperature); sb = s && /^water_heater\./.test(c.temperature) ? fmt(c.temperature) : ''; }
    var n = document.getElementById('whN'), v = document.getElementById('whV'), b = document.getElementById('whS');
    var nm = c.name || 'Chauffe-eau'; if (n.textContent !== nm) n.textContent = nm;
    if (v.textContent !== vv) v.textContent = vv; v.style.color = col; if (b.textContent !== (sb || ' ')) b.textContent = sb || ' ';
    TILE.classList.toggle('off', !heat && !!c.power);
    drawPop(c);
  }
  setInterval(function () { try { tick(); } catch (e) { } }, 1000);
  setTimeout(function () { try { tick(); } catch (e) { } }, 300);
})();
