(function () {
  'use strict';

  const { CONFIG, state, utils, api, ui } = window.App;

  function renderView() {
    const authView = document.getElementById('auth-view');
    const appView = document.getElementById('app-view');
    if (state.token) {
      authView.classList.add('hidden');
      appView.classList.remove('hidden');
      ui.renderStats();
      ui.renderDeptSuggestions();
      ui.renderEmployees(handleLookupById);
      ui.renderDepartments();
      ui.renderJwtPanel();
      ui.renderLogs();
    } else {
      authView.classList.remove('hidden');
      appView.classList.add('hidden');
    }
    ui.renderAuthHeader(handleLogout);
    ui.renderBaseUrlInputs();
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const baseUrlInput = document.getElementById('auth-base-url');
    if (baseUrlInput && baseUrlInput.value.trim()) {
      state.baseUrl = baseUrlInput.value.trim();
      utils.storage.set(CONFIG.STORAGE_KEYS.BASE_URL, state.baseUrl);
    }

    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const btn = document.getElementById('auth-submit-btn');
    btn.disabled = true;

    try {
      if (state.authTab === 'register') {
        await api.request('POST', CONFIG.ENDPOINTS.REGISTER, { email, password }, false);
        utils.showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
        state.authTab = 'login';
        ui.renderAuthTabs();
      } else {
        const data = await api.request('POST', CONFIG.ENDPOINTS.LOGIN, { email, password }, false);
        const extractedToken =
          (data && typeof data === 'object' && (data.token || data.accessToken || data.jwt || data.access_token)) ||
          (typeof data === 'string' ? data.replace(/^"|"$/g, '') : null);
        if (!extractedToken) {
          throw new Error('Không tìm thấy trường token trong phản hồi /login.');
        }
        state.token = extractedToken;
        const decoded = utils.decodeJwt(extractedToken);
        state.userEmail = (decoded.payload && (decoded.payload.email || decoded.payload.sub)) || email;
        utils.storage.set(CONFIG.STORAGE_KEYS.JWT_TOKEN, state.token);
        utils.storage.set(CONFIG.STORAGE_KEYS.JWT_EMAIL, state.userEmail);
        utils.showToast('Đăng nhập thành công! Đang tải dữ liệu...', 'success');
        renderView();
        await handleSearchByName(null);
      }
    } catch (err) {
      utils.showToast(err.message || 'Thao tác thất bại', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  function handleLogout() {
    state.token = null;
    state.userEmail = null;
    state.employees = [];
    utils.storage.remove(CONFIG.STORAGE_KEYS.JWT_TOKEN);
    utils.storage.remove(CONFIG.STORAGE_KEYS.JWT_EMAIL);
    utils.showToast('Đã đăng xuất và xóa JWT', 'info');
    renderView();
  }

  async function handleAddEmployee(e) {
    e.preventDefault();
    const payload = {
      fullName: document.getElementById('emp-fullname').value.trim(),
      email: document.getElementById('emp-email').value.trim(),
      salary: Number(document.getElementById('emp-salary').value),
      departId: Number(document.getElementById('emp-departid').value)
    };
    try {
      await api.request('POST', CONFIG.ENDPOINTS.EMPLOYEES, payload, true);
      e.target.reset();
      utils.showToast('Đã tạo nhân viên mới', 'success');
      await handleSearchByName(null);
    } catch (err) {
      utils.showToast(err.message, 'error');
    }
  }

  async function handleSearchByName(e) {
    if (e) e.preventDefault();
    if (!state.baseUrl) return;
    const kw = document.getElementById('search-name-input').value.trim();
    state.filterName = kw;
    const path = kw
      ? `${CONFIG.ENDPOINTS.EMPLOYEES}?name=${encodeURIComponent(kw)}`
      : CONFIG.ENDPOINTS.EMPLOYEES;
    try {
      const data = await api.request('GET', path, null, true);
      if (Array.isArray(data)) {
        state.employees = data;
      } else if (data && Array.isArray(data.data)) {
        state.employees = data.data;
      } else if (data && Array.isArray(data.items)) {
        state.employees = data.items;
      } else {
        state.employees = [];
      }
      ui.renderStats();
      ui.renderEmployees(handleLookupById);
      ui.renderDepartments();
    } catch (err) {
      utils.showToast(err.message, 'error');
    }
  }

  async function handleLookupById(id) {
    if (!id || id < 1) {
      utils.showToast('Vui lòng nhập ID hợp lệ', 'warning');
      return;
    }
    try {
      const emp = await api.request('GET', `${CONFIG.ENDPOINTS.EMPLOYEES}/${id}`, null, true);
      ui.openEmployeeDetail(emp);
    } catch (err) {
      utils.showToast(err.message, 'error');
    }
  }

  function handleDeleteEmployees() {
    ui.openConfirm(
      'Xóa nhân viên (DELETE /api/v1/employees)',
      'Theo Swagger JSON, endpoint DELETE /api/v1/employees không có tham số {id}. Bạn có chắc chắn muốn gửi request DELETE này không?',
      async () => {
        try {
          await api.request('DELETE', CONFIG.ENDPOINTS.EMPLOYEES, null, true);
          state.employees = [];
          ui.renderStats();
          ui.renderEmployees(handleLookupById);
          ui.renderDepartments();
          utils.showToast('Đã gửi DELETE /api/v1/employees thành công', 'success');
        } catch (err) {
          utils.showToast(err.message, 'error');
        }
      }
    );
  }

  async function handleAddDepartment(e) {
    e.preventDefault();
    const name = document.getElementById('dept-name').value.trim();
    if (!name) return;
    try {
      const created = await api.request('POST', CONFIG.ENDPOINTS.DEPARTMENTS, { name }, true);
      const newId = created?.id ?? created?.departId ?? state.departments.length + 1;
      state.departments.push({ id: newId, name: created?.name ?? name });
      utils.storage.set(CONFIG.STORAGE_KEYS.CREATED_DEPTS, state.departments);
      e.target.reset();
      ui.renderStats();
      ui.renderDeptSuggestions();
      ui.renderDepartments();
      utils.showToast(`Đã tạo phòng ban "${name}"`, 'success');
    } catch (err) {
      utils.showToast(err.message, 'error');
    }
  }

  function bindEvents() {
    document.getElementById('tab-login-btn').addEventListener('click', () => {
      state.authTab = 'login';
      ui.renderAuthTabs();
    });
    document.getElementById('tab-register-btn').addEventListener('click', () => {
      state.authTab = 'register';
      ui.renderAuthTabs();
    });
    document.getElementById('toggle-pw-btn').addEventListener('click', () => {
      const input = document.getElementById('auth-password');
      input.type = input.type === 'password' ? 'text' : 'password';
    });
    document.getElementById('auth-form').addEventListener('submit', handleAuthSubmit);

    document.getElementById('auth-base-url').addEventListener('input', (e) => {
      state.baseUrl = e.target.value.trim();
      document.getElementById('settings-base-url').value = state.baseUrl;
      utils.storage.set(CONFIG.STORAGE_KEYS.BASE_URL, state.baseUrl);
    });

    document.getElementById('save-url-btn').addEventListener('click', async () => {
      state.baseUrl = document.getElementById('settings-base-url').value.trim();
      document.getElementById('auth-base-url').value = state.baseUrl;
      utils.storage.set(CONFIG.STORAGE_KEYS.BASE_URL, state.baseUrl);
      utils.showToast('Đã lưu Base URL', 'success');
      if (state.token && state.baseUrl) {
        await handleSearchByName(null);
      }
    });

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        ui.renderNavTabs();
      });
    });

    document.getElementById('employee-form').addEventListener('submit', handleAddEmployee);
    document.getElementById('search-name-form').addEventListener('submit', handleSearchByName);
    document.getElementById('refresh-emp-btn').addEventListener('click', () => handleSearchByName(null));
    document.getElementById('lookup-id-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = Number(document.getElementById('lookup-id-input').value);
      handleLookupById(id);
    });
    document.getElementById('delete-all-btn').addEventListener('click', handleDeleteEmployees);
    document.getElementById('department-form').addEventListener('submit', handleAddDepartment);

    document.getElementById('copy-token-btn').addEventListener('click', () => {
      if (state.token) utils.copyText(state.token);
    });

    document.getElementById('apply-jwt-btn').addEventListener('click', async () => {
      const raw = document.getElementById('raw-jwt-input').value.trim();
      if (!raw) {
        utils.showToast('Token không được để trống', 'warning');
        return;
      }
      state.token = raw;
      const decoded = utils.decodeJwt(raw);
      state.userEmail = (decoded.payload && (decoded.payload.email || decoded.payload.sub)) || 'Custom Token';
      utils.storage.set(CONFIG.STORAGE_KEYS.JWT_TOKEN, state.token);
      utils.storage.set(CONFIG.STORAGE_KEYS.JWT_EMAIL, state.userEmail);
      ui.renderJwtPanel();
      ui.renderAuthHeader(handleLogout);
      utils.showToast('Đã cập nhật JWT Bearer Token', 'success');
      if (state.baseUrl) await handleSearchByName(null);
    });

    document.getElementById('clear-log-btn').addEventListener('click', () => {
      state.logs = [];
      ui.renderLogs();
    });

    document.getElementById('confirm-cancel-btn').addEventListener('click', ui.closeConfirm);
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      const fn = state.pendingConfirmFn;
      ui.closeConfirm();
      if (typeof fn === 'function') fn();
    });

    document.getElementById('detail-close-btn').addEventListener('click', () => {
      document.getElementById('detail-modal').classList.add('hidden');
    });
    document.getElementById('detail-done-btn').addEventListener('click', () => {
      document.getElementById('detail-modal').classList.add('hidden');
    });
  }

  async function init() {
    bindEvents();
    ui.renderAuthTabs();
    ui.renderNavTabs();
    renderView();
    if (window.lucide) window.lucide.createIcons();
    if (state.token && state.baseUrl) {
      await handleSearchByName(null);
    }
  }

  init();
})();
