(function () {
  'use strict';

  window.App = window.App || {};

  window.App.CONFIG = {
    // Điền URL backend ASP.NET Core của bạn tại đây (ví dụ: 'https://localhost:7001')
    // hoặc nhập trực tiếp trên giao diện đăng nhập / tab JWT & API Log.
    DEFAULT_BASE_URL: 'http://localhost:8080',
    STORAGE_KEYS: {
      BASE_URL: 'api_base_url',
      JWT_TOKEN: 'jwt_token',
      JWT_EMAIL: 'jwt_email',
      CREATED_DEPTS: 'created_departments'
    },
    ENDPOINTS: {
      REGISTER: '/api/auth/register',
      LOGIN: '/api/auth/login',
      DEPARTMENTS: '/api/departments',
      EMPLOYEES: '/api/v1/employees'
    },
    MAX_LOGS: 25
  };
})();
