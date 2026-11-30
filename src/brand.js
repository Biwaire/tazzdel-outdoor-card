/* ===== marque réglable : réécrit la marque choisie aux endroits effacés des photos (tools/debrand.py) ===== */
(function () {
  if (BRAND && BRAND.photos && BRAND.photos !== 'neutre') return;   // photos d'origine : marque déjà peinte
  var B = BRAND || {}, NAME = String(B.name || '').trim(), SUB = String(B.sub || '').trim(), LOGO = String(B.logo || '').trim(),
    COL = String(B.color || '').trim() || '#ffffff', SCOL = String(B.sub_color || '').trim() || '#3df0c4';
  if (!NAME && !LOGO) return;
  var NS = 'http://www.w3.org/2000/svg', esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // [x centre, y ligne de base, largeur, hauteur de police, style, sous-titre ?]  (coordonnées de la photo 1672 × 941)
  var SCENE = [[693, 547, 70, 19, 'd', 1], [1017, 551, 56, 16, 'd', 1], [1134, 553, 46, 14, 'd', 1]];
  var ZEN = [[778, 85, 290, 72, 'g', 0], [775, 118, 185, 30, 'gs', 0], [1295, 238, 118, 26, 'g', 0], [230, 893, 150, 32, 'g', 0], [230, 915, 112, 18, 'gs', 0]];
  function txt(s, x, y, w, fs, st) {
    var fill = st === 'd' ? '#2b2f35' : st === 'gs' ? SCOL : COL, fx = st === 'd' ? '' : ' filter="url(#brG)"', bl = st === 'd' ? ' style="mix-blend-mode:multiply"' : '';
    var tl = Math.min(w, s.length * fs * .72);
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Inter,Arial,system-ui" font-weight="' + (st === 'gs' ? 600 : 800) + '" font-size="' + fs + '" fill="' + esc(fill) + '" textLength="' + tl + '" lengthAdjust="spacingAndGlyphs"' + fx + bl + '>' + esc(s) + '</text>';
  }
  function layer(list) {
    var h = '<svg xmlns="' + NS + '" viewBox="0 0 1672 941" width="1672" height="941" style="position:absolute;left:0;top:0;width:1672px;height:941px;pointer-events:none;overflow:visible">'
      + '<defs><filter id="brG" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    list.forEach(function (z) {
      var x = z[0], y = z[1], w = z[2], fs = z[3], st = z[4];
      if (st === 'gs') { if (SUB) h += txt(SUB, x, y, w, fs, st); return; }
      if (LOGO) { var lh = fs * 1.5; h += '<image href="' + esc(LOGO) + '" x="' + (x - w / 2) + '" y="' + (y - fs * 1.05) + '" width="' + w + '" height="' + lh + '" preserveAspectRatio="xMidYMid meet"' + (st === 'd' ? ' style="mix-blend-mode:multiply"' : '') + '/>'; return; }
      h += txt(NAME, x, y, w, fs, st);
      if (z[5] && SUB) h += txt(SUB, x, y + fs * .72, w * .62, fs * .4, st);
    });
    return h + '</svg>';
  }
  function put(id, after, list) {
    if (document.getElementById(id)) return true; var a = document.getElementById(after); if (!a || !a.parentNode) return false;
    var d = document.createElement('div'); d.id = id; d.style.cssText = 'position:absolute;left:0;top:0;width:1672px;height:941px;pointer-events:none'; d.innerHTML = layer(list);
    a.parentNode.insertBefore(d, a.nextSibling); return true;
  }
  var n = 0, t = setInterval(function () { var a = put('solBrand', 'solBgN', SCENE), b = put('zenBrand', 'zenC', ZEN); if ((a && b) || ++n > 120) clearInterval(t); }, 250);
})();
