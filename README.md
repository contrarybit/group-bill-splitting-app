<<<<<<< HEAD
# Chia Tiền

Ứng dụng chia bill dùng thử trên iPhone, Android và web. Dữ liệu được lưu cục bộ trên thiết bị/trình duyệt; không đồng bộ lên máy chủ. Chỉ dùng dữ liệu giả khi thử nghiệm, không nhập STK hoặc thông tin ngân hàng thật.

Store cục bộ sử dụng tiền tố `@chiabill/` cho thành viên, cài đặt, bill nháp và lịch sử.

## Chạy web trong môi trường phát triển

Yêu cầu Node.js và npm:

```bash
npm ci
npx expo start --web
```

Mở URL được Expo CLI in ra. Trình duyệt web dùng `localStorage` để lưu thành viên, cài đặt, bill nháp và lịch sử trên thiết bị hiện tại.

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
=======
# group-bill-splitting-app
Bill-splitting app for friend groups (Vietnamese UI): itemized split, VAT/service charge, settle-up. Expo + React Native.
>>>>>>> 3858ddd76e032ca708030a2c0e160e4fc0e06639
