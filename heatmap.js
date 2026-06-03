// Shared GitHub contribution heatmap.
// Strategy: fetch the real calendar from a public, CORS-enabled proxy
// (no token needed). If anything fails, fall back to a deterministic
// synthetic pattern so the section never looks broken.
//
// To use a different account, set data-user on the #heatmap element.
// To swap to your own JSON (e.g. a build-time contributions.json committed
// by a GitHub Action), point HEATMAP_SOURCE at it and adapt parse().

(function () {
  const el = document.getElementById('heatmap');
  if (!el) return;
  const user = el.dataset.user || 'vanh117';
  const totalEl = document.getElementById('heatmap-total');

  // Apply the current --accent to the level classes (so a saved accent
  // survives the async render).
  function colorize() {
    const css = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7CFFB2';
    const hex = css.startsWith('#') ? css : '#7CFFB2';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    el.querySelectorAll('.cell.l1').forEach(c => c.style.background = `rgba(${r},${g},${b},0.15)`);
    el.querySelectorAll('.cell.l2').forEach(c => c.style.background = `rgba(${r},${g},${b},0.35)`);
    el.querySelectorAll('.cell.l3').forEach(c => c.style.background = `rgba(${r},${g},${b},0.6)`);
    el.querySelectorAll('.cell.l4').forEach(c => c.style.background = hex);
  }
  // expose so the Tweaks accent switch can re-apply after async load
  window.__colorizeHeatmap = colorize;

  function renderReal(days) {
    // days: [{ date:'YYYY-MM-DD', count:Number, level:0..4 }] chronological
    const last = days.slice(-371);
    const firstDow = new Date(last[0].date + 'T00:00:00').getDay(); // 0=Sun
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push(null); // pad to start on Sunday
    for (const d of last) cells.push(d);

    let html = '';
    for (let w = 0; w * 7 < cells.length; w++) {
      html += '<div class="week">';
      for (let d = 0; d < 7; d++) {
        const c = cells[w * 7 + d];
        if (!c) { html += '<div class="cell empty"></div>'; continue; }
        const cls = c.level > 0 ? 'l' + c.level : '';
        const plural = c.count === 1 ? 'contribution' : 'contributions';
        html += `<div class="cell ${cls}" title="${c.count} ${plural} · ${c.date}"></div>`;
      }
      html += '</div>';
    }
    el.innerHTML = html;
    if (totalEl) {
      const total = last.reduce((s, d) => s + (d.count || 0), 0);
      totalEl.textContent = total.toLocaleString();
    }
    colorize();
  }

  function renderSynthetic() {
    function mulberry32(a) {
      return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = a;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    const rnd = mulberry32(20260521);
    let html = '';
    for (let w = 0; w < 52; w++) {
      html += '<div class="week">';
      for (let d = 0; d < 7; d++) {
        const r = rnd();
        let v = r;
        if (d === 0 || d === 6) v *= 0.55;
        if ((w % 9 === 0 || w % 11 === 0) && r > 0.5) v = 0.95;
        let cls = '';
        if (v > 0.85) cls = 'l4';
        else if (v > 0.65) cls = 'l3';
        else if (v > 0.42) cls = 'l2';
        else if (v > 0.22) cls = 'l1';
        html += '<div class="cell ' + cls + '"></div>';
      }
      html += '</div>';
    }
    el.innerHTML = html;
    if (totalEl) totalEl.textContent = '847';
    colorize();
  }

  // Render synthetic immediately so there's never an empty gap, then try
  // to upgrade to real data.
  renderSynthetic();

  fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
    .then(res => { if (!res.ok) throw new Error('status ' + res.status); return res.json(); })
    .then(data => {
      if (data && Array.isArray(data.contributions) && data.contributions.length) {
        renderReal(data.contributions);
        el.dataset.source = 'github';
      }
    })
    .catch(() => { /* keep synthetic fallback */ });
})();
