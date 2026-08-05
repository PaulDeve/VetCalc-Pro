/**
 * VetCalc Pro — storage.js
 * Envoltorio simple sobre LocalStorage. Todo el almacenamiento es local
 * y la aplicación funciona 100% offline.
 */
(function (VC) {
  'use strict';

  const KEYS = {
    HISTORY: 'vc_calc_history',
    VACCINES: 'vc_vaccine_records',
    SETTINGS: 'vc_settings'
  };

  const DEFAULT_SETTINGS = {
    theme: 'light',
    fontSize: 'md',
    animations: true,
    sidebarCollapsed: false
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  const Storage = {
    // ---- History ----
    getHistory() { return readJSON(KEYS.HISTORY, []); },
    addHistoryEntry(entry) {
      const list = Storage.getHistory();
      list.unshift(entry);
      if (list.length > 100) list.length = 100;
      writeJSON(KEYS.HISTORY, list);
      return list;
    },
    removeHistoryEntry(id) {
      const list = Storage.getHistory().filter((e) => e.id !== id);
      writeJSON(KEYS.HISTORY, list);
      return list;
    },
    clearHistory() { writeJSON(KEYS.HISTORY, []); },

    // ---- Vaccines ----
    getVaccineRecords() { return readJSON(KEYS.VACCINES, []); },
    addVaccineRecord(record) {
      const list = Storage.getVaccineRecords();
      list.unshift(record);
      if (list.length > 200) list.length = 200;
      writeJSON(KEYS.VACCINES, list);
      return list;
    },
    removeVaccineRecord(id) {
      const list = Storage.getVaccineRecords().filter((r) => r.id !== id);
      writeJSON(KEYS.VACCINES, list);
      return list;
    },

    // ---- Settings ----
    getSettings() { return Object.assign({}, DEFAULT_SETTINGS, readJSON(KEYS.SETTINGS, {})); },
    saveSettings(settings) { writeJSON(KEYS.SETTINGS, settings); },
    resetSettings() { writeJSON(KEYS.SETTINGS, DEFAULT_SETTINGS); return DEFAULT_SETTINGS; },

    // ---- Bulk ----
    exportAll() {
      return {
        exportedAt: new Date().toISOString(),
        app: 'VetCalc Pro',
        version: VC.VERSION || '2.0.0',
        calculationHistory: Storage.getHistory(),
        vaccineRecords: Storage.getVaccineRecords()
      };
    },
    clearAllData() {
      localStorage.removeItem(KEYS.HISTORY);
      localStorage.removeItem(KEYS.VACCINES);
    },
    KEYS
  };

  VC.storage = Storage;
})(window.VC = window.VC || {});
