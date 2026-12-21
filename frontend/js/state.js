(function () {
  'use strict';

  window.App = window.App || {};
  const { CONFIG, utils } = window.App;

  window.App.state = {
    baseUrl: utils.storage.get(CONFIG.STORAGE_KEYS.BASE_URL, CONFIG.DEFAULT_BASE_URL),
    authTab: 'login',
    activeTab: 'employees',
    token: utils.storage.get(CONFIG.STORAGE_KEYS.JWT_TOKEN, null),
    userEmail: utils.storage.get(CONFIG.STORAGE_KEYS.JWT_EMAIL, null),
    departments: utils.storage.get(CONFIG.STORAGE_KEYS.CREATED_DEPTS, []),
    employees: [],
    filterName: '',
    logs: [],
    pendingConfirmFn: null
  };

  window.App.getDeptName = function getDeptName(id) {
    const d = window.App.state.departments.find((item) => Number(item.id) === Number(id));
    return d ? d.name : `Phòng #${id}`;
  };
})();
