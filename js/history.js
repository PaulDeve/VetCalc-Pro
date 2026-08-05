/**
 * VetCalc Pro — history.js
 * Historial de cálculos: búsqueda, eliminar, repetir, exportar y limpiar.
 */
(function (VC) {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function formatDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) + ' · ' +
      d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  function render(filter) {
    const container = el('historyList');
    let list = VC.storage.getHistory();
    if (filter) {
      const f = filter.toLowerCase();
      list = list.filter((e) => e.drug.toLowerCase().includes(f) || VC.data.SPECIES_LABELS[e.species].toLowerCase().includes(f));
    }

    el('historyCount').textContent = list.length + (list.length === 1 ? ' registro' : ' registros');

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 15"></polyline></svg>
        <h3>${filter ? 'Sin coincidencias' : 'Sin cálculos guardados'}</h3>
        <p>${filter ? 'Prueba con otro término de búsqueda.' : 'Los cálculos que guardes desde la calculadora aparecerán aquí.'}</p>
      </div>`;
      return;
    }

    container.innerHTML = list.map((e) => `
      <div class="list-row">
        <div class="list-row-main">
          <div class="list-row-icon">${pillIcon()}</div>
          <div class="list-row-text">
            <div class="list-row-title">${e.drug}</div>
            <div class="list-row-sub">${VC.data.SPECIES_LABELS[e.species] || e.species} · ${e.weight} kg · ${formatDateTime(e.timestamp)}</div>
          </div>
        </div>
        <div class="list-row-value tabular-nums">${e.totalDose} ${e.unit}</div>
        <div class="list-row-actions">
          <button class="btn btn-icon btn-sm btn-ghost" data-tooltip="Repetir cálculo" data-repeat="${e.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg></button>
          <button class="btn btn-icon btn-sm btn-ghost" data-tooltip="Eliminar" data-delete="${e.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg></button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('[data-repeat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = VC.storage.getHistory().find((e) => e.id === btn.dataset.repeat);
        if (entry) VC.calculator.loadFromHistory(entry);
      });
    });
    container.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => removeEntry(btn.dataset.delete));
    });
  }

  function pillIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="6" rx="2"></rect><line x1="12" y1="8" x2="12" y2="20"></line></svg>';
  }

  async function removeEntry(id) {
    const ok = await VC.modal.confirm({ title: 'Eliminar cálculo', message: 'Este registro se eliminará del historial de forma permanente.', confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    VC.storage.removeHistoryEntry(id);
    render(el('historySearchInput').value);
    VC.toast.info('Cálculo eliminado');
    document.dispatchEvent(new CustomEvent('vc:history-changed'));
  }

  async function clearAll() {
    const ok = await VC.modal.confirm({ title: 'Vaciar historial', message: 'Se eliminarán todos los cálculos guardados. Esta acción no se puede deshacer.', confirmText: 'Vaciar historial', danger: true });
    if (!ok) return;
    VC.storage.clearHistory();
    render('');
    VC.toast.info('Historial vaciado');
    document.dispatchEvent(new CustomEvent('vc:history-changed'));
  }

  function exportJSON() {
    const data = VC.storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VetCalc_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    VC.toast.success('Datos exportados', 'Se descargó el archivo JSON con tu historial completo.');
  }

  function init() {
    render();
    el('historySearchInput').addEventListener('input', (e) => render(e.target.value));
    el('clearHistoryBtn').addEventListener('click', clearAll);
    el('exportHistoryBtn').addEventListener('click', exportJSON);
    document.addEventListener('vc:history-changed', () => render(el('historySearchInput').value));
  }

  VC.history = { init, render, exportJSON };
})(window.VC = window.VC || {});
