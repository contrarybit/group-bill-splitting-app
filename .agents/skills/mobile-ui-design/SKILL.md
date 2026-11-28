---
name: mobile-ui-design
description: Thiết kế giao diện ứng dụng di động (React Native / NativeWind) hiện đại, chuẩn Fintech/Consumer App, thao tác một tay. Kích hoạt khi tạo mới hoặc chỉnh sửa màn hình, component UI.
---

# Nguyên tắc thiết kế Mobile UI/UX (Tối ưu cho App Chia Tiền)

1. **Hệ thống màu sắc (Color Palette):**
   - Nền chính (Background): Trắng xám nhẹ `#F8FAFC` (Slate-50) để dịu mắt và làm nổi bật các thẻ nội dung.
   - Thẻ nội dung (Card): Trắng tinh `#FFFFFF`, bo góc lớn (`rounded-2xl`), viền mảnh `#E2E8F0` (Slate-200) hoặc đổ bóng nhẹ (`shadow-sm`).
   - Màu nhấn chính (Primary): Xanh ngọc lục bảo `#059669` (Emerald-600) hoặc Xanh dương `#2563EB` (Blue-600) cho các nút hành động chính (Thanh toán, Chia tiền).
   - Chữ chính: `#0F172A` (Slate-900); Chữ phụ/ghi chú: `#64748B` (Slate-500).

2. **Phân cấp thị giác & Số liệu tiền tệ:**
   - Số tiền tổng và số tiền từng người phải trả luôn dùng font đậm (`font-bold`), kích thước lớn (`text-2xl` hoặc `text-3xl`), căn phải hoặc nổi bật trong card riêng.
   - Dùng định dạng dấu chấm phân cách hàng nghìn chuẩn Việt Nam (ví dụ: `125.000đ`) và thuộc tính `tabular-nums` để các cột số thẳng hàng.

3. **Trải nghiệm thao tác một tay (Thumb-friendly):**
   - Các nút hành động quan trọng nhất ("Thêm món", "Tính tiền", "Copy số tài khoản") luôn đặt ở nửa dưới màn hình hoặc ghim cố định ở đáy màn hình (`bottom bar`) với chiều cao tối thiểu `48px` (`h-12`).
   - Khoảng cách giữa các phần tử chạm tối thiểu `8px` (`gap-2` hoặc `gap-3`) để tránh bấm nhầm.

4. **Phản hồi & Trạng thái trống (Empty States):**
   - Khi chưa có món ăn hoặc chưa có thành viên, hiển thị icon minh họa nhẹ nhàng + dòng hướng dẫn ngắn gọn + nút bấm hành động ngay giữa màn hình thay vì để màn hình trắng trơn.
   - Khi bấm nút "Copy", luôn đổi trạng thái nút sang màu xanh lá kèm chữ "Đã copy!" trong 2 giây.