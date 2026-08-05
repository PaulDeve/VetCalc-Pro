/**
 * VetCalc Pro — stats.js
 * Estadísticas de uso: contadores, vacunas próximas/vencidas y
 * gráfico de barras nativo en Canvas de medicamentos más utilizados.
 */
(function (VC) {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function renderCounters() {
    const calcs = VC.storage.getHistory();
    const vstats = VC.vaccines.getStatistics();
    el('statTotalCalcs').textContent = calcs.length;
    el('statTotalVaccines').textContent = vstats.total;
    el('statUpcomingVaccines').textContent = vstats.upcoming;
    el('statExpiredVaccines').textContent = vstats.expired;
  }

  function drawChart() {
    const canvas = el('drugsChart');
    const legend = el('chartLegend');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const history = VC.storage.getHistory();
    const counts = {};
    history.forEach((e) => { counts[e.drug] = (counts[e.drug] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);

    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || canvas.parentElement.clientWidth;
    const cssH = 220;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    if (sorted.length === 0) {
      legend.innerHTML = '<p class="text-tertiary" style="font-size: var(--fs-xs); padding: var(--sp-4) 0;">Realiza cálculos para ver el gráfico de uso.</p>';
      return;
    }
    legend.innerHTML = '';

    const styles = getComputedStyle(document.documentElement);
    const primary = styles.getPropertyValue('--color-primary').trim() || '#0E6B5C';
    const track = styles.getPropertyValue('--bg-hover').trim() || '#EEF2F3';
    const textColor = styles.getPropertyValue('--text-secondary').trim() || '#5B6B70';

    const max = sorted[0][1];
    const barH = 26;
    const gap = 12;
    const labelW = Math.min(140, cssW * 0.35);
    const chartW = cssW - labelW - 50;

    ctx.font = '12px ' + (styles.getPropertyValue('--font-sans') || 'sans-serif');
    ctx.textBaseline = 'middle';

    sorted.forEach(([name, count], i) => {
      const y = i * (barH + gap) + barH / 2 + 4;
      const w = Math.max(6, (count / max) * chartW);

      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      const label = name.length > 20 ? name.slice(0, 18) + '…' : name;
      ctx.fillText(label, labelW - 10, y);

      ctx.fillStyle = track;
      roundRect(ctx, labelW, y - barH / 2, chartW, barH, 7);
      ctx.fill();

      ctx.fillStyle = primary;
      roundRect(ctx, labelW, y - barH / 2, w, barH, 7);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(String(count), labelW + w + (w > 30 ? -22 : 8), y);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2 > 0 ? w / 2 : r);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function refresh() {
    renderCounters();
    drawChart();
  }

  function init() {
    refresh();
    document.addEventListener('vc:history-changed', refresh);
    document.addEventListener('vc:vaccines-changed', refresh);
    window.addEventListener('resize', VC.utils.debounce(drawChart, 200));
  }

  VC.stats = { init, refresh };
})(window.VC = window.VC || {});
