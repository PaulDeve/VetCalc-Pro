/**
 * VetCalc Pro — calculator.js
 * Controla la vista de la Calculadora de Posología.
 * La fórmula usada es VC.data.calculateDose (ver data.js) — no se modifica.
 */
(function (VC) {
  'use strict';

  let selectedSpecies = '';
  let lastResult = null;

  function el(id) { return document.getElementById(id); }

  function populateSpeciesPills() {
    const group = el('speciesPills');
    if (!group) return;
    group.innerHTML = Object.keys(VC.data.SPECIES_LABELS).map((sp) =>
      `<button type="button" class="pill-option" data-species="${sp}">${speciesIcon(sp)}${VC.data.SPECIES_LABELS[sp]}</button>`
    ).join('');

    group.querySelectorAll('.pill-option').forEach((btn) => {
      btn.addEventListener('click', () => selectSpecies(btn.dataset.species));
    });
  }

  function speciesIcon() {
    return '<span aria-hidden="true">🐾</span> ';
  }

  function selectSpecies(species) {
    selectedSpecies = species;
    document.querySelectorAll('#speciesPills .pill-option').forEach((b) => {
      b.classList.toggle('selected', b.dataset.species === species);
    });
    el('speciesError').classList.remove('show');
    populateDrugSelect();
    hideResult();
  }

  function populateDrugSelect() {
    const select = el('drugSelect');
    if (!select) return;
    const drugs = selectedSpecies ? VC.data.getDrugsBySpecies(selectedSpecies) : [];
    select.innerHTML = '<option value="">' + (selectedSpecies ? 'Selecciona un medicamento' : 'Elige primero una especie') + '</option>' +
      drugs.map((d) => `<option value="${d.id}">${d.name}</option>`).join('');
    select.disabled = !selectedSpecies;
  }

  function hideResult() {
    el('resultEmpty').style.display = 'flex';
    el('resultReadout').style.display = 'none';
  }

  function validate() {
    let ok = true;
    if (!selectedSpecies) {
      el('speciesError').classList.add('show');
      ok = false;
    }
    const weight = parseFloat(el('weightInput').value);
    if (!Number.isFinite(weight) || weight <= 0) {
      el('weightInput').classList.add('field-invalid');
      el('weightError').classList.add('show');
      ok = false;
    } else {
      el('weightInput').classList.remove('field-invalid');
      el('weightError').classList.remove('show');
    }
    if (!el('drugSelect').value) {
      el('drugSelect').classList.add('field-invalid');
      el('drugError').classList.add('show');
      ok = false;
    } else {
      el('drugSelect').classList.remove('field-invalid');
      el('drugError').classList.remove('show');
    }
    return ok;
  }

  function renderResult(result, weight) {
    const readout = el('resultReadout');
    el('resultEmpty').style.display = 'none';
    readout.style.display = 'block';
    readout.classList.remove('reveal');
    void readout.offsetWidth; // restart animation
    readout.classList.add('reveal');

    const status = result.warnings ? 'warning' : 'ok';
    readout.dataset.status = status;

    el('readoutDrugName').textContent = result.drug;
    el('readoutDrugDesc').textContent = result.description || '';
    el('readoutValue').textContent = result.totalDose;
    el('readoutUnit').textContent = result.unit;
    el('readoutRoute').textContent = result.route;
    el('readoutFrequency').textContent = result.frequency;
    el('readoutWeight').textContent = weight + ' kg';

    const alertBox = el('readoutAlert');
    if (result.warnings) {
      alertBox.style.display = 'flex';
      alertBox.className = 'readout-alert warning';
      el('readoutAlertText').innerHTML = '<strong>Advertencias clínicas:</strong> ' + escapeHTML(result.warnings);
    } else {
      alertBox.style.display = 'none';
    }
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function handleCalculate(e) {
    e.preventDefault();
    if (!validate()) {
      VC.toast.error('Faltan datos', 'Completa especie, peso y medicamento para calcular.');
      return;
    }

    const btn = el('calculateBtn');
    btn.classList.add('btn-loading');

    const weight = parseFloat(el('weightInput').value);
    const drugId = el('drugSelect').value;

    setTimeout(() => {
      btn.classList.remove('btn-loading');
      const result = VC.data.calculateDose(drugId, selectedSpecies, weight);

      if (!result.success) {
        hideResult();
        VC.toast.error('No se pudo calcular', result.error);
        return;
      }

      lastResult = { result, weight, species: selectedSpecies, drugId, timestamp: new Date().toISOString() };
      renderResult(result, weight);
      VC.toast.success('Dosis calculada', result.drug + ' · ' + result.totalDose + ' ' + result.unit);
    }, 260);
  }

  function saveCalculation() {
    if (!lastResult) {
      VC.toast.warning('Nada para guardar', 'Calcula una dosis primero.');
      return;
    }
    const entry = {
      id: 'calc_' + Date.now(),
      drug: lastResult.result.drug,
      drugId: lastResult.drugId,
      species: lastResult.species,
      weight: lastResult.weight,
      totalDose: lastResult.result.totalDose,
      unit: lastResult.result.unit,
      route: lastResult.result.route,
      frequency: lastResult.result.frequency,
      warnings: lastResult.result.warnings,
      timestamp: lastResult.timestamp
    };
    VC.storage.addHistoryEntry(entry);
    VC.toast.success('Guardado en el historial', entry.drug + ' — ' + entry.weight + ' kg');
    VC.events && VC.events.emit && VC.events.emit('history:changed');
    document.dispatchEvent(new CustomEvent('vc:history-changed'));
  }

  function resetForm() {
    el('calculatorForm').reset();
    selectedSpecies = '';
    lastResult = null;
    document.querySelectorAll('#speciesPills .pill-option').forEach((b) => b.classList.remove('selected'));
    populateDrugSelect();
    hideResult();
  }

  /** Rellena el formulario a partir de una entrada del historial ("repetir cálculo") */
  function loadFromHistory(entry) {
    VC.router.go('calculator');
    selectSpecies(entry.species);
    el('drugSelect').value = entry.drugId;
    el('weightInput').value = entry.weight;
    hideResult();
    VC.toast.info('Datos cargados', 'Revisa y pulsa Calcular dosis.');
  }

  function init() {
    populateSpeciesPills();
    populateDrugSelect();
    el('calculatorForm').addEventListener('submit', handleCalculate);
    el('resetFormBtn').addEventListener('click', resetForm);
    el('saveCalculationBtn').addEventListener('click', saveCalculation);
    el('weightInput').addEventListener('input', () => {
      el('weightInput').classList.remove('field-invalid');
      el('weightError').classList.remove('show');
    });
    el('drugSelect').addEventListener('change', () => {
      el('drugSelect').classList.remove('field-invalid');
      el('drugError').classList.remove('show');
    });
  }

  VC.calculator = { init, loadFromHistory };
})(window.VC = window.VC || {});
