# Chạy trên GitHub Pages

GitHub Pages phục vụ bản tĩnh trong `dist-pages/`. Không đưa Node.js, SQLite, `.env`, OAuth secret hay dữ liệu riêng lên Pages. Bản backend hiện có vẫn được giữ nguyên để triển khai riêng khi cần.

## Đưa lên GitHub

1. Đưa dự án vào repository GitHub, dùng nhánh `main` hoặc `master`.
2. Mở **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Push mã lên nhánh chính, hoặc mở **Actions → Deploy GitHub Pages → Run workflow**.
4. Chờ workflow thành công; URL website xuất hiện trong bước deployment và Settings → Pages.

Workflow `.github/workflows/pages.yml` tự lấy đường dẫn gốc từ `actions/configure-pages`. Do đó cả project site (`https://USERNAME.github.io/REPOSITORY/`), user site (`https://USERNAME.github.io/`) và tên miền riêng đều có base path đúng. Không cần sửa tên repository trong mã frontend.

Repository: https://github.com/testmsvn/lichviet-giale. Theo dõi triển khai tại tab Actions; địa chỉ Pages dự kiến là https://testmsvn.github.io/lichviet-giale/.

## Build thủ công

```sh
npm ci
npm run build:pages
```

Mặc định base là `/lichviet-giale/`, đầu ra là `dist-pages/`. Nếu repository có tên khác:

```sh
PAGES_BASE_PATH=/ten-repository/ npm run build:pages
```

Với user site hoặc tên miền riêng:

```sh
PAGES_BASE_PATH=/ npm run build:pages
```

Chỉ xuất bản **nội dung `dist-pages/`**. Không dùng `dist/` từ `npm run build`: đó là bản phục vụ bởi Node backend ở root.

## Tính năng

- Giữ các tiện ích frontend: lịch, đổi âm dương, tử vi, văn khấn, phong tục, phong thủy, sổ giỗ và gia phả trên thiết bị.
- Các dữ liệu cá nhân vẫn dùng bộ nhớ trình duyệt và chức năng nhập/xuất tệp gốc. Dữ liệu không tự chuyển giữa origin của Pages và origin backend. Nên xuất bản sao lưu trước khi đổi tên miền hoặc xóa dữ liệu trình duyệt.
- Thời tiết cần mạng; cảm biến/GPS phụ thuộc quyền và thiết bị.
- PWA có manifest, icon, service worker và cache theo base path của từng repository. Tra cứu offline hoạt động sau khi tải cache thành công. Cache dự án này không xóa cache của dự án Pages khác trên cùng origin.
- Build tạo thư mục HTML cho các route tĩnh đã biết, nên tải trực tiếp/reload các chuyên mục không cần server rewrite. `404.html` tải app cho route động khác; với route đó GitHub vẫn trả HTTP 404 dù giao diện hoạt động.
- OAuth và cloud API không được giả lập thành công. Nút đăng nhập mở trang giải thích chế độ tĩnh. Không có request ghi dữ liệu gửi tới API của website gốc.

## Tùy chọn bản có backend

Nếu sau này có một bản ứng dụng Node đã triển khai HTTPS, trong **Settings → Secrets and variables → Actions → Variables**, thêm:

```text
CLOUD_APP_URL=https://lichviet-cua-ban.example
```

Giá trị phải là origin HTTPS, không kèm path, query hoặc thông tin đăng nhập. Build sẽ thêm nút mở bản ứng dụng đó tại trang **Tài khoản và đồng bộ**. Có thể đặt biến này khi build thủ công.

Đây là liên kết sang ứng dụng đầy đủ, **không phải cấu hình CORS để đăng nhập ngay trong Pages**. Tại ứng dụng đó, OAuth callback, cookie và API cùng origin như thiết kế backend; không phụ thuộc third-party cookie của trình duyệt. Người dùng xuất/nhập sao lưu để chuyển dữ liệu cục bộ giữa hai nơi. Chưa có backend thì để trống biến này.

Không đặt `GOOGLE_CLIENT_SECRET`, `ZALO_APP_SECRET` hoặc `APP_SECRET` vào biến build frontend. Chúng chỉ thuộc môi trường backend riêng; xem [backend.md](backend.md).

## Kiểm tra

```sh
npx playwright install chromium
npm run test:pages
```

Bài kiểm tra dựng hai bản tại `/lichviet-giale/` và `/`, chạy trên HTTP server chỉ phục vụ file tĩnh, kiểm tra các route, module tải chậm, dữ liệu, PWA/offline, dữ liệu cục bộ và luồng đăng nhập tĩnh. Backend test và bản build Node cũ vẫn có thể chạy bằng `npm test` / `npm run build`.
