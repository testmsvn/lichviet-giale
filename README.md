# Phùng tộc gia phả

Frontend sao chép từ tài nguyên công khai của lichvietvn.com, kèm backend mới cho OAuth Google/Zalo và đồng bộ sổ giỗ, gia phả giữa thiết bị. Đây không phải mã backend gốc của website.

## Gia Tiên mới

Mục Gia Tiên được tích hợp từ [giaphagithubpage](https://github.com/testmsvn/giaphagithubpage), dùng Google Sheets/Drive qua Apps Script và quản trị bằng PIN. Giao diện Google/Zalo và mời cà phê đã được gỡ. Xem [hướng dẫn cập nhật Apps Script](docs/gia-tien-apps-script.md); backend Node bên dưới là phần lưu trữ cũ.

## GitHub Pages

Đã có bản build tĩnh và workflow tự triển khai. Trong repository GitHub, chọn **Settings → Pages → Source: GitHub Actions**, rồi push lên `main` hoặc `master`.

```sh
npm run build:pages
npm run test:pages
```

Đầu ra `dist-pages/` hỗ trợ đường dẫn repository, tải trực tiếp chuyên mục và offline. Mục Gia Tiên mới kết nối dữ liệu dùng chung qua Apps Script; dữ liệu Gia Tiên cũ trên thiết bị được dọn khi mở bản mới theo yêu cầu của chủ ứng dụng. Xem [hướng dẫn GitHub Pages](docs/github-pages.md).

## Chạy local

Cần Node >= 22.13.

```sh
npm ci
npm run setup
npm run dev
```

Mở http://localhost:5173. Lệnh setup tạo `.env` và khóa ngẫu nhiên, không ghi đè cấu hình đã có. API chạy ở cổng 3001, dữ liệu trong `var/lichviet.sqlite`.

**Chưa có thông tin ứng dụng Google/Zalo nên đăng nhập thật chưa được bật.** Điền OAuth credentials và callback theo [hướng dẫn backend](docs/backend.md). Không dùng App ID/secret của website gốc.

## Có gì

- Frontend lịch âm dương, tử vi, văn khấn, phong tục, phong thủy và các tiện ích gốc được giữ từ bundle công khai.
- Backend xác thực Google/Zalo, phiên đăng nhập, liên kết hai tài khoản vào cùng sổ, gộp sổ có xác nhận.
- Sổ giỗ và gia phả bền vững trong SQLite; chia sẻ quyền xem, thành viên và duyệt yêu cầu nhánh.
- Đồng bộ nhiều thiết bị có revision; gộp thay đổi độc lập, cảnh báo xung đột, giữ thay đổi khi offline và gửi lại khi có mạng.
- Service worker hỗ trợ tra cứu offline sau khi cache thành công. Thời tiết và OAuth cần mạng; GPS/cảm biến cần thiết bị/quyền phù hợp.

## Google Sheets và Drive

Backend có thể đồng bộ cây gia phả vào một Google Sheet chung và ảnh thành viên vào Google Drive. Cần tạo OAuth Client, Sheet và thư mục Drive rồi cấp quyền cho tài khoản dùng chung. Các tác vụ đang chờ được giữ trong SQLite và gửi lại sau khi kết nối.

Chi tiết cấu hình và phạm vi đồng bộ trong [hướng dẫn Google storage](docs/google-storage.md).

## Build, kiểm tra, sao lưu

```sh
npm run build
npm start
npx playwright install chromium
npm test
npm run backup
```

Production dùng Node phục vụ `dist/` và API sau reverse proxy HTTPS. `dist/` riêng vẫn có các tiện ích frontend nhưng cần backend để đăng nhập/đồng bộ. Xem [thiết kế, hợp đồng API và triển khai](docs/backend.md).

Test backend và trình duyệt dùng OAuth giả lập riêng, không phải xác nhận Google/Zalo production đã hoạt động. Các luồng OA/ZNS nhắc giỗ, push từ server, native bridge và magic-link khác trình duyệt chưa triển khai.

## Cấu trúc

- `server/`: auth, API, SQLite, gộp phiên bản.
- `public/assets/`, `public/data/`: frontend đã biên dịch và dữ liệu công khai, không phải source React/TypeScript gốc.
- `public/local-runtime.js`: kết nối frontend tới API thật, hàng đợi và UI xung đột.
- `scripts/mirror.py`, `scripts/mirror-manifest.json`: nguồn tài nguyên tải về và kết quả tải.
- `scripts/localize.py`, `scripts/connect-backend.mjs`: chỉnh kết nối backend/link chia sẻ/logout của bundle.
- `tests/`: kiểm thử quyền, OAuth, nhiều thiết bị, offline và các trang.

Dữ liệu và tài sản giao diện gốc vẫn thuộc chủ sở hữu tương ứng. Mã frontend gốc còn một số nội dung/liên kết quảng bá ứng dụng của tác giả. Không tải được mã nguồn máy chủ riêng của website.
