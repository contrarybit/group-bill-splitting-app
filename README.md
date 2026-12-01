# Chia Tiền

Ứng dụng chia bill dùng thử trên iPhone, Android và web. Dữ liệu được lưu cục bộ trên thiết bị/trình duyệt; không đồng bộ lên máy chủ. Chỉ dùng dữ liệu giả khi thử nghiệm, không nhập STK hoặc thông tin ngân hàng thật.

Store cục bộ sử dụng tiền tố `@chiabill/` cho thành viên, cài đặt, bill nháp và lịch sử.

## Chạy web trong môi trường phát triển

Yêu cầu Node.js và npm:

```bash
npm ci
npx expo start --web
```

Mở URL được Expo CLI in ra. Trình duyệt web dùng `localStorage` để lưu thành viên, cài đặt, bill nháp và lịch sử; ảnh nền kính được lưu riêng trong IndexedDB.

Trong **Cài đặt → Giao diện → Kính**, có thể chọn gradient hoặc ảnh từ thư viện. Ảnh cá nhân được thu nhỏ trước khi lưu; dữ liệu chỉ ở trình duyệt/thiết bị hiện tại. Hiệu ứng kính dùng CSS trên web và `expo-blur` native; khi blur không khả dụng hoặc hệ thống giảm độ trong suốt, app dùng nền đục để giữ độ tương phản.

## Ghi công ảnh nền

Danh sách giấy phép ảnh nền đóng gói nằm trong [assets/backgrounds/LICENSE.md](assets/backgrounds/LICENSE.md). Ảnh cần xem xét được giữ trong `_pending/`, không đưa vào app và có lý do trong [assets/backgrounds/REVIEW.md](assets/backgrounds/REVIEW.md). Hiện chưa có ảnh đóng gói nào được duyệt; các preset gradient vẫn dùng được.

## Build và xem bản web cục bộ

```bash
npm run build:web
npx serve dist
```

Mở URL mà `serve` in ra. Export cục bộ dùng đường dẫn gốc nên tài nguyên tải được trực tiếp từ `dist`. Để kiểm tra tải lại các URL con bằng server fallback SPA:

```bash
npx serve dist --single
```

## Cài lên iPhone

1. Mở đường dẫn HTTPS của bản deploy bằng **Safari** trên iPhone.
2. Chạm **Chia sẻ** → **Thêm vào Màn hình chính** → **Thêm**.
3. Mở biểu tượng **Chia Tiền** từ Màn hình chính. Nút chia sẻ dùng share sheet nếu Safari hỗ trợ; nếu không, nội dung bill được copy để dán.

Để triển khai GitHub Pages, bật **Settings → Pages → Build and deployment → GitHub Actions**. Workflow tự dùng `/<tên-repository>` làm `EXPO_PUBLIC_BASE_URL`; hiện repo được cấu hình `/bill-splitter-app` trong `app.json`. Bản local cố ý export ở `/` để `npx serve dist` hoạt động bình thường. Workflow cũng thêm `404.html` để các route client-side tải lại được trên Pages.

## Kiểm thử

```bash
npm run typecheck
npm run lint
npm test -- --runInBand
```
