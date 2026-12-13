# Backend tương thích Lịch Việt

Backend này được triển khai mới, dựa trên các request/response được thấy trong bundle frontend công khai. Không có mã máy chủ của lichvietvn.com và không truy cập dữ liệu riêng của website đó.

## Cơ sở đối chiếu

Nguồn chính: `public/assets/AncestralAnniversaryBook-HPs-H20r.js` và `public/assets/index-D-5qZYL7.js`. Đã định dạng tạm bundle để đọc luồng gọi và đối chiếu với kiểm thử; không coi JavaScript đã biên dịch là mã nguồn React gốc.

| Luồng frontend | Hợp đồng được quan sát | Backend mới |
|---|---|---|
| Google | `google-oauth/start`, callback `google_proof`, `poll`, `google-inspect`, `google-resolve` | Authorization Code + PKCE, kiểm tra JWT bằng Google JWKS, issuer/audience/expiry/nonce, proof ngắn hạn gắn với phiên |
| Zalo | `zalo-oauth/start`, callback `zalo_uid/name/avatar`, `restore-by-zalo`, `zalo-link-resolve` | Đổi code ở server, lấy ID từ Graph API; không tin `zalo_uid` do trình duyệt tự khai |
| Sổ giỗ | `family-book/save/get`, `anniversaries`, `customLabels`, `userProfile` | SQLite bền vững, quyền sở hữu theo tài khoản, lịch sử phiên bản |
| Liên kết | `open_google_only`, `merge_local_into_google`, `link_google_to_current`, `link_zalo_to_current`, `merge_two_cloud_books` | Giữ hai danh tính riêng; chỉ liên kết/gộp sau lựa chọn trên UI và quyền quản lý sổ hiện tại |
| Chia sẻ | `join/leave/remove-member`, `family/key/nhom`, `bookShortUrl` | Link quyền xem, không trả hồ sơ riêng/admin secret; thu hồi thành viên đồng thời đổi khóa chia sẻ |
| Gia phả | `giapha/publish/get/request-join/review-request` | Xuất bản, cập nhật có phiên bản, gửi và duyệt yêu cầu nhánh |
| Chuyển PWA | `pwa-handoff/save/get` | Snapshot hết hạn sau 24 giờ và chỉ đọc được khi đăng nhập cùng tài khoản |
| Logout | Frontend gốc chỉ xóa metadata trên thiết bị | Bổ sung hủy phiên server qua `/api/auth/logout` |

## Kiến trúc

```mermaid
sequenceDiagram
    participant A as Thiết bị A
    participant API as Node API
    participant OAuth as Google hoặc Zalo
    participant DB as SQLite
    participant B as Thiết bị B
    A->>API: Bắt đầu đăng nhập
    API->>OAuth: Redirect với state và PKCE
    OAuth->>API: Callback authorization code
    API->>OAuth: Đổi code, xác minh danh tính
    API->>DB: Lưu identity và session
    API-->>A: Cookie HttpOnly và callback tương thích UI
    A->>API: Lưu dữ liệu + baseRevision
    API->>DB: Gộp 3 phiên bản, commit giao dịch
    B->>API: Đăng nhập cùng identity, tải sổ
    API-->>B: Dữ liệu + revision mới
```

- Express 5, Node SQLite, cookie HttpOnly/SameSite=Lax/Secure khi dùng HTTPS.
- `records`: users, identities, sessions, books, clans, proof, OAuth state, handoff. `revisions`: lịch sử sổ và cây. `audit`: hành động quản lý, không ghi token hay payload riêng.
- Danh tính được khóa theo `(provider, subject)`, không tự gộp theo email.
- `APP_SECRET` sinh HMAC capability cho chủ sổ và link chia sẻ. Cần giữ khóa này ổn định cùng bản sao lưu DB. API ghi sổ thường ngày yêu cầu session của tài khoản sở hữu; capability sổ hiện tại chỉ hỗ trợ xác nhận liên kết khi chuyển nhà cung cấp.
- Phiên hết hạn sau 30 ngày; OAuth state/proof/poll sau 10 phút. OAuth state dùng một lần và gắn cookie bắt đầu đăng nhập. OAuth poll cũng gắn cookie trình duyệt.
- Chặn mutation từ origin khác, giới hạn body 16 MB và rate limit. Không bật CORS cho các origin tùy ý. Không ghi URL query chứa capability vào access log; reverse proxy cũng cần cấu hình tương tự.
- SQLite WAL và transaction chạy trên một máy chủ với ổ đĩa bền vững. Nhiều điện thoại/máy tính cùng dùng backend này. Không chạy nhiều container với các bản SQLite tách biệt; khi cần nhiều replica, chuyển lớp store sang PostgreSQL.

Google Sheets và Drive cho cây gia phả được cấu hình theo [google-storage.md](google-storage.md).

## Đồng bộ và xung đột

Frontend compatibility layer gửi `baseRevision`. Mỗi lần lưu có snapshot gốc, thay đổi từ thiết bị, và snapshot server hiện tại. Gộp đệ quy các thuộc tính/danh sách có ID; thay đổi độc lập được giữ, xóa không bị bản cũ làm sống lại. Nếu cùng trường bị sửa khác nhau hoặc một bên xóa một bên sửa, trả `409 SYNC_CONFLICT`; request không đổi DB.

Khi offline, giữ request trong localStorage. Khi có mạng, gửi lại với revision ban đầu. UI có tải bản thay đổi, dùng bản server, hoặc chủ động lưu phần vừa sửa từ thiết bị. Hàng đợi chưa xử lý chặn tải đè dữ liệu cùng sổ. Người dùng cần xử lý cảnh báo trước khi đổi tài khoản hoặc xóa dữ liệu trình duyệt.

Frontend gốc tải lại khi focus; adapter kích hoạt kiểm tra mỗi 20 giây khi trang đang hiển thị. Đây là đồng bộ định kỳ; không phải WebSocket. Mã gốc có khoảng tránh tải khi đang nhập/lưu nên độ trễ thực tế có thể cao hơn.

## OAuth thật

Chưa có Google/Zalo client credentials của dự án, nên chưa thể xác nhận đăng nhập qua tài khoản thật. Test suite dùng máy chủ OAuth giả lập tách biệt trong `tests/backend/helpers.mjs`, có PKCE và JWT ký RSA; production không có endpoint đăng nhập giả hoặc tài khoản mặc định.

Google:

1. Tạo project Google Cloud, cấu hình OAuth consent screen, thêm test users nếu ứng dụng còn ở chế độ testing.
2. Tạo OAuth Client ID loại **Web application**.
3. Authorized redirect URI local: `http://localhost:5173/api/google-oauth/callback`.
4. Khi triển khai: `https://TEN-MIEN/api/google-oauth/callback`. URI phải khớp tuyệt đối với `APP_ORIGIN`.
5. Điền `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` trong `.env`/secret manager. Đăng nhập người dùng dùng scope `openid email profile`. Quyền lưu ảnh Drive của tài khoản chung được cấu hình riêng trong [google-storage.md](google-storage.md).

Zalo:

1. Tạo ứng dụng tại Zalo Developers, cấu hình quyền Social API đăng nhập/lấy thông tin người dùng theo yêu cầu hiện hành của Zalo.
2. Cấu hình callback `https://TEN-MIEN/api/zalo-oauth/callback`. Nếu Zalo không nhận localhost, dùng tên miền HTTPS thử nghiệm/tunnel do bạn quản lý, đổi `APP_ORIGIN` theo URL đó, và đăng ký đúng callback.
3. Điền `ZALO_APP_ID` và `ZALO_APP_SECRET`; server gọi OAuth v4 token và Graph v2 `/me`.
4. Kiểm thử trên ứng dụng đã được Zalo cấp quyền trước khi mở cho người dùng. Không dùng App ID của website gốc; UID Zalo phụ thuộc ứng dụng.

Tài liệu nhà cung cấp: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [Zalo Developers](https://developers.zalo.me/docs/social-api/tai-lieu/xac-thuc-va-uy-quyen/lay-access-token-post-4316). Các quyền/quy trình duyệt ứng dụng thực tế phụ thuộc cấu hình của nhà cung cấp.

## Triển khai

```sh
npm ci
npm run setup
# Điền APP_ORIGIN và OAuth trong .env
npm run build
npm start
```

Local development dùng `npm run dev`: Vite cổng 5173 proxy `/api` và `/s` tới Node cổng 3001. Production dùng Node phục vụ cả `dist/` và API. Đặt reverse proxy HTTPS trước Node, giữ DB ngoài thư mục build, cấu hình `NODE_ENV=production`, `APP_ORIGIN=https://TEN-MIEN`. Chỉ đặt `TRUST_PROXY` thành địa chỉ/subnet của reverse proxy thực tế. Không dùng `TRUST_PROXY=true` khi Node còn tiếp nhận truy cập trực tiếp.

Dockerfile có build stage và chạy user `node`. Cấp env từ secret manager/`--env-file`, mount volume `/app/var` có quyền ghi cho user node. Container cần HTTPS reverse proxy và `APP_SECRET` thật. Chưa chạy build Docker trong môi trường hiện tại.

```sh
npm run backup
# Hoặc chỉ định đường dẫn:
npm run backup -- /duong-dan-an-toan/lichviet.sqlite
```

Backup dùng SQLite online backup API để có snapshot nhất quán cả khi WAL hoạt động. Sao lưu riêng `APP_SECRET` vào secret manager. Muốn phục hồi: dừng server, giữ bản DB hiện tại, thay DB bằng bản backup và loại bỏ các WAL/SHM cũ tương ứng khi server đã dừng, rồi khởi động lại. Không lưu backup trong thư mục public. Lịch sử phiên bản chứa dữ liệu cá nhân; chính sách retention và lịch sao lưu cần cấu hình theo nơi vận hành.

## Giới hạn có chủ ý

- Không có mã backend gốc để chứng minh tương đương tuyệt đối; đây là hợp đồng được suy ra từ frontend và được kiểm thử tại dự án.
- Không triển khai Zalo OA/ZNS gửi nhắc giỗ, push notification server, Google Drive, native Android/Windows bridge, hoặc magic-link đăng nhập chuyển sang một trình duyệt/app khác. Luồng mobile quick-auth trả chưa hỗ trợ và frontend chuyển sang OAuth browser chuẩn.
- Link gia phả có mã ngẫu nhiên dài đóng vai trò link quyền xem; bất kỳ ai được gửi link đều xem được cây đã xuất bản. Cần chia sẻ có chủ đích. Link sổ giỗ không trả hồ sơ cá nhân; việc chọn nhãn trên UI là bộ lọc nội dung, không phải quyền hạn độc lập cho từng nhãn.
- Sao lưu nguồn frontend có thể ghi đè bundle đã vá. Sau cập nhật cần chạy localize, connect-backend, kiểm tra marker và test lại. Không tự suy diễn API mới.
