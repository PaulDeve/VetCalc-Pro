/**
 * VetCalc Pro — modal.js
 * Sistema genérico de modales: abrir/cerrar, ESC, click fuera, y un
 * helper de confirmación reutilizable (reemplaza a confirm()/alert()).
 */
(function (VC) {
  'use strict';

  let activeOverlay = null;

  function open(overlayEl) {
    if (!overlayEl) return;
    activeOverlay = overlayEl;
    overlayEl.classList.add('open');
    overlayEl.setAttribute('aria-hidden', 'false');
    const focusable = overlayEl.querySelector('input, select, textarea, button');
    if (focusable) setTimeout(() => focusable.focus(), 60);
    document.body.style.overflow = 'hidden';
  }

  function close(overlayEl) {
    const el = overlayEl || activeOverlay;
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (el === activeOverlay) activeOverlay = null;
  }

  function closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(close);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeOverlay) close(activeOverlay);
  });

  document.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('modal-overlay')) {
      close(e.target);
    }
    const dismiss = e.target.closest('[data-modal-close]');
    if (dismiss) close(dismiss.closest('.modal-overlay'));
  });

  /**
   * Confirmación reutilizable estilo modal (en vez de confirm() nativo).
   * VC.modal.confirm({ title, message, confirmText, danger }).then(true|false)
   */
  function confirmDialog(opts) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('confirmModal');
      if (!overlay) { resolve(window.confirm(opts.message || '¿Confirmar?')); return; }

      overlay.querySelector('[data-confirm-title]').textContent = opts.title || 'Confirmar acción';
      overlay.querySelector('[data-confirm-message]').textContent = opts.message || '';
      const okBtn = overlay.querySelector('[data-confirm-ok]');
      okBtn.textContent = opts.confirmText || 'Confirmar';
      okBtn.className = 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary');

      const cleanup = () => {
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        close(overlay);
      };
      const onOk = () => { cleanup(); resolve(true); };
      const onCancel = () => { cleanup(); resolve(false); };

      const cancelBtn = overlay.querySelector('[data-confirm-cancel]');
      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);

      open(overlay);
    });
  }

  VC.modal = { open, close, closeAll, confirm: confirmDialog };
})(window.VC = window.VC || {});
