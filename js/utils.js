/**
 * VetCalc Pro — utils.js
 */
(function (VC) {
  'use strict';

  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  VC.utils = { debounce };
})(window.VC = window.VC || {});
