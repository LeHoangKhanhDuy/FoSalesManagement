# Phân quyền theo gói dịch vụ

Super Admin mở **Gói dịch vụ**, chọn **Thêm gói** hoặc **Chỉnh sửa** từ menu ba chấm. Thay đổi áp dụng cho mọi công ty đang sử dụng gói. Muốn cấu hình riêng cho một công ty, hãy tạo gói riêng và chọn gói đó khi đăng ký hoặc gia hạn.

## Quyền sử dụng

- Quyền hiệu lực là phần giao giữa quyền vai trò và tính năng gói. Bật tính năng không cấp thêm quyền quản lý cho nhân viên.
- Phải giữ ít nhất một phương thức thanh toán. Tắt cả chuyển khoản và ví điện tử sẽ ẩn cấu hình nhận tiền QR. Màn hình khách hàng có công tắc riêng. Các webhook đối soát đơn cũ vẫn hoạt động.
- Giao hàng gồm bản đồ và tài xế. Khuyến mãi gồm voucher và giảm giá tự động. Thành viên gồm phân hạng, ưu đãi và điểm. Gợi ý nhập hàng chỉ dùng khi bật đặt hàng.
- Nên kết thúc các ca và đơn đang giao trước khi tắt phân hệ tương ứng. Tắt phân hệ sẽ chặn cả API thao tác của phân hệ đó.
- Xuất Excel chạy trên trình duyệt. Tắt nút xuất không thu hồi quyền đọc dữ liệu gốc. Công tắc AI chỉ điều khiển mục hiện có trên giao diện.
- BE kiểm tra quyền trên từng yêu cầu. FE cập nhật khi đăng nhập, tải lại, quay lại cửa sổ, khi API báo chặn và định kỳ 2 phút khi trang hiện trên màn hình.

## Giới hạn

Để trống để không giới hạn. Nhập 0 để ngừng tạo mới. Hạ giới hạn không xóa dữ liệu hiện tại. Hạn mức tính riêng cho từng công ty, cộng tất cả chi nhánh.

| Tài nguyên | Cách tính |
| --- | --- |
| Cửa hàng | Mọi cửa hàng, gồm cả cửa hàng tạm khóa |
| Nhân sự | Tài khoản quản lý và nhân viên, gồm tài khoản tạm khóa. Tạo cửa hàng kèm quản lý cần đủ cả hai hạn mức |
| Sản phẩm | Sản phẩm chưa xóa, tính một lần cho cả công ty |
| Đơn hàng | Đơn POS và giao hàng đã tạo trong tháng theo UTC+7, gồm đơn chờ thanh toán và đơn đã hủy. Không tính bản nháp chưa sinh đơn |

## Triển khai

1. Sao lưu PostgreSQL. Chạy `npx prisma migrate deploy` từ BE với cấu hình của môi trường đích. Migration `20270103000000_plan_features` cập nhật bảng gói dùng chung. Gói cũ mặc định giữ nguyên quyền, không giới hạn tài nguyên.
2. Tạo Prisma Client trong bước build BE bằng `npm run prisma:generate`, build và khởi động lại API. Trên Windows, nếu gặp EPERM khi thay DLL, dừng tiến trình BE local đang dùng DLL trước khi generate lại.
3. Build FE bằng `npm run build` và triển khai sau BE.
4. Dùng gói thử, tắt Giao hàng, đặt giới hạn sản phẩm bằng 0. Kiểm tra menu, đường dẫn trực tiếp và thao tác thêm sản phẩm. Đổi lại gói và kiểm tra quyền được khôi phục.
