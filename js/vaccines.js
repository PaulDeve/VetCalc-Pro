/**
 * VetCalc Pro — vaccines.js
 * Registro y seguimiento de vacunas. Cálculo de próxima fecha = fecha + intervalo (días),
 * igual que en el módulo original de vacunas del proyecto.
 */
(function (VC) {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function addDays(dateStr, days) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  function getStatus(nextDate) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const next = new Date(nextDate + 'T00:00:00');
    const daysUntil = Math.round((next - today) / 86400000);
    if (daysUntil < 0) return 'expired';
    if (daysUntil <= 14) return 'upcoming';
    return 'vigent';
  }

  const STATUS_META = {
    vigent: { badge: 'badge-success', label: 'Vigente' },
    upcoming: { badge: 'badge-warning', label: 'Próxima' },
    expired: { badge: 'badge-danger', label: 'Vencida' }
  };

  function populateVaccineSelect() {
    const species = el('vaccineSpeciesSelect').value;
    const select = el('vaccineNameSelect');
    const vaccines = VC.data.getVaccinesBySpecies(species);
    select.innerHTML = '<option value="">' + (species ? 'Selecciona la vacuna' : 'Elige primero una especie') + '</option>' +
      vaccines.map((v) => `<option value="${v.id}">${v.name}</option>`).join('');
    select.disabled = !species;
  }

  function handleRegister(e) {
    e.preventDefault();
    const species = el('vaccineSpeciesSelect').value;
    const vaccineId = el('vaccineNameSelect').value;
    const date = el('vaccineDateInput').value;

    if (!species || !vaccineId || !date) {
      VC.toast.error('Faltan datos', 'Completa especie, vacuna y fecha de aplicación.');
      return;
    }
    const vaccine = VC.data.getVaccineById(species, vaccineId);
    const record = {
      id: 'vac_' + Date.now(),
      species,
      vaccineId,
      vaccineName: vaccine ? vaccine.name : vaccineId,
      date,
      nextDate: addDays(date, vaccine ? vaccine.interval : 365)
    };
    VC.storage.addVaccineRecord(record);
    VC.toast.success('Vacuna registrada', record.vaccineName + ' — próxima dosis ' + formatDate(record.nextDate));
    e.target.reset();
    setDefaultDate();
    populateVaccineSelect();
    renderList();
    document.dispatchEvent(new CustomEvent('vc:vaccines-changed'));
  }

  function formatDate(iso) {
    return new Date(iso + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function renderList(filter) {
    const container = el('vaccinesList');
    let records = VC.storage.getVaccineRecords();
    if (filter) {
      const f = filter.toLowerCase();
      records = records.filter((r) => r.vaccineName.toLowerCase().includes(f) || r.species.toLowerCase().includes(f));
    }

    if (records.length === 0) {
      container.innerHTML = emptyStateHTML(filter);
      return;
    }

    container.innerHTML = records.map((r) => {
      const status = getStatus(r.nextDate);
      const meta = STATUS_META[status];
      return `
        <div class="vaccine-card">
          <div class="vaccine-card-top">
            <div>
              <div class="vaccine-card-title">${r.vaccineName}</div>
              <div class="vaccine-card-meta">
                ${VC.data.SPECIES_LABELS[r.species] || r.species} · Aplicada ${formatDate(r.date)} · Próxima ${formatDate(r.nextDate)}
              </div>
            </div>
            <span class="badge ${meta.badge}">${meta.label}</span>
          </div>
          <div class="vaccine-card-actions">
            <button class="btn btn-sm btn-danger-ghost" data-delete-vaccine="${r.id}">Eliminar</button>
          </div>
        </div>`;
    }).join('');

    container.querySelectorAll('[data-delete-vaccine]').forEach((btn) => {
      btn.addEventListener('click', () => deleteRecord(btn.dataset.deleteVaccine));
    });
  }

  function emptyStateHTML(filter) {
    if (filter) {
      return `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><h3>Sin resultados</h3><p>No hay vacunas que coincidan con "${filter}".</p></div>`;
    }
    return `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 14l-7 7-7-7"></path><path d="M12 2v19"></path></svg><h3>Aún no hay vacunas registradas</h3><p>Registra la primera aplicación con el formulario de la izquierda.</p></div>`;
  }

  async function deleteRecord(id) {
    const ok = await VC.modal.confirm({ title: 'Eliminar registro', message: '¿Eliminar esta vacuna del historial? Esta acción no se puede deshacer.', confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    VC.storage.removeVaccineRecord(id);
    renderList(el('vaccineSearchInput') ? el('vaccineSearchInput').value : '');
    VC.toast.info('Registro eliminado');
    document.dispatchEvent(new CustomEvent('vc:vaccines-changed'));
  }

  function setDefaultDate() {
    el('vaccineDateInput').value = new Date().toISOString().split('T')[0];
  }

  function switchTab(tabName) {
    document.querySelectorAll('#vaccines-view .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('#vaccines-view .tab-panel').forEach((p) => p.classList.toggle('active', p.id === tabName));
    if (tabName === 'view-vaccines') renderList();
  }

  function getStatistics() {
    const records = VC.storage.getVaccineRecords();
    const stats = { total: records.length, vigent: 0, upcoming: 0, expired: 0 };
    records.forEach((r) => { stats[getStatus(r.nextDate)]++; });
    return stats;
  }

  function init() {
    setDefaultDate();
    el('vaccineSpeciesSelect').addEventListener('change', populateVaccineSelect);
    el('vaccineForm').addEventListener('submit', handleRegister);
    document.querySelectorAll('#vaccines-view .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    el('vaccineSearchInput').addEventListener('input', (e) => renderList(e.target.value));
    renderList();
  }

  VC.vaccines = { init, renderList, getStatistics, getStatus };
})(window.VC = window.VC || {});
