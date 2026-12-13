# Gia Tiên mới: gia phả dùng chung qua Google Apps Script

Nguồn giao diện: https://github.com/testmsvn/giaphagithubpage, commit `1784ad4a569ea77431df5914c47a9d1b7bdbbc1e`.

Mục Gia Tiên trong Lịch Việt tải bản giao diện ở `public/gia-tien/index.html`, đã đổi màu nền, chữ, nút và bố cục cho phù hợp với Lịch Việt. Có nguồn cội, danh sách thành viên, sơ đồ cây, thư viện ảnh, tra cứu xưng hô, sổ gia phả, thắp hương, yêu cầu chỉnh sửa và quản trị bằng PIN. Giao diện được đóng trong iframe cùng nguồn để CSS và các hộp thoại không ảnh hưởng lịch/văn khấn; nút **Mở rộng** mở riêng toàn trang.

## Việc chủ Google Apps Script cần làm

URL `/exec` lấy từ repo nguồn trả HTTP 404 khi kiểm tra lúc tích hợp. Chưa xác nhận được việc đọc/ghi dữ liệu thật. Cần URL deployment còn hoạt động và backend có API cho giao diện GitHub Pages.

1. Mở đúng dự án Apps Script đang gắn với Google Sheet gia phả của bạn.
2. Sao lưu mã Apps Script hiện tại. Thay nội dung **Code.gs** bằng [bản Code.gs đã chuẩn bị](../backend/apps-script/Code.gs). Giữ tệp **Index.html** đang có trong Apps Script để URL gốc tiếp tục mở được. Giao diện Lịch Việt dùng bản riêng trên GitHub nên không cần chép CSS của Lịch Việt vào Apps Script.
3. Trong **Project Settings → Script Properties**, đặt:
   - `ADMIN_PIN`: mã quản trị riêng của bạn. Không gửi mã này qua chat hoặc ghi vào repo.
   - `SHEET_ID`: ID Google Sheet đang dùng nếu script không gắn trực tiếp với Sheet. Nếu đã có thì giữ nguyên.
   - `FEEDBACK_FOLDER_ID`: ID thư mục Drive hiện có dành cho ảnh, nếu muốn dùng thư mục chỉ định. Nếu đã có thì giữ nguyên; nếu bỏ trống, mã sẽ tìm/tạo thư mục `Gia phả – Góp ý hình ảnh`.
4. Chạy hàm `capQuyenDrive` trong trình biên tập Apps Script một lần để cấp quyền Sheets/Drive nếu được yêu cầu.
5. **Deploy → Manage deployments → Edit → Version: New version → Deploy**. Web app chạy **Execute as: Me**, quyền truy cập **Anyone** để người xem dùng từ GitHub Pages. Thao tác quản trị vẫn yêu cầu PIN phía máy chủ.
6. Sao chép URL kết thúc bằng `/exec`. Nếu URL thay đổi, thay giá trị `window.GIAPHA_GAS_API_URL` trong [config.js](../public/gia-tien/config.js), rồi push lên GitHub; hoặc gửi URL đó để tôi cập nhật.
7. Mở Gia Tiên, xác nhận hiện dữ liệu dòng họ; đăng nhập bằng PIN quản trị, thêm một thành viên thử và ảnh, rồi mở trên thiết bị khác để xác nhận. Chỉ thực hiện với dữ liệu thử do bạn chọn.

## Thay đổi so với Code.gs của repo nguồn

- Giữ API `doPost` và `doGet` RPC của repo nguồn. Đây là phần cần thiết để giao diện tĩnh đọc/ghi trực tiếp, không dùng OAuth Google/Zalo.
- Ảnh chân dung **mới tải lên** được lưu thành tệp trong thư mục con **Ảnh chân dung** trên Drive; nội dung trùng nhau dùng lại tệp theo SHA-256. Sheet `Ảnh chân dung` lưu tham chiếu `drive:<file ID>`, giữ nguyên bảy cột sẵn có. Backend trả ảnh về dạng data URL nên cả giao diện Apps Script cũ vẫn hiển thị được.
- Ảnh chân dung base64 có sẵn trong Sheet vẫn đọc được; khi lưu lại thành viên có ảnh, ảnh đó được chuyển sang Drive. Không có tác vụ tự chuyển toàn bộ dữ liệu cũ.
- Ảnh góp ý và thư viện ảnh tiếp tục lưu Drive theo mã gốc. Cơ chế chia sẻ ảnh thư viện/góp ý của repo nguồn được giữ nguyên. Mã mới không tự bật chia sẻ bằng liên kết cho ảnh chân dung.
- Xóa/thay ảnh thành viên không xóa tệp Drive cũ; tránh làm mất ảnh có thể đang dùng chung.

Không cần tự sửa tên sheet hoặc sắp xếp lại cột. Dùng Google Sheet có cấu trúc của repo gia phả nguồn, đặc biệt `Thành viên Dòng họ` và `Tổng quan Dòng họ`. Các sheet phụ/cột thiếu được mã nguồn tạo khi cần. Đây không phải cấu trúc `genealogy_snapshots` của backend Node cũ.

## Dữ liệu cũ trên thiết bị

`lv_family_genealogy_v1` và `lv_anniversary_book_v1` được giữ nguyên. Nút **Sao lưu dữ liệu cũ** xuất JSON khi thiết bị có các khóa này. Tệp này là bản dự phòng định dạng cũ, **không phải** tệp nhập trực tiếp của ứng dụng gia phả mới. Không tự gộp dữ liệu cũ vào Sheet, tránh trùng người và sai quan hệ.

Nếu không kết nối được Apps Script, giao diện báo lỗi và cho thử lại, không chuyển sang chế độ cục bộ rồi báo nhầm là đã lưu dữ liệu chung. Các thao tác đọc/ghi cần mạng; GitHub Pages không chứa PIN hoặc quyền truy cập Drive của chủ sở hữu.
