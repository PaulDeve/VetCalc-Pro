/**
 * VetCalc Pro — home.js
 * Panel de inicio: bienvenida, accesos rápidos, últimos cálculos y
 * medicamentos más frecuentes (derivados del historial real, sin datos falsos).
 */
(function (VC) {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  function renderWelcome() {
    el('homeGreeting').textContent = greeting();
  }

  function renderRecent() {
    const list = VC.storage.getHistory().slice(0, 5);
    const container = el('homeRecent');
    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state" style="padding: var(--sp-8) var(--sp-4);">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 15"></polyline></svg>
        <p>Todavía no hay cálculos recientes.</p>
      </div>`;
      return;
    }
    container.innerHTML = list.map((e) => `
      <div class="list-row">
        <div class="list-row-main">
          <div class="list-row-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="6" rx="2"></rect><line x1="12" y1="8" x2="12" y2="20"></line></svg></div>
          <div class="list-row-text">
            <div class="list-row-title">${e.drug}</div>
            <div class="list-row-sub">${VC.data.SPECIES_LABELS[e.species] || e.species} · ${e.weight} kg</div>
          </div>
        </div>
        <div class="list-row-value tabular-nums">${e.totalDose} ${e.unit}</div>
      </div>
    `).join('');
  }

  function renderFrequentDrugs() {
    const history = VC.storage.getHistory();
    const counts = {};
    history.forEach((e) => { counts[e.drug] = (counts[e.drug] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const container = el('homeFrequent');

    if (sorted.length === 0) {
      container.innerHTML = '<p class="text-tertiary" style="font-size: var(--fs-xs);">Aparecerán aquí en cuanto registres cálculos.</p>';
      return;
    }
    container.innerHTML = sorted.map(([name, count]) => `
      <div class="list-row">
        <div class="list-row-main">
          <div class="list-row-text"><div class="list-row-title">${name}</div></div>
        </div>
        <span class="badge badge-neutral">${count}×</span>
      </div>
    `).join('');
  }

  function renderCounters() {
    const calcs = VC.storage.getHistory().length;
    const vaccs = VC.storage.getVaccineRecords().length;
    el('homeStatCalcs').textContent = calcs;
    el('homeStatVaccines').textContent = vaccs;
    el('homeStatDrugs').textContent = Object.keys(VC.data.getAllDrugs()).length;
  }

  function refresh() {
    renderWelcome();
    renderRecent();
    renderFrequentDrugs();
    renderCounters();
  }

  function init() {
    refresh();
    document.querySelectorAll('[data-quick-nav]').forEach((tile) => {
      tile.addEventListener('click', () => VC.router.go(tile.dataset.quickNav));
    });
    document.addEventListener('vc:history-changed', refresh);
    document.addEventListener('vc:vaccines-changed', refresh);
  }

  VC.home = { init, refresh };
})(window.VC = window.VC || {});
