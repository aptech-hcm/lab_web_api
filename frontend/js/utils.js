(function () {
  'use strict';

  window.App = window.App || {};

  const storage = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (_) {}
    }
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '0 ₫';
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
  }

  function base64UrlDecode(str) {
    try {
      const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
      const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function decodeJwt(token) {
    if (!token || typeof token !== 'string') return { header: null, payload: null, valid: false };
    const parts = token.trim().split('.');
    if (parts.length !== 3) return { header: null, payload: null, valid: false };
    const header = base64UrlDecode(parts[0]);
    const payload = base64UrlDecode(parts[1]);
    return { header, payload, valid: !!(header && payload) };
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-600 text-white',
      info: 'bg-slate-900 text-white'
    };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3 fade-in ${colors[type] || colors.info}`;
    el.innerHTML = `<span>${esc(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 250);
    }, 3200);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Đã sao chép JWT vào clipboard', 'success');
    } catch (_) {
      showToast('Không thể sao chép tự động', 'error');
    }
    ta.remove();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Đã sao chép JWT vào clipboard', 'success'),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  window.App.utils = {
    storage,
    esc,
    formatCurrency,
    decodeJwt,
    showToast,
    copyText
  };
})();
