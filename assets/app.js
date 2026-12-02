(function () {
  'use strict';

  var toastTimer = null;

  function showToast(msg) {
    var el = document.getElementById('kd-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3000);
  }

  function initDrawer() {
    var openBtn = document.getElementById('kd-nav-toggle');
    var drawer = document.getElementById('kd-drawer');
    var closeBtn = document.getElementById('kd-drawer-close');
    if (!openBtn || !drawer || !closeBtn) return;

    function setOpen(open) {
      if (open) {
        drawer.removeAttribute('hidden');
        openBtn.setAttribute('aria-expanded', 'true');
        closeBtn.focus();
      } else {
        drawer.setAttribute('hidden', '');
        openBtn.setAttribute('aria-expanded', 'false');
      }
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); openBtn.focus(); });
    drawer.addEventListener('click', function (ev) {
      if (ev.target === drawer || (ev.target && ev.target.closest('a'))) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !drawer.hasAttribute('hidden')) {
        setOpen(false);
        openBtn.focus();
      }
    });
  }

  function initTerminalTabs() {
    var root = document.querySelector('[data-kd-tabs]');
    if (!root) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    function activate(tab, shouldFocus) {
      var targetId = tab.getAttribute('aria-controls');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.setAttribute('tabindex', active ? '0' : '-1');
      });
      panels.forEach(function (p) {
        if (p.id === targetId) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
      if (shouldFocus) tab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (ev) {
        var next = idx;
        if (ev.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        else if (ev.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === 'Home') next = 0;
        else if (ev.key === 'End') next = tabs.length - 1;
        else return;
        ev.preventDefault();
        activate(tabs[next], true);
      });
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        var feedback = btn.getAttribute('data-copy-msg') || 'Disalin ke papan klip.';
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast(feedback);
          }).catch(function () {
            fallbackCopy(text, feedback);
          });
        } else {
          fallbackCopy(text, feedback);
        }
      });
    });
  }

  function fallbackCopy(text, feedback) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(feedback);
    } catch (e) {
      showToast('Gagal menyalin otomatis.');
    }
    document.body.removeChild(area);
  }

  function initReveal() {
    var nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDrawer();
    initTerminalTabs();
    initCopyButtons();
    initReveal();
  });
})();
