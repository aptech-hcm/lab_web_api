# My Web API 1.0 — Frontend (HTML/CSS/JS + JWT)

Giao diện gọi **trực tiếp API thật** với xác thực **JWT Bearer Token** (không có dữ liệu mẫu, không có chế độ Demo/Live).

## Endpoints được hỗ trợ

- `POST /register` — Đăng ký tài khoản
- `POST /login` — Đăng nhập nhận JWT Bearer Token
- `POST /api/departments` — Tạo phòng ban mới
- `GET /api/v1/employees?name=...` — Lấy/tìm danh sách nhân viên
- `GET /api/v1/employees/{id}` — Xem chi tiết nhân viên theo ID
- `POST /api/v1/employees` — Thêm nhân viên mới
- `DELETE /api/v1/employees` — Gửi lệnh xóa nhân viên

## Cấu trúc thư mục

```text
my-web-api-frontend/
├── index.html          # Khung giao diện chính
├── css/
│   └── styles.css      # Font, hiệu ứng fade-in, scrollbar
├── js/
│   ├── config.js       # Cấu hình BASE_URL & danh sách endpoints
│   ├── utils.js        # Storage, JWT decode, toast, copy
│   ├── state.js        # State ứng dụng (không dữ liệu mẫu)
│   ├── api.js          # Gọi fetch() trực tiếp kèm Bearer JWT
│   ├── ui.js           # Render giao diện, modal, log request/response
│   └── app.js          # Gắn sự kiện & khởi chạy ứng dụng
└── README.md
```

## Cách chạy

1. Mở `js/config.js` điền `DEFAULT_BASE_URL` (hoặc nhập trực tiếp URL server trên giao diện).
2. Bật **CORS** trên ASP.NET Core Web API để trình duyệt được phép gọi API.
3. Mở `index.html` bằng trình duyệt hoặc **Live Server** trong VS Code.
