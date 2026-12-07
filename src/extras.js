/* ===== compléments : décors de Noël, seuils de surconsommation, passage vers la vue robots =====
   Ces réglages existaient dans la partie « Réacteur / Énergie » de tazzdel, retirée de la carte :
   on les remet ici pour que les boutons du panneau Options fonctionnent et restent en mémoire. */
(function () {
  function LG(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function LP(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function root() { try { var s = document.getElementById('stage'); return s; } catch (e) { return null; } }

  /* --- Décors de Noël / saison : ON = automatique selon la date, OFF = coupés (mémorisé) --- */
  window.__noelOff = LG('rx-noel') === 'off';
  window.__noel = function (v) {
    window.__noelOff = v === 'off'; if (window.__X2) { window.__X2.feteForce = null; window.__X2.fi = 0; }
    LP('rx-noel', v === 'off' ? 'off' : 'noel');
  };
  window.__noelState = function () { return LG('rx-noel') !== 'off'; };

  /* --- seuils RÉSEAU (import) et CONSO MAISON, mémorisés --- */
  function rd(k, d) { try { var o = JSON.parse(LG(k) || '{}'); if (o.t >= 500 && o.t <= 20000) return Math.round(o.t); } catch (e) { } return d; }
  var sv = rd('rx-gthr', 4500), sh = rd('rx-hthr', 3000);
  function cl(v) { return Math.max(500, Math.min(20000, Math.round(v / 100) * 100)); }
  window.__getThr = function () { return sv; };
  window.__setThr = function (v) { sv = cl(v); LP('rx-gthr', JSON.stringify({ t: sv })); };
  window.__getThrH = function () { return sh; };
  window.__setThrH = function (v) { sh = cl(v); LP('rx-hthr', JSON.stringify({ t: sh })); };
  window.__thrOnG = LG('rx-gonG') !== '0';
  window.__thrOnH = LG('rx-gonH') !== '0';

  /* --- alerte surconsommation : bandeau rouge, cadre de la tuile Réseau, robots givrés --- */
  var css = document.createElement('style');
  css.textContent = '@keyframes rxA{0%,100%{box-shadow:0 0 0 2px #ff3b3b,0 0 18px #ff3b3b99}50%{box-shadow:0 0 0 2px #ff9a9a,0 0 44px #ff3b3b}}@keyframes rxB{0%,100%{opacity:1}50%{opacity:.55}}'
    + '.sT.rxal{animation:rxA .9s ease-in-out infinite!important;border-color:#ff3b3b!important}'
    + '#rxBan{position:absolute;left:486px;top:150px;width:700px;height:46px;display:none;align-items:center;justify-content:center;gap:14px;border-radius:12px;background:linear-gradient(90deg,#5a0a14ee,#a01426ee,#5a0a14ee);border:2px solid #ff5a5a;color:#fff;font:800 22px Inter,sans-serif;letter-spacing:.06em;z-index:60;animation:rxA .9s ease-in-out infinite;pointer-events:none;white-space:nowrap}'
    + '#rxBan span:first-child{animation:rxB .9s infinite}#rxBan small{font-weight:600;font-size:15px;opacity:.85}'
    + '.tzNav{position:absolute;top:420px;z-index:70;width:46px;height:96px;display:none;align-items:center;justify-content:center;border-radius:14px;border:2px solid rgba(127,227,255,.8);background:rgba(8,22,48,.72);color:#fff;font:800 40px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 0 14px rgba(60,180,255,.45);user-select:none;transition:opacity .2s,filter .2s;opacity:.75}'
    + '.tzNav:hover{opacity:1;filter:brightness(1.25)}#tzNavR{right:8px;top:196px}#tzNavL{left:8px}'
    + '@media (hover:hover) and (pointer:fine){.tzbody:not(.zenon) #tzNavR{display:flex}.tzbody.zenon #tzNavL{display:flex}}';
  var ban = null, hold = 0, was = false;
  function fw(v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function alertTick() {
    var st = root(); if (!st) return;
    if (!css.parentNode) st.parentNode.insertBefore(css, st);
    if (!ban || !ban.isConnected) { ban = document.createElement('div'); ban.id = 'rxBan'; st.appendChild(ban); }
    var g = 0, h = 0; try { g = +D.grid || 0; } catch (e) { } try { h = Math.round(derived().house) || 0; } catch (e) { }
    var oG = window.__thrOnG !== false && g > sv, oH = window.__thrOnH !== false && h > sh, on = (oG || oH) && window.__galert !== false;
    hold = on ? Math.min(hold + 1, 10) : Math.max(hold - 1, 0);
    var act = (on && hold >= 3) || (was && hold > 0 && ((window.__thrOnG !== false && g > sv * .92) || (window.__thrOnH !== false && h > sh * .92)));
    var gv = document.getElementById('sGr'), gT = gv && gv.closest ? gv.closest('.sT') : null;
    if (act) {
      ban.style.display = 'flex';
      ban.innerHTML = '<span>⚠</span><span>SURCONSOMMATION ' + (oG && oH ? 'RÉSEAU + MAISON' : (oH || (!oG && h > sh * .92)) ? 'MAISON' : 'RÉSEAU') + ' · ' + fw(oH && !oG ? h : g) + ' W</span><small>seuils ' + fw(sv) + ' / ' + fw(sh) + ' W</small>';
      if (gT) gT.classList.add('rxal');
    } else { ban.style.display = 'none'; if (gT) gT.classList.remove('rxal'); }
    was = act; window.__ovlAct = !!act;
  }
  setInterval(function () { try { alertTick(); } catch (e) { } }, 1000);

  /* --- passer de la vue extérieure à la vue robots : glisser du doigt, ou flèche sur ordinateur --- */
  function isZen() { var b = document.querySelector ? document.querySelector('.tzbody') : null; return !!(b && b.classList.contains('zenon')); }
  function go(toZen, dir) {
    if (!window.__zenOpen || toZen === isZen()) return;
    window.__zenOpen(toZen);
  }
  var NOSW = 'input,select,textarea,button,#xtPop,#solMenuP,#xqP,#tzCam,.xqsl,#mnNav,[contenteditable]';
  var bound = null, t0 = null;
  function bind() {
    var st = root(); if (!st || bound === st) return; bound = st;
    var R = document.createElement('div'); R.id = 'tzNavR'; R.className = 'tzNav'; R.textContent = '›'; R.title = 'Vue robots';
    var L = document.createElement('div'); L.id = 'tzNavL'; L.className = 'tzNav'; L.textContent = '‹'; L.title = 'Vue extérieure';
    R.addEventListener('click', function (e) { e.stopPropagation(); go(true, 'tzSwL'); });
    L.addEventListener('click', function (e) { e.stopPropagation(); go(false, 'tzSwR'); });
    st.appendChild(R); st.appendChild(L);
    st.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { t0 = null; return; }
      var tg = e.target; if (tg && tg.closest && tg.closest(NOSW)) { t0 = null; return; }
      t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true, capture: true });
    st.addEventListener('touchmove', function (e) { if (t0 && e.touches.length !== 1) t0 = null; }, { passive: true, capture: true });
    st.addEventListener('touchend', function (e) {
      if (!t0) return; var c = e.changedTouches[0], dx = c.clientX - t0.x, dy = c.clientY - t0.y, w = st.getBoundingClientRect().width || 800, dt = Date.now() - t0.t; t0 = null;
      if (Math.abs(dx) < Math.max(60, w * .12) || Math.abs(dy) > Math.abs(dx) * .6) return;
      if (dx < 0) go(true, 'tzSwL'); else go(false, 'tzSwR');
    }, { passive: true, capture: true });
  }
  setInterval(function () { try { bind(); } catch (e) { } }, 700);
})();
