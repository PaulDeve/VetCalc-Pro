/**
 * VetCalc Pro — settings.js
 * Tema claro/oscuro, tamaño de fuente, animaciones on/off, idioma
 * (preparado para futuras traducciones) y restablecer configuración.
 */
(function (VC) {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function applySettings(settings) {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-font-size', settings.fontSize);
    document.documentElement.setAttribute('data-motion', settings.animations ? 'on' : 'off');
    el('themeToggleIcon') && el('themeToggleIcon').setAttribute('data-theme-now', settings.theme);
    syncControls(settings);
  }

  function syncControls(settings) {
    document.querySelectorAll('[data-theme-option]').forEach((b) => b.classList.toggle('active', b.dataset.themeOption === settings.theme));
    document.querySelectorAll('[data-fontsize-option]').forEach((b) => b.classList.toggle('active', b.dataset.fontsizeOption === settings.fontSize));
    const animSwitch = el('animationsSwitch');
    if (animSwitch) animSwitch.checked = settings.animations;
  }

  function update(patch) {
    const settings = Object.assign({}, VC.storage.getSettings(), patch);
    VC.storage.saveSettings(settings);
    applySettings(settings);
    return settings;
  }

  function toggleTheme() {
    const current = VC.storage.getSettings().theme;
    update({ theme: current === 'dark' ? 'light' : 'dark' });
  }

  async function resetAll() {
    const ok = await VC.modal.confirm({ title: 'Restablecer configuración', message: 'Se restaurarán los valores predeterminados de apariencia. Tu historial y vacunas no se verán afectados.', confirmText: 'Restablecer' });
    if (!ok) return;
    const settings = VC.storage.resetSettings();
    applySettings(settings);
    VC.toast.success('Configuración restablecida');
  }

  async function clearAllData() {
    const ok = await VC.modal.confirm({ title: 'Eliminar todos los datos', message: 'Se borrará permanentemente el historial de cálculos y los registros de vacunas guardados en este dispositivo.', confirmText: 'Eliminar todo', danger: true });
    if (!ok) return;
    VC.storage.clearAllData();
    VC.toast.success('Datos eliminados');
    document.dispatchEvent(new CustomEvent('vc:history-changed'));
    document.dispatchEvent(new CustomEvent('vc:vaccines-changed'));
  }

  function init() {
    const settings = VC.storage.getSettings();
    applySettings(settings);

    document.querySelectorAll('[data-theme-option]').forEach((btn) => {
      btn.addEventListener('click', () => update({ theme: btn.dataset.themeOption }));
    });
    document.querySelectorAll('[data-fontsize-option]').forEach((btn) => {
      btn.addEventListener('click', () => update({ fontSize: btn.dataset.fontsizeOption }));
    });
    const animSwitch = el('animationsSwitch');
    if (animSwitch) animSwitch.addEventListener('change', (e) => update({ animations: e.target.checked }));

    const resetBtn = el('resetSettingsBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    const clearBtn = el('clearAllDataBtn');
    if (clearBtn) clearBtn.addEventListener('click', clearAllData);

    const themeToggleBtn = el('quickThemeToggle');
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
  }

  VC.settings = { init, applySettings, toggleTheme, update };
})(window.VC = window.VC || {});
