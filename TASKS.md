# TASKS.md — Kế hoạch 4 Phase

> Quy trình: đọc `rules.md` + `SPEC.md` → làm tuần tự từng task trong **một Phase** → tick `[x]` → chạy `typecheck && lint && test` → tóm tắt cho người dùng → CHỜ xác nhận mới sang Phase tiếp.
> Mỗi Phase kết thúc ở trạng thái **app chạy được** và **độc lập kiểm thử được**.

---

## Phase 1 — Nền móng & Lõi tính toán (không cần UI đẹp)

**Mục tiêu:** project chạy được, toàn bộ logic tiền được kiểm chứng bằng test.

- [x] **P1-T1 Khởi tạo dự án:** `create-expo-app` (template mới nhất có Expo Router, TypeScript). Cấu hình `strict`, alias `@/*`, khoá portrait, bật typed routes.
- [x] **P1-T2 NativeWind:** cài và cấu hình đúng theo docs hiện hành (tailwind config, `global.css`, babel/metro). Khai báo token màu/spacing cho light + dark (dark: nền Slate-950, thẻ Slate-900, viền Slate-800, primary Emerald-400, tương phản chữ ≥ 4.5:1). Tạo 1 màn hình thử có `className` hoạt động trên cả iOS & Android.
- [x] **P1-T3 Lint/Format/Test:** ESLint, Prettier, Jest (`jest-expo`), scripts `lint`, `typecheck`, `test`.
- [x] **P1-T4 Types:** tạo `src/types/index.ts` đúng SPEC mục 3.
- [x] **P1-T5 `lib/money`:** `math.ts` (mulDivFloor/Round, pct), `parse.ts` (`parseMoneyInput`, `parsePercentToBp`), `format.ts` (`formatVnd`, `formatBp`). Unit test đủ các định dạng `150k`, `1tr2`, `150.000`, input rác.
- [x] **P1-T6 `lib/split`:** `allocate.ts` (Largest Remainder), `rounding.ts`, `calculate.ts` (`calculateSplit(bill): SplitResult`) theo SPEC mục 4.
- [x] **P1-T7 Test bắt buộc:** ví dụ SPEC 4.6 (cả `nearest` và `up`), toàn bộ bất biến SPEC 4.7 bằng property test (≥ 200 case, PRNG seed cố định), các case biên (1 người, payer không ăn, S=0, discount ≥ S, món 1đ chia 2 người, 999.999.999).
- [x] **P1-T8 Constants:** `strings.ts` (khung), `banks.ts` (các ngân hàng phổ biến + "Khác"), `defaults.ts`.
- [x] **P1-T9 `lib/split/settle.ts` (mô hình ledger):** hợp nhất `Bill.payments: Payment[]`, `net = paid - raw`, `settle()` greedy ghép con nợ lớn nhất ↔ chủ nợ lớn nhất (tie-break theo `participantIds`, ≤ `n - 1` giao dịch, áp `RoundingConfig` + `variance`), cảnh báo `PAYMENTS_MISMATCH`. Test đủ Ca 1 (bữa nhậu 5 người), Ca 2 (chia đều 5 người ứng), Ca 3 (SPEC 4.6 gốc 1 chủ chi) và toàn bộ bất biến.

**Tiêu chí hoàn thành:**

- `npm test` xanh, coverage `lib/money` & `lib/split` ≥ 95%.
- App khởi động trên iOS + Android, hiển thị màn hình thử có NativeWind.
- Không dùng `parseFloat/toFixed` cho tiền (grep kiểm tra).

---

## Phase 2 — Khung ứng dụng, Thành viên, Lưu trữ

**Mục tiêu:** quản lý thành viên + chủ chi dùng được, dữ liệu bền vững.

- [x] **P2-T1 UI nền tảng:** `Screen` (SafeArea + KeyboardAvoidingView + footer dính đáy theo rules mục 4–5), `Button`, `Chip`, `EmptyState`, `Snackbar` (có Hoàn tác), `useHaptics`.
- [x] **P2-T2 Layout & điều hướng:** `app/_layout.tsx` (SafeAreaProvider, hydration gate), `(tabs)` với 4 tab + icon Lucide, `bill/_layout.tsx` rỗng.
- [x] **P2-T3 Storage:** `store/storage.ts` (AsyncStorage + persist + version/migrate + try/catch), `useMembersStore`, `useSettingsStore`.
- [x] **P2-T4 Màn Thành viên:** thêm nhanh ở đáy (Enter để thêm liên tiếp), bật/tắt ⭐, xoá + Hoàn tác, sắp xếp theo SPEC 5.1, chống trùng tên (cảnh báo nhẹ).
- [x] **P2-T5 Sửa thành viên & STK:** sheet sửa tên + `BankAccount` (chọn ngân hàng từ `banks.ts`, STK chỉ số, tên chủ TK tự IN HOA không dấu).
- [x] **P2-T6 Cài đặt:** chọn **Chủ chi mặc định**, làm tròn mặc định, % VAT/phục vụ mặc định, tuỳ chọn "món mới mặc định Cả bàn".
- [x] **P2-T7 Test:** store (thêm/xoá/migrate/validate dữ liệu hỏng), component test cho `Screen` footer inset.

**Tiêu chí hoàn thành:**

- Thêm 10 thành viên bằng bàn phím trong < 30s, không bao giờ bị bàn phím che ô nhập.
- Kill app → mở lại: dữ liệu còn nguyên.
- Footer không bị che bởi Dynamic Island/home indicator/gesture bar (kiểm tra thiết bị/simulator có tai thỏ + SE + Android gesture nav).

---

## Phase 3 — Luồng nhập hóa đơn

**Mục tiêu:** nhập bill hai chế độ, phụ thu, xem trước tổng realtime, draft không mất.

- [x] **P3-T1 `useDraftBillStore`:** tạo/cập nhật/huỷ draft, persist debounce 400ms, khôi phục draft khi mở app ("Tiếp tục bill đang dở?").
- [x] **P3-T2 `MoneyInput` + `NumPad`:** `NumPad` tuỳ biến cho `equal.tsx` (phím `000`, `k`, xoá) và thanh phím tắt trên bàn phím hệ thống (`000`, `k`, `Tiếp`) cho `items.tsx`; hiển thị `150.000đ` realtime; dùng `parseMoneyInput`.
- [x] **P3-T3 `bill/new.tsx`:** chọn người tham gia (⭐ trước), "Chọn cả nhóm ⭐", chọn người trả chính, toggle chế độ (`equal` | `itemized`); validate có người trả và ít nhất 1 người cần chuyển tiền (≥ 2 người tham gia, hoặc 1 người tham gia mà người trả không nằm trong danh sách).
- [x] **P3-T4 `bill/equal.tsx`:** nhập tổng bằng `NumPad` tuỳ biến, hiển thị "mỗi người ≈".
- [x] **P3-T5 `bill/items.tsx`:** thêm/sửa/xoá món (Hoàn tác), số lượng ±, `AssigneeChips` tick người ăn, nút "Cả bàn", hỗ trợ nhập nhanh "mua nhiều quán" (gán người đã trả món → tự tạo `Payment`), bàn phím hệ thống (`inputMode="numeric"` cho giá) + thanh phím tắt (`000`, `k`, `Tiếp`) trong `KeyboardAvoidingView` (không dựa vào `returnKeyType` ở ô giá trên iOS), chuyển focus tên → giá → bấm `"Tiếp"` sang món mới, thanh tạm tính dính đáy, chặn tiếp tục nếu món chưa có người.
- [x] **P3-T5b `bill/payments.tsx`:** màn nhập thanh toán "ai đã trả bao nhiêu" (`Payment[]`), mặc định 1 chủ chi trả đủ `T`, chế độ nhiều người ứng tiền kèm nút điền "Phần còn lại", cảnh báo `PAYMENTS_MISMATCH` khi `Σ payments ≠ T`.
- [x] **P3-T6 `bill/extras.tsx`:** chip nhanh VAT/Phục vụ + nhập tay, giảm giá (none/%/số tiền) + thời điểm trước/sau thuế, làm tròn, mục nâng cao `totalOverride`.
- [x] **P3-T7 `useSplitResult` + khối Xem trước:** gọi `calculateSplit` (memo hoá), hiển thị Subtotal → Giảm → Phục vụ → VAT → Tổng và các cảnh báo.
- [x] **P3-T8 Test:** component/integration cho luồng chế độ items (nhập 3 món, tick, ra đúng tổng như SPEC 4.6), test khôi phục draft.

**Tiêu chí hoàn thành:**

- Nhập bill 6 món / 5 người bằng một tay trong ≤ 60s.
- Số "Xem trước" trùng khớp tuyệt đối với `calculateSplit` (không có logic tính trùng lặp trong UI).
- Thoát app giữa chừng → mở lại khôi phục đúng draft.
- Mọi input không bị bàn phím che trên iOS & Android.

---

## Phase 4 — Tổng kết, Chia sẻ, Lịch sử, Hoàn thiện & Phát hành

**Mục tiêu:** hoàn tất vòng đời bill; sẵn sàng build thử nghiệm.

- [x] **P4-T1 `SummaryView` / `bill/summary.tsx`:** danh sách giao dịch "ai chuyển cho ai" (`fromId → toId: amount`, mở rộng xem chi tiết tiền món / phụ thu / đã trả / ròng), thẻ thông tin chuyển khoản của từng người nhận (CTA "Thêm STK" nếu thiếu).
- [x] **P4-T1b Chênh lệch & chia sẻ ledger:** hiển thị phần lệch làm tròn rõ cho người nhận lớn nhất (`variance`), cập nhật `buildTransferText.ts` & `buildShareText.ts` hỗ trợ danh sách giao dịch `settlements`.
- [x] **P4-T2 Khối chênh lệch:** hiển thị **DƯ / THIẾU / KHỚP**, Tổng hoá đơn, Tổng thu, Chủ chi thực chịu — đúng SPEC 4.5, có màu + icon + chữ (không chỉ dựa vào màu).
- [x] **P4-T3 Copy:** `lib/share/buildTransferText.ts` + nút "Copy thông tin chuyển khoản" (từng người & cả nhóm) bằng `expo-clipboard`, toast "Đã copy" + haptic.
- [x] **P4-T4 Chia sẻ bill:** `buildShareText.ts` + nút "Chia sẻ bill" dùng `Share.share` (chọn Zalo/Messenger từ share sheet). Test snapshot cho 2 mẫu văn bản ở SPEC 5.7.
- [x] **P4-T5 Lưu lịch sử:** nút "Lưu & Xong" → ghi `snapshot` vào `useHistoryStore` (giới hạn 50), xoá draft, cập nhật `lastUsedAt` của thành viên. Tab Lịch sử + `history/[id].tsx` xem lại bằng `SummaryView`; xoá có Hoàn tác.
- [x] **P4-T6 Hoàn thiện UX:** haptics, empty state, dark mode, icon/splash, tên app tiếng Việt; kiểm tra trực quan font scale 130–150% còn chờ QA tay.
- [x] **P4-T6b Điều hướng & hướng dẫn:** InfoButton/HelpSheet cho các màn yêu cầu, header bill có tiến trình/hướng dẫn/quay lại, CTA đáy theo ngữ cảnh, thẻ chọn tình huống + bill mẫu giả, onboarding 3 thẻ lưu trong settings và mở lại từ Cài đặt; cập nhật SPEC mục 5.
- [x] **P4-T6c Hệ thống theme:** token CSS variable, mode/style/accent/fontScale trong settings version 3, migrate dữ liệu cũ, màn chọn theme + xem trước + reset, glass fallback/reduced-transparency, đồng bộ meta/theme background; test provider, migration và tương phản.
- [x] **P4-T6d Nền kính:** settings version 5, preset gradient + ảnh cá nhân, chỉ bundle ảnh được duyệt giấy phép; lưới chọn nền, scrim, ba mức blur, giảm hiệu ứng/reduced-transparency, GlassSurface fallback/cache, preview và ghi công theo manifest; test migration, tương phản và giấy phép.
- [ ] **P4-T7 QA ma trận:** checklist QA tay đã lập bên dưới; chưa chạy trên iPhone/Android thật hoặc simulator.
- [ ] **P4-T8 Build thử nghiệm:** `eas.json` preview và app identifiers đã cấu hình; chưa tạo APK/IPA vì EAS CLI chưa đăng nhập.
- [ ] **(Tuỳ chọn) P4-T9 Chia sẻ dạng ảnh:** `react-native-view-shot` + `expo-sharing`, chỉ làm khi T1–T8 hoàn tất và được duyệt.

**Tiêu chí hoàn thành:**

- Luồng đầu–cuối: tạo bill → tổng kết → copy → chia sẻ Zalo/Messenger → lưu → xem lại trong Lịch sử.
- Ví dụ SPEC 4.6 hiển thị đúng **B: 163.000đ, C: 163.000đ, Thiếu 592đ, Chủ chi chịu 133.270đ**.
- `typecheck`, `lint`, `test` xanh; không crash trên ma trận thiết bị ở T7.

---

## Known issues (agent cập nhật khi làm)

- P4-T7 chưa chạy trên thiết bị thật/simulator: cần xác minh safe area, bàn phím, dark mode và font scale 130–150%.
- P4-T8 chưa thể tạo APK/IPA: cần đăng nhập Expo/EAS; iOS build còn cần Apple signing credentials.
- Ba ảnh NASA trong `assets/backgrounds/_pending/` đang chờ duyệt do credit bên thứ ba và `info.txt` thiếu khai báo `FILE:`; hiện không có ảnh đóng gói nào được đăng ký.
- Glass dùng CSS backdrop-filter trên web và expo-blur native; Android dưới API 31, reduced-transparency và trình duyệt không hỗ trợ blur sẽ dùng nền đục. Native không đo pixel ảnh người dùng nên dùng scrim bảo thủ.

### Checklist QA tay

- [ ] iPhone Dynamic Island: luồng tạo → tổng kết → copy/chia sẻ → lưu, kiểm tra safe area.
- [ ] iPhone SE: bàn phím, footer CTA, thẻ giao dịch và chữ lớn 130%/150%.
- [ ] Android gesture navigation và 3-button navigation: footer không bị thanh hệ thống che.
- [ ] Dark/light mode: tổng kết, chênh lệch, thẻ ngân hàng, Snackbar và tab Lịch sử.
- [ ] Giao diện: system đổi theo thiết bị; thử mọi mode/style/accent/fontScale, gồm AMOLED/Giấy xung đột và chú thích.
- [ ] Glass: kiểm tra CSS blur Safari/web, expo-blur iOS/Android, fallback nền đục, ảnh cá nhân sáng/tối, cache IndexedDB và reduced-transparency/motion; kiểm tra artwork sau khi được duyệt.
- [ ] HelpSheet: mở từ mọi header, bàn phím được ẩn, nút Đóng không bị vùng system bar che.
- [ ] Onboarding: vuốt đủ 3 thẻ, Bỏ qua, mở lại từ Cài đặt; trạng thái giữ nguyên sau khi khởi động lại.
- [ ] Bill mẫu: tạo 5 thành viên giả, vịt/gà/hoành thánh, thanh toán mẫu khớp tổng; không ghi đè draft.
- [ ] SPEC 4.6: B 163.000đ, C 163.000đ, Thiếu 592đ, Chủ chi thực chịu 133.270đ.
- [ ] Copy cá nhân/cả nhóm và share sheet: đối chiếu từng ký tự với SPEC 5.7.
- [ ] Lưu bill, sửa/xoá thành viên rồi mở lại snapshot lịch sử; xoá bill và Hoàn tác.
- [ ] Bill tổng 999.999.999đ; kiểm thử nhóm 1 / 2 / 12 người.
- [ ] Nhập 6 món / 5 người trong ≤ 60 giây; xác nhận focus tên → giá → món tiếp.
