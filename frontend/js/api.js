(function () {
  'use strict';

  window.App = window.App || {};
  const { CONFIG, state } = window.App;

  function addLog(method, path, status, reqBody, resBody) {
    state.logs.unshift({
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString('vi-VN'),
      method,
      path,
      status,
      reqBody,
      resBody
    });
    if (state.logs.length > CONFIG.MAX_LOGS) state.logs.pop();
    if (window.App.ui && window.App.ui.renderLogs) {
      window.App.ui.renderLogs();
    }
  }

  async function apiRequest(method, path, body = null, requiresAuth = true) {
    const cleanBase = (state.baseUrl || '').trim().replace(/\/+$/, '');
    if (!cleanBase) {
      throw new Error('Vui lòng nhập Base URL API trước khi gửi request.');
    }

    const headers = { 'Content-Type': 'application/json' };
    if (requiresAuth) {
      if (!state.token) {
        throw new Error('Chưa có JWT Bearer Token. Vui lòng đăng nhập trước.');
      }
      headers['Authorization'] = `Bearer ${state.token}`;
    }

    try {
      const res = await fetch(cleanBase + path, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined
      });

      const text = await res.text();
      let parsed = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch (_) {
          parsed = text;
        }
      }

      addLog(method, path, res.status, body, parsed);

      if (!res.ok) {
        const detail = typeof parsed === 'string'
          ? parsed
          : (parsed && (parsed.message || parsed.title || JSON.stringify(parsed))) || res.statusText;
        throw new Error(`HTTP ${res.status}: ${detail}`);
      }

      return parsed;
    } catch (err) {
      if (!String(err.message || '').startsWith('HTTP ')) {
        addLog(method, path, 'ERR', body, { error: err.message });
      }
      throw err;
    }
  }

  window.App.api = {
    request: apiRequest,
    addLog
  };
})();
