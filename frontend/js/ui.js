(function () {
  'use strict';

  window.App = window.App || {};
  const { state, utils, getDeptName } = window.App;

  function openConfirm(title, message, onConfirm) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    state.pendingConfirmFn = onConfirm;
    document.getElementById('confirm-modal').classList.remove('hidden');
  }

  function closeConfirm() {
    document.getElementById('confirm-modal').classList.add('hidden');
    state.pendingConfirmFn = null;
  }

  function openEmployeeDetail(emp) {
    const body = document.getElementById('detail-body');
    const id = emp?.id ?? '';
    const fullName = emp?.fullName ?? emp?.name ?? '';
    const email = emp?.email ?? '';
    const departId = emp?.departmentName ?? emp?.departmentName ?? '';
    const salary = emp?.salary ?? 0;

    body.innerHTML = `
      <div class="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
        <span class="text-slate-500">ID</span>
        <span class="col-span-2 font-semibold code-font text-slate-900">#${utils.esc(id)}</span>
      </div>
      <div class="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
        <span class="text-slate-500">Họ và tên</span>
        <span class="col-span-2 font-semibold text-slate-900">${utils.esc(fullName)}</span>
      </div>
      <div class="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
        <span class="text-slate-500">Email</span>
        <span class="col-span-2 text-slate-800 break-all">${utils.esc(email)}</span>
      </div>
      <div class="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
        <span class="text-slate-500">Phòng ban</span>
        <span class="col-span-2 text-slate-800">${utils.esc(getDeptName(departId))}${departId !== '' ? ` (ID: ${utils.esc(departId)})` : ''}</span>
      </div>
      <div class="grid grid-cols-3 gap-2 py-2">
        <span class="text-slate-500">Lương</span>
        <span class="col-span-2 font-bold text-emerald-700">${utils.esc(utils.formatCurrency(salary))}</span>
      </div>
    `;
    document.getElementById('detail-modal').classList.remove('hidden');
  }

  function renderBaseUrlInputs() {
    const authInput = document.getElementById('auth-base-url');
    const settingsInput = document.getElementById('settings-base-url');
    if (authInput) authInput.value = state.baseUrl || '';
    if (settingsInput) settingsInput.value = state.baseUrl || '';
  }

  function renderAuthHeader(onLogout) {
    const area = document.getElementById('header-auth-area');
    if (state.token) {
      area.innerHTML = `
        <span class="hidden sm:inline text-xs font-medium text-slate-600 max-w-[160px] truncate">${utils.esc(state.userEmail || 'Authenticated')}</span>
        <button id="logout-btn" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">Đăng xuất</span>
        </button>
      `;
      document.getElementById('logout-btn').addEventListener('click', onLogout);
    } else {
      area.innerHTML = `<span class="text-xs font-medium text-slate-400">Chưa đăng nhập</span>`;
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderAuthTabs() {
    const isLogin = state.authTab === 'login';
    const loginBtn = document.getElementById('tab-login-btn');
    const regBtn = document.getElementById('tab-register-btn');
    loginBtn.className = isLogin
      ? 'py-3.5 text-sm font-semibold text-indigo-600 border-b-2 border-indigo-600 bg-white transition'
      : 'py-3.5 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-800 transition';
    regBtn.className = !isLogin
      ? 'py-3.5 text-sm font-semibold text-indigo-600 border-b-2 border-indigo-600 bg-white transition'
      : 'py-3.5 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-800 transition';

    document.getElementById('auth-endpoint-label').textContent = isLogin ? '/login' : '/register';
    document.getElementById('auth-heading').textContent = isLogin ? 'Đăng nhập nhận JWT' : 'Đăng ký tài khoản mới';
    document.getElementById('auth-subheading').textContent = isLogin
      ? 'Xác thực tài khoản để gọi các API được bảo vệ bằng Bearer Token.'
      : 'Tạo tài khoản mới qua POST /register sau đó đăng nhập để lấy token.';
    document.getElementById('auth-submit-text').textContent = isLogin ? 'Đăng nhập' : 'Đăng ký';
  }

  function renderNavTabs() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.tab === state.activeTab;
      btn.className = active
        ? 'nav-tab inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition bg-indigo-600 text-white whitespace-nowrap'
        : 'nav-tab inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition text-slate-600 hover:text-slate-900 whitespace-nowrap';
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `panel-${state.activeTab}`);
    });
  }

  function renderStats() {
    document.getElementById('stat-emp-count').textContent = state.employees.length;
    document.getElementById('stat-dept-count').textContent = state.departments.length;
    const total = state.employees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0);
    document.getElementById('stat-total-salary').textContent = utils.formatCurrency(total);
  }

  function renderDeptSuggestions() {
    const datalist = document.getElementById('dept-id-suggestions');
    if (!datalist) return;
    datalist.innerHTML = state.departments
      .map((d) => `<option value="${utils.esc(d.id)}">${utils.esc(d.name)}</option>`)
      .join('');
  }

  function renderEmployees(onViewEmployee) {
    const tbody = document.getElementById('employee-table-body');
    const empty = document.getElementById('employee-empty');
    const rows = Array.isArray(state.employees) ? state.employees : [];

    if (!rows.length) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    tbody.innerHTML = rows.map((emp) => {
      const id = emp?.id ?? '';
      const fullName = emp?.fullName ?? emp?.name ?? '';
      const email = emp?.email ?? '';
      const departId = emp?.departId ?? emp?.departmentId ?? '';
      const salary = emp?.salary ?? 0;

      return `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="px-4 py-3 code-font text-xs text-slate-500 font-semibold">#${utils.esc(id)}</td>
          <td class="px-4 py-3">
            <div class="font-semibold text-slate-900">${utils.esc(fullName)}</div>
            <div class="text-xs text-slate-500">${utils.esc(email)}</div>
          </td>
          <td class="px-4 py-3">
            <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
              ${utils.esc(getDeptName(departId))}
            </span>
          </td>
          <td class="px-4 py-3 text-right font-semibold text-emerald-700 whitespace-nowrap">${utils.esc(utils.formatCurrency(salary))}</td>
          <td class="px-4 py-3 text-right whitespace-nowrap">
            <button data-action="view" data-id="${utils.esc(id)}" type="button" class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              <span>Chi tiết</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('button[data-action="view"]').forEach((btn) => {
      btn.addEventListener('click', () => onViewEmployee(Number(btn.dataset.id)));
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function renderDepartments() {
    const list = document.getElementById('department-list');
    if (!state.departments.length) {
      list.innerHTML = `<p class="text-sm text-slate-500 col-span-full py-4">Chưa có phòng ban nào được tạo trong phiên này.</p>`;
      return;
    }
    list.innerHTML = state.departments.map((d) => {
      const count = state.employees.filter((e) => Number(e.departId ?? e.departmentId) === Number(d.id)).length;
      return `
        <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <span class="inline-block text-[10px] font-bold code-font px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 mb-1">ID: ${utils.esc(d.id)}</span>
            <p class="text-sm font-semibold text-slate-900 truncate">${utils.esc(d.name)}</p>
          </div>
          <span class="text-xs font-medium text-slate-500 shrink-0">${count} NV</span>
        </div>
      `;
    }).join('');
  }

  function renderJwtPanel() {
    document.getElementById('raw-jwt-input').value = state.token || '';
    const decoded = utils.decodeJwt(state.token);
    const pill = document.getElementById('token-status-pill');
    const pillText = document.getElementById('token-status-text');

    if (decoded.valid) {
      document.getElementById('jwt-header-json').textContent = JSON.stringify(decoded.header, null, 2);
      document.getElementById('jwt-payload-json').textContent = JSON.stringify(decoded.payload, null, 2);
      const exp = decoded.payload.exp ? Number(decoded.payload.exp) * 1000 : null;
      if (exp && exp < Date.now()) {
        pill.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium';
        pill.querySelector('span').className = 'w-2 h-2 rounded-full bg-rose-500';
        pillText.textContent = 'JWT đã hết hạn';
      } else {
        pill.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium';
        pill.querySelector('span').className = 'w-2 h-2 rounded-full bg-emerald-500';
        pillText.textContent = `JWT hợp lệ${exp ? ' · hết hạn ' + new Date(exp).toLocaleTimeString('vi-VN') : ''}`;
      }
    } else {
      document.getElementById('jwt-header-json').textContent = '// Token không đúng định dạng 3 phần header.payload.signature';
      document.getElementById('jwt-payload-json').textContent = '// Không thể giải mã payload';
      pill.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium';
      pill.querySelector('span').className = 'w-2 h-2 rounded-full bg-amber-500';
      pillText.textContent = 'Token tùy chỉnh (opaque)';
    }
  }

  function renderLogs() {
    const container = document.getElementById('api-log-list');
    if (!container) return;
    if (!state.logs.length) {
      container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Chưa có request nào được gửi.</p>`;
      return;
    }
    const badgeClass = {
      GET: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      POST: 'bg-blue-50 text-blue-700 border-blue-200',
      DELETE: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    container.innerHTML = state.logs.map((log) => {
      const isOk = typeof log.status === 'number' && log.status >= 200 && log.status < 300;
      return `
        <details class="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden">
          <summary class="px-3 py-2 flex items-center justify-between gap-2 cursor-pointer text-xs list-none">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border code-font ${badgeClass[log.method] || 'bg-slate-100 text-slate-700'}">${utils.esc(log.method)}</span>
              <span class="code-font font-medium text-slate-800 truncate">${utils.esc(log.path)}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[10px] font-bold ${isOk ? 'text-emerald-600' : 'text-rose-600'}">${utils.esc(log.status)}</span>
              <span class="text-[10px] text-slate-400">${utils.esc(log.time)}</span>
            </div>
          </summary>
          <div class="px-3 pb-3 pt-1 border-t border-slate-200 space-y-2 text-[11px] code-font bg-white">
            ${log.reqBody ? `<div><span class="text-slate-400">Request:</span><pre class="mt-0.5 text-slate-700 overflow-x-auto">${utils.esc(JSON.stringify(log.reqBody, null, 2))}</pre></div>` : ''}
            <div><span class="text-slate-400">Response:</span><pre class="mt-0.5 text-slate-700 overflow-x-auto max-h-36">${utils.esc(typeof log.resBody === 'string' ? log.resBody : JSON.stringify(log.resBody, null, 2))}</pre></div>
          </div>
        </details>
      `;
    }).join('');
  }

  window.App.ui = {
    openConfirm,
    closeConfirm,
    openEmployeeDetail,
    renderBaseUrlInputs,
    renderAuthHeader,
    renderAuthTabs,
    renderNavTabs,
    renderStats,
    renderDeptSuggestions,
    renderEmployees,
    renderDepartments,
    renderJwtPanel,
    renderLogs
  };
})();
