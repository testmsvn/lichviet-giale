# Lưu gia phả vào Google Sheets và Google Drive

Một tài khoản Google dùng chung sở hữu Sheet và thư mục Drive. Backend lưu dữ liệu ứng dụng trong SQLite và đồng bộ các phiên bản cây gia phả mới sang Google. Ảnh thành viên được tải riêng lên Drive, còn Sheet lưu ID ảnh và dữ liệu thành viên.

## Chuẩn bị tài khoản và OAuth Client

1. Đăng nhập tài khoản Google dùng chung. Tạo một Google Sheet mới và một thư mục Google Drive dành cho ứng dụng. Sao chép ID nằm sau `/d/` trong URL Sheet và ID sau `/folders/` trong URL thư mục.
2. Trong [Google Cloud Console](https://console.cloud.google.com/), tạo project và bật **Google Sheets API** cùng **Google Drive API**.
3. Cấu hình **OAuth consent screen / Google Auth Platform**, chọn loại người dùng phù hợp. Khi ứng dụng còn ở chế độ Testing, thêm chính tài khoản Google dùng chung vào danh sách test users.
4. Tạo OAuth Client ID loại **Web application**. Thêm `http://localhost:8765/oauth/callback` vào **Authorized redirect URIs**. Nếu dùng cùng client cho đăng nhập web, thêm cả callback của backend được hướng dẫn trong [backend.md](backend.md).
5. Trong `.env` trên máy chạy backend, cấu hình các biến sau. File `.env` và `var/` đã được Git bỏ qua.

```dotenv
GOOGLE_STORAGE_CLIENT_ID=client-id-cua-ban
GOOGLE_STORAGE_CLIENT_SECRET=client-secret-cua-ban
GOOGLE_SPREADSHEET_ID=id-cua-sheet
GOOGLE_DRIVE_FOLDER_ID=id-cua-thu-muc-drive
GOOGLE_SHEET_NAME=GiaPha
GOOGLE_STORAGE_TOKEN_FILE=var/google-storage-token.json
```

Có thể dùng `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` đã cấu hình cho backend thay cho hai biến `GOOGLE_STORAGE_CLIENT_*`. Chỉ cấp và lưu secret trên máy chủ hoặc secret manager, không đưa vào GitHub Pages hay mã frontend.

6. Chạy `npm run google:authorize`. Mở URL được in ra trên máy đang chạy lệnh, đăng nhập bằng tài khoản Google dùng chung và chấp thuận quyền. Lệnh tạo `var/google-storage-token.json` với quyền truy cập chỉ cho chủ file. Nếu backend ở máy chủ từ xa, có thể dùng SSH port forwarding cho cổng 8765 rồi mở URL trên máy cá nhân.
7. Khởi động lại backend. Tạo hoặc sửa cây gia phả trong bản ứng dụng kết nối backend. Các bản ghi đang chờ được gửi lên Google tự động.

Ứng dụng yêu cầu quyền `spreadsheets` để ghi Sheet và quyền `drive` để tải ảnh vào thư mục đã chỉ định. Google có thể yêu cầu xác minh OAuth khi mở ứng dụng cho người dùng ngoài danh sách thử nghiệm. Thiết lập quyền chia sẻ Sheet và thư mục Drive theo những người được phép xem dữ liệu.

Ngoài file token, có thể cấu hình `GOOGLE_STORAGE_REFRESH_TOKEN` trực tiếp trong secret manager. Giá trị trong biến này được ưu tiên. Đừng gửi client secret hoặc refresh token qua chat.

## Cấu trúc dữ liệu

Backend tự tạo tab `GiaPha` nếu chưa tồn tại. Dùng tab riêng cho ứng dụng, không sửa tên cột hoặc di chuyển/xóa các dòng đã được ứng dụng ghi. Nếu tab đã tồn tại với header khác, backend dừng đồng bộ để tránh ghi đè dữ liệu.

Mỗi lần cây thay đổi, Sheet có các dòng phiên bản gồm:

- Một hoặc nhiều dòng `book:snapshot` hoặc `clan:snapshot` chứa JSON đầy đủ của cây. JSON dài được chia thành các phần theo cột `Phan`.
- Một hoặc nhiều dòng `book:member` hoặc `clan:member` cho từng thành viên, có ID, tên, quan hệ, giới tính, năm sinh, ID ảnh Drive và JSON thành viên.
- Cột `MaBanGhi` và `PhienBan` nhận diện bản ghi và phiên bản. Để xem bản mới nhất, chọn phiên bản lớn nhất của từng `MaBanGhi`.

Ảnh đại diện nhúng trong cây được nhận dạng theo nội dung, tải lên thư mục Drive dưới tên theo SHA-256 và không tạo lại khi đã có cùng ảnh. Ô JSON trên Sheet tham chiếu ảnh bằng `drive://ID`. Ảnh giữ quyền truy cập của tài khoản/thư mục Drive. Frontend hiện tại vẫn hiển thị ảnh từ bản dữ liệu đang dùng trên thiết bị hoặc backend.

Tab Sheet lưu lịch sử các phiên bản. Nếu xóa một sổ gia đình trong backend, các dòng Sheet do sổ đó tạo sẽ được xóa qua hàng đợi khi Google kết nối lại. Ảnh trên Drive được giữ vì một ảnh có thể được nhiều cây sử dụng. Dòng lịch sử của một cây đã xuất bản có thể vẫn chứa thông tin thành viên từng tồn tại ở phiên bản cũ.

## Đồng bộ và khôi phục

- Khi backend chưa có đủ cấu hình hoặc Google tạm lỗi, dữ liệu vẫn được lưu trong SQLite và tác vụ chờ trong cùng cơ sở dữ liệu. Backend thử lại tự động sau khi cấu hình và khởi động lại. Mỗi lần thử dùng lại vùng Sheet đã cấp để tránh ghi trùng khi kết nối gián đoạn.
- Tác vụ của các cây khác vẫn được xử lý nếu một cây có dữ liệu ảnh lỗi. Trạng thái đồng bộ `pending` hoặc `retrying` và lỗi Google rút gọn được trả trong `googleStorage` của API dành cho chủ sổ/cây.
- SQLite vẫn là dữ liệu vận hành cho đăng nhập, quyền, phiên bản và hàng đợi. Sheet và Drive lưu bản sao dữ liệu gia phả, nhưng hiện chưa có chức năng tự khôi phục lại backend từ Sheet. Sao lưu SQLite bằng `npm run backup` và giữ token an toàn.
- Dùng một instance backend với SQLite và ổ đĩa bền vững. Nếu thay Sheet hoặc thư mục Drive sau khi đã đồng bộ, các tác vụ cũ được giữ để tránh xóa/ghi nhầm đích. Cần xử lý hoặc hoàn tất chúng với cấu hình cũ trước khi chuyển.
- Ảnh PNG, JPEG, WebP, GIF tối đa 5 MB/ảnh được hỗ trợ. Payload backend tối đa 16 MB mỗi lần lưu.

## GitHub Pages

Bản tại `https://testmsvn.github.io/lichviet-giale/` hiện là website tĩnh. Cây và ảnh tạo ở đó vẫn nằm trong bộ nhớ trình duyệt và không tự gửi đến backend hoặc Google. Để dùng lưu trữ Google cần triển khai backend Node có HTTPS, cấu hình OAuth ở trên, sau đó dùng bản ứng dụng được backend phục vụ. Xem [github-pages.md](github-pages.md) và [backend.md](backend.md).

Việc kết nối tài khoản Google thật chỉ hoàn tất sau khi có OAuth Client, Sheet, thư mục Drive và quyền do chủ tài khoản cấp. Các bài kiểm thử tự động dùng Google API mô phỏng.
