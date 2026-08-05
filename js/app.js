/**
 * VetCalc Pro — app.js
 * Arranque de la aplicación: splash, router de vistas, sidebar, reloj de
 * la barra superior, atajos de teclado, paleta de comandos y ripple de botones.
 */
(function (VC) {
  'use strict';

  VC.VERSION = '2.0.0';

  function el(id) { return document.getElementById(id); }

  // ---------------------------------------------------------------- Router
  const VIEWS = ['home', 'calculator', 'vaccines', 'history', 'stats', 'settings'];

  function go(viewName) {
    if (VIEWS.indexOf(viewName) === -1) return;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === viewName + '-view'));
    document.querySelectorAll('.nav-link').forEach((l) => l.classList.toggle('active', l.dataset.view === viewName));
    document.querySelectorAll('.bottom-nav-item').forEach((l) => l.classList.toggle('active', l.dataset.view === viewName));
    closeMobileSidebar();
    if (viewName === 'stats') VC.stats.refresh();
    if (viewName === 'home') VC.home.refresh();
    el('mainContent').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  VC.router = { go };

  // ---------------------------------------------------------------- Sidebar
  function initSidebar() {
    const shell = el('appShell');
    const collapseBtn = el('sidebarCollapseBtn');
    const settings = VC.storage.getSettings();
    if (settings.sidebarCollapsed) shell.classList.add('sidebar-collapsed');

    collapseBtn.addEventListener('click', () => {
      const collapsed = shell.classList.toggle('sidebar-collapsed');
      VC.storage.saveSettings(Object.assign({}, VC.storage.getSettings(), { sidebarCollapsed: collapsed }));
    });

    document.querySelectorAll('.nav-link, .bottom-nav-item').forEach((link) => {
      link.addEventListener('click', () => go(link.dataset.view));
    });

    const toggleMobile = el('sidebarToggleMobile');
    const backdrop = el('sidebarBackdrop');
    if (toggleMobile) toggleMobile.addEventListener('click', openMobileSidebar);
    if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);
  }

  function openMobileSidebar() {
    el('sidebar').classList.add('open');
    el('sidebarBackdrop').classList.add('open');
  }
  function closeMobileSidebar() {
    const sb = el('sidebar');
    if (sb) sb.classList.remove('open');
    const bd = el('sidebarBackdrop');
    if (bd) bd.classList.remove('open');
  }

  // ---------------------------------------------------------------- Topbar clock
  function startClock() {
    const timeEl = el('clockTime');
    const dateEl = el('clockDate');
    function tick() {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      dateEl.textContent = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
    }
    tick();
    setInterval(tick, 15000);
  }

  // ---------------------------------------------------------------- Ripple effect
  function initRipple() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  }

  // ---------------------------------------------------------------- Command palette (Ctrl+K)
  function initCommandPalette() {
    const overlay = el('cmdkModal');
    const input = el('cmdkInput');
    const results = el('cmdkResults');
    if (!overlay) return;

    const commands = [
      { label: 'Ir a Inicio', view: 'home', icon: 'home' },
      { label: 'Calculadora de posología', view: 'calculator', icon: 'calc', hint: 'Ctrl 1' },
      { label: 'Gestión de vacunas', view: 'vaccines', icon: 'vaccine', hint: 'Ctrl 2' },
      { label: 'Historial de cálculos', view: 'history', icon: 'history', hint: 'Ctrl H' },
      { label: 'Estadísticas', view: 'stats', icon: 'stats' },
      { label: 'Configuración', view: 'settings', icon: 'settings', hint: 'Ctrl ,' }
    ];

    function renderResults(query) {
      const q = (query || '').toLowerCase();
      const drugMatches = q.length > 1
        ? Object.values(VC.data.getAllDrugs()).filter((d) => d.name.toLowerCase().includes(q)).slice(0, 5)
        : [];
      const navMatches = commands.filter((c) => c.label.toLowerCase().includes(q));

      let html = '';
      navMatches.forEach((c) => {
        html += `<div class="cmdk-item" data-goto="${c.view}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle></svg><span>${c.label}</span>${c.hint ? `<span class="meta">${c.hint}</span>` : ''}</div>`;
      });
      drugMatches.forEach((d) => {
        html += `<div class="cmdk-item" data-goto-calc="${d.name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="6" rx="2"></rect></svg><span>${d.name}</span><span class="meta">Medicamento</span></div>`;
      });
      if (!html) html = '<div class="cmdk-item"><span class="text-tertiary">Sin resultados</span></div>';
      results.innerHTML = html;

      results.querySelectorAll('[data-goto]').forEach((item) => {
        item.addEventListener('click', () => { VC.modal.close(overlay); go(item.dataset.goto); });
      });
      results.querySelectorAll('[data-goto-calc]').forEach((item) => {
        item.addEventListener('click', () => { VC.modal.close(overlay); go('calculator'); });
      });
    }

    input.addEventListener('input', () => renderResults(input.value));

    VC.openCommandPalette = function () {
      input.value = '';
      renderResults('');
      VC.modal.open(overlay);
    };
  }

  // ---------------------------------------------------------------- Keyboard shortcuts
  function initShortcuts() {
    document.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'select' || tag === 'textarea';

      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); VC.openCommandPalette(); return; }
      if (mod && e.key.toLowerCase() === 'h') { e.preventDefault(); go('history'); return; }
      if (mod && e.key === ',') { e.preventDefault(); go('settings'); return; }
      if (mod && e.key === '1') { e.preventDefault(); go('calculator'); return; }
      if (mod && e.key === '2') { e.preventDefault(); go('vaccines'); return; }

      if (!typing && !mod && e.key === '?') {
        el('shortcutsHint') && el('shortcutsHint').classList.toggle('show');
      }
    });
  }

  // ---------------------------------------------------------------- Autosave indicator pulse
  function initAutosaveIndicator() {
    const indicator = el('autosaveIndicator');
    if (!indicator) return;
    function pulse() {
      indicator.classList.add('show');
      clearTimeout(pulse._t);
      pulse._t = setTimeout(() => indicator.classList.remove('show'), 1800);
    }
    document.addEventListener('vc:history-changed', pulse);
    document.addEventListener('vc:vaccines-changed', pulse);
  }

  // ---------------------------------------------------------------- Splash
  function hideSplash() {
    const splash = el('splash');
    if (!splash) return;
    setTimeout(() => splash.classList.add('hidden'), 420);
  }

  // ---------------------------------------------------------------- PWA
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => { /* offline-first: fallo silencioso */ });
      });
    }
  }

  function initOnlineStatus() {
    const pill = el('statusPill');
    function update() {
      const online = navigator.onLine;
      pill.classList.toggle('badge-neutral', !online);
      pill.innerHTML = online
        ? '<span class="dot"></span><span class="label-text">En línea · Local</span>'
        : '<span class="dot" style="background:var(--text-tertiary)"></span><span class="label-text">Sin conexión</span>';
    }
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
  }

  // ---------------------------------------------------------------- Boot
  function boot() {
    initSidebar();
    startClock();
    initRipple();
    initCommandPalette();
    initShortcuts();
    initAutosaveIndicator();
    initOnlineStatus();
    registerServiceWorker();

    VC.settings.init();
    VC.calculator.init();
    VC.vaccines.init();
    VC.history.init();
    VC.home.init();
    VC.stats.init();

    el('cmdkTrigger') && el('cmdkTrigger').addEventListener('click', VC.openCommandPalette);
    el('helpBtn') && el('helpBtn').addEventListener('click', () => VC.modal.open(el('helpModal')));

    go('home');
    hideSplash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.VC = window.VC || {});
