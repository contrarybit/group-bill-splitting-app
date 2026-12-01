# rules.md — Quy tắc code (Expo / React Native / TypeScript)

> Đọc toàn bộ file này TRƯỚC khi viết bất kỳ dòng code nào. Mâu thuẫn với SPEC.md → hỏi lại, không tự quyết.

## 0. Nguyên tắc chung
- Ngôn ngữ UI: **tiếng Việt**. Mọi chuỗi hiển thị nằm trong `src/constants/strings.ts`, không hardcode trong component.
- Code, tên biến, comment: tiếng Anh. Riêng comment giải thích nghiệp vụ tiền tệ có thể dùng tiếng Việt.
- 100% offline. KHÔNG thêm backend, analytics, hoặc thư viện gọi mạng.
- Mục tiêu UX: **một tay, tại bàn ăn, ánh sáng yếu** → thao tác chính phải làm được ≤ 3 chạm.
- Không thêm dependency ngoài danh sách ở mục 1 nếu chưa có lý do ghi trong PR/commit.

## 1. Stack & cài đặt
| Mục đích | Thư viện |
|---|---|
| Framework | Expo (SDK mới nhất) + Expo Router |
| Ngôn ngữ | TypeScript `strict: true` |
| Styling | NativeWind (xem docs hiện hành để chọn cặp phiên bản NativeWind ↔ Tailwind tương thích) |
| Icon | `lucide-react-native` (+ `react-native-svg`) |
| Lưu trữ | `@react-native-async-storage/async-storage` |
| State | `zustand` + middleware `persist` |
| Clipboard | `expo-clipboard` |
| Haptics | `expo-haptics` |
| Safe area | `react-native-safe-area-context` |
| Test | `jest-expo`, `@testing-library/react-native` |

- LUÔN cài bằng `npx expo install <pkg>` để đúng phiên bản theo SDK.
- Chạy được trong **Expo Go** (không dùng native module tuỳ biến) cho tới Phase 4.
- Path alias: `@/*` → `src/*` (cấu hình trong `tsconfig.json`).

## 2. TypeScript
- `strict`, `noUncheckedIndexedAccess: true`. Cấm `any`; dùng `unknown` + type guard.
- Dùng `interface` cho object model, `type` cho union.
- ID: `string` sinh bằng helper `newId()` (không phụ thuộc lib ngoài, ví dụ timestamp + random base36).
- Mỗi file ≤ ~250 dòng. Component > 150 dòng → tách.
- Hàm thuần (pure) cho mọi logic nghiệp vụ; component chỉ render + gọi hàm.

## 3. Cấu trúc & Expo Router
- Route nằm trong `app/`; mọi thứ khác nằm trong `src/`.
- `app/_layout.tsx` bọc: `SafeAreaProvider` → `GestureHandlerRootView` (nếu cần) → hydration gate → `Stack`.
- Luồng tạo bill dùng `Stack` (có thể `presentation: 'modal'` hoặc full screen), không nhồi vào Tabs.
- Điều hướng bằng `router.push/replace/back` và `<Link>`; typed routes bật sẵn (`experiments.typedRoutes`).
- Không truyền object lớn qua route params. Dùng store (draft bill), params chỉ chứa `id`.

## 4. SafeArea (tai thỏ / Dynamic Island / Android edge-to-edge)
1. Chỉ dùng `SafeAreaView`/`useSafeAreaInsets` từ **`react-native-safe-area-context`**. CẤM dùng `SafeAreaView` của `react-native` (deprecated, sai trên Android).
2. Dùng component bọc chung `src/components/ui/Screen.tsx`:
   - Props: `edges` (mặc định `['top']` nếu màn có header tuỳ biến, `[]` nếu dùng header của Stack/Tabs), `scroll?: boolean`, `footer?: ReactNode`.
   - Không màn hình nào tự bọc SafeArea riêng.
3. **Thanh hành động dính đáy** (CTA "Tiếp tục", "Chia sẻ"): padding-bottom = `Math.max(insets.bottom, 12)`. Không dùng `paddingBottom` cố định.
4. Android 15+ bật edge-to-edge → status bar và thanh điều hướng đều vẽ đè nội dung; phải áp inset cả hai nền tảng, không chỉ iOS.
5. `StatusBar` từ `expo-status-bar` (style `auto`), nền trang phủ kín dưới status bar.
6. Màn hình landscape không hỗ trợ: khoá portrait trong `app.json` (`"orientation": "portrait"`).
7. Cần test tay: iPhone có Dynamic Island, iPhone SE (không tai thỏ), Android gesture nav + Android 3-button nav.

## 5. Bàn phím che input
1. Mọi màn hình có input dùng `Screen` (đã bọc `KeyboardAvoidingView`):
   ```tsx
   <KeyboardAvoidingView
     style={{ flex: 1 }}
     behavior="padding"            // dùng 'padding' cho CẢ iOS và Android (edge-to-edge)
     keyboardVerticalOffset={headerHeight}  // từ useHeaderHeight() nếu có header native
   >
   ```
2. Danh sách nhập liệu dùng `ScrollView`/`FlatList` với:
   `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="interactive"` (iOS) / `"on-drag"` (Android), `automaticallyAdjustKeyboardInsets` (iOS).
3. Thanh CTA dính đáy phải nằm **bên trong** KeyboardAvoidingView để nổi lên trên bàn phím.
4. Nhập món liên tiếp (`items.tsx`, tên → giá → món kế tiếp): ô tên dùng `returnKeyType="next"`, `blurOnSubmit={false}`, dùng `ref` chuyển focus sang ô giá. Ô giá dùng bàn phím hệ thống (`inputMode="numeric"`) kèm thanh phím tắt phía trên bàn phím gồm `"000"`, `"k"`, `"Tiếp"` (nằm trong `KeyboardAvoidingView`); **không** dựa vào `returnKeyType` ở ô giá vì bàn phím số iOS không có phím Return. Bấm `"Tiếp"` để thêm/chuyển món → `scrollToEnd` + focus ô tên của dòng mới. Màn `equal.tsx` dùng `NumPad` tuỳ biến (`000`, `k`, xoá).
5. Ô nhập tiền dùng bàn phím hệ thống: `inputMode="numeric"`, `selectTextOnFocus`. Ô tên: `autoCapitalize="words"`, `autoCorrect={false}`.
6. Nếu `KeyboardAvoidingView` vẫn lỗi trên một thiết bị Android cụ thể, ghi chú vào `TASKS.md` mục "Known issues" — chỉ cân nhắc `react-native-keyboard-controller` khi có lý do rõ ràng.

## 6. Tiền VNĐ — QUY TẮC SỐ HỌC (quan trọng nhất)
1. VNĐ không có phần thập phân → mọi số tiền là **số nguyên** (`Money = number`, integer ≥ 0). Giới hạn tối đa mỗi khoản: `999_999_999`.
2. **CẤM** `parseFloat`, `toFixed`, `Math.round(a * 1.08)`, hoặc nhân với số thực cho tiền.
3. Tỷ lệ % lưu bằng **basis points** (`bp`, số nguyên): 8% = `800`, 5.5% = `550`. Chuyển từ input người dùng bằng `parsePercentToBp("5,5") → 550`.
4. Mọi phép `a * b / c` đi qua helper `mulDivFloor` / `mulDivRound` trong `src/lib/money/math.ts` (dùng `BigInt` để không tràn 2^53; Hermes hỗ trợ BigInt). Không tự viết phép chia tiền ở nơi khác.
5. Làm tròn mặc định: **half-up** trên số nguyên. Tổng các phần chia **phải đúng bằng** tổng gốc → dùng **Largest Remainder Method** (xem SPEC.md), không dùng `Math.round` từng phần rồi để lệch.
6. Thứ tự tie-break luôn xác định (theo thứ tự thành viên trong bill) → cùng input luôn ra cùng output.
7. Parse nhập liệu (`parseMoneyInput`): chấp nhận `150000`, `150.000`, `150,000`, `150k` (=150.000), `1tr`/`1m` (=1.000.000), `1tr2` (=1.200.000). Giá trị lỗi → `null`, không ném lỗi, không `NaN`.
8. Hiển thị (`formatVnd`): tự viết bằng regex chèn dấu chấm (`150.000đ`), KHÔNG phụ thuộc `Intl`/`toLocaleString` (không ổn định giữa Hermes/Android).
9. Nhập tiền nhanh một tay với phím **"000"** và **"k"**: dùng bàn phím số tuỳ biến (`NumPad`: `000`, `k`, xoá) ở `equal.tsx`, và thanh phím tắt trên bàn phím hệ thống (`000`, `k`, `Tiếp`) ở `items.tsx`.
10. Mọi hàm trong `src/lib/money` & `src/lib/split` là pure, có unit test. Test property bắt buộc: `Σ(shares) === total` với ≥ 200 input ngẫu nhiên (seed cố định).

## 7. NativeWind / UI
- Chỉ dùng `className`. `style={{}}` chỉ cho giá trị động (inset, animation).
- Màu dùng token CSS variable ngữ nghĩa trong `src/theme/` và ánh xạ qua `tailwind.config.js`; giá trị động cho icon/placeholder lấy từ `useTheme`.
- Component chỉ dùng token, không dùng `dark:` hay màu hex. Không thêm màu palette trực tiếp vào className hoặc props component.
- Theme lưu trong settings: mode `system | light | dark`, style `standard | glass | amoled | pub | paper`, accent `green | blue | orange | pink | violet`, fontScale `normal | large | xlarge`. Style không hỗ trợ mode được thay bằng standard và phải có chú thích trong Cài đặt.
- Glass: web dùng `backdrop-filter` + `-webkit-backdrop-filter`; native chỉ dùng `expo-blur` (Expo Go), không dùng SwiftUI hay native module tuỳ biến. Có ba mức blur, nền đặc dự phòng, công tắc giảm hiệu ứng và tự tôn trọng reduced-transparency/motion; chỉ blur bề mặt ngắn như header, footer, sheet và thẻ tổng kết, không blur từng hàng danh sách.
- Ảnh nền đóng gói chỉ được đăng ký khi giấy phép cho phép phân phối lại; ghi đủ credit trong `assets/backgrounds/LICENSE.md`, ảnh chưa duyệt để trong `_pending/` và không bundle. Ảnh người dùng resize cạnh dài tối đa 1280px trước khi lưu cục bộ (FileSystem native, IndexedDB web). Scrim tự tăng theo độ sáng để giữ tương phản ≥ 4.5:1.
- Font size lấy từ token động để lựa chọn fontScale áp dụng toàn app; mặc định giữ kích thước hiện hành.
- **Vùng chạm tối thiểu 48×48dp**; khoảng cách giữa 2 nút ≥ 8dp.
- Hành động chính nằm ở **nửa dưới màn hình** (thumb zone). Header chỉ để hiển thị/quay lại.
- Font size tối thiểu 16 cho input (tránh iOS tự zoom), số tiền tổng kết ≥ 24 và dùng `tabular-nums` (`fontVariant: ['tabular-nums']`) để cột số thẳng hàng.
- Phản hồi: `expo-haptics` (light) khi tick/thêm/xoá; xoá phải có **Hoàn tác** (snackbar 5s), không dùng `Alert` xác nhận cho thao tác thường xuyên.
- Lucide: truyền `color`/`size` qua props (hoặc bọc `cssInterop` theo docs NativeWind hiện hành), không phụ thuộc `className` cho màu icon nếu chưa cấu hình.
- Danh sách dài dùng `FlatList`; `keyExtractor` dùng `id`; item memo hoá (`React.memo`) khi có tick chọn.
- Trạng thái trống (empty state) và lỗi nhập liệu luôn có thông điệp tiếng Việt rõ ràng.

## 8. State & lưu trữ (AsyncStorage)
- Một store mỗi miền: `useMembersStore`, `useSettingsStore`, `useDraftBillStore`, `useHistoryStore`.
- Dùng Zustand `persist` + `createJSONStorage(() => AsyncStorage)`; key có prefix `@chiabill/` và có `version` + hàm `migrate`.
- Gate hydration: không render route đầu tiên khi `hasHydrated === false` (giữ splash).
- Draft bill được ghi (debounce ~400ms) để thoát app giữa chừng không mất dữ liệu.
- Mọi đọc/ghi bọc `try/catch`; lỗi lưu → toast, không crash.
- Lịch sử tối đa **50 bill**; bill lưu kèm **snapshot** tên thành viên + thông tin ngân hàng để xem lại đúng dù sau này sửa/xoá thành viên.
- Dữ liệu từ storage coi là không tin cậy: validate hình dạng trước khi dùng, fallback về mặc định.

## 9. Chất lượng
- Scripts bắt buộc có trong `package.json`: `lint`, `typecheck` (`tsc --noEmit`), `test`.
- ESLint (`eslint-config-expo`) + Prettier (single quote, semi, width 100).
- **Definition of Done** của mọi task: `typecheck` ✅, `lint` ✅, `test` ✅, chạy được trên iOS & Android (Expo Go hoặc dev build), không có `console.log` dư, không TODO không giải thích.
- Commit nhỏ, message dạng `feat(split): ...`, `fix(keyboard): ...`.

## 10. Cách làm việc của AI Coding Agent
1. Làm **một Phase** mỗi lượt theo `TASKS.md`, đúng thứ tự task; xong thì tick checkbox.
2. Không đổi công thức trong `SPEC.md`. Nếu thấy sai/mơ hồ → dừng, nêu vấn đề và đề xuất, chờ xác nhận.
3. Không "tiện tay" refactor/ thêm tính năng ngoài task.
4. Cuối mỗi Phase: tóm tắt đã làm gì, cách chạy/kiểm thử, và các Known issues.