# SPEC.md — Ứng dụng "Chia Tiền"

## 1. Tổng quan
App di động Android + iOS giúp nhóm bạn chia tiền ăn uống, offline hoàn toàn.
Luồng chính: **Chọn người → Chọn chế độ → Nhập bill → Phụ thu/giảm giá → Tổng kết → Copy/Chia sẻ**.

## 2. Cấu trúc thư mục

```
.
├── app/                              # Expo Router (chỉ chứa route + layout mỏng)
│   ├── _layout.tsx                   # Providers, hydration gate, Stack gốc
│   ├── (tabs)/
│   │   ├── _layout.tsx               # Tab bar: Trang chủ | Thành viên | Lịch sử | Cài đặt
│   │   ├── index.tsx                 # Trang chủ: nút "Tạo bill mới" + bill gần đây
│   │   ├── members.tsx               # Quản lý thành viên
│   │   ├── history.tsx               # Lịch sử bill
│   │   └── settings.tsx              # Chủ chi mặc định, làm tròn, % mặc định
│   ├── bill/
│   │   ├── _layout.tsx               # Stack luồng bill (header tối giản, bước x/4)
│   │   ├── new.tsx                   # Bước 1: chọn người tham gia + người trả + chế độ
│   │   ├── equal.tsx                 # Bước 2a: nhập tổng bill (chia đều)
│   │   ├── items.tsx                 # Bước 2b: nhập món + tick người ăn
│   │   ├── extras.tsx                # Bước 3a: VAT / phí phục vụ / giảm giá / làm tròn
│   │   ├── payments.tsx              # Bước 3b: ai đã trả bao nhiêu (mặc định 1 chủ chi)
│   │   └── summary.tsx               # Bước 4: tổng kết "ai chuyển cho ai", copy, chia sẻ
│   ├── history/[id].tsx              # Xem lại bill đã lưu (dùng lại SummaryView)
│   └── +not-found.tsx
├── src/
│   ├── components/
│   │   ├── ui/                       # Screen, Button, Chip, MoneyInput, NumPad, Snackbar, EmptyState
│   │   ├── members/                  # MemberChip, MemberPicker, AddMemberSheet
│   │   ├── bill/                     # ItemRow, AssigneeChips, ExtrasForm, ShareRow, SummaryView
│   │   └── common/
│   ├── lib/
│   │   ├── money/                    # math.ts, parse.ts, format.ts (+ *.test.ts)
│   │   ├── split/                    # allocate.ts, calculate.ts, rounding.ts, settle.ts (+ *.test.ts)
│   │   ├── share/                    # buildTransferText.ts, buildShareText.ts
│   │   └── id.ts
│   ├── store/                        # members.ts, settings.ts, draftBill.ts, history.ts, storage.ts
│   ├── types/                        # index.ts (interfaces bên dưới)
│   ├── constants/                    # strings.ts, banks.ts, defaults.ts
│   └── hooks/                        # useSplitResult.ts, useHaptics.ts, useUndo.ts
├── global.css
├── tailwind.config.js
├── babel.config.js / metro.config.js # theo hướng dẫn NativeWind hiện hành
├── app.json
└── rules.md / SPEC.md / TASKS.md
```

## 3. Data Schema (TypeScript)

```ts
// src/types/index.ts
export type Money = number;        // integer VND, 0..999_999_999
export type Bp = number;           // basis points, integer. 10% = 1000

export interface BankAccount {
  bankCode: string;                // 'VCB', 'TCB', 'MB'... hoặc 'OTHER'
  bankName: string;                // hiển thị: 'Vietcombank'
  accountNumber: string;           // chuỗi, giữ số 0 đầu
  accountName: string;             // IN HOA không dấu
}

export interface Member {
  id: string;
  name: string;
  isFrequent: boolean;             // "hay đi ăn cùng" → hiện ưu tiên
  bank?: BankAccount;              // có thể làm chủ chi
  lastUsedAt?: number;             // epoch ms, để sắp xếp gần đây
  createdAt: number;
}

export type BillMode = 'equal' | 'itemized';

export interface Payment {
  memberId: string;
  amount: Money;
}

export interface Settlement {
  fromId: string;
  toId: string;
  amount: Money;
}

export interface BillItem {
  id: string;
  name: string;
  unitPrice: Money;
  quantity: number;                // integer ≥ 1
  assigneeIds: string[];           // ≥ 1 người; chia đều tiền món cho những người này
  // lineTotal = unitPrice * quantity (derived, không lưu)
}

export type DiscountInput =
  | { type: 'none' }
  | { type: 'percent'; bp: Bp }     // voucher %
  | { type: 'amount'; amount: Money };

export interface BillExtras {
  vatBp: Bp;                       // 0 nếu giá đã gồm VAT
  serviceBp: Bp;                   // phí phục vụ
  discount: DiscountInput;
  discountTiming: 'before_tax' | 'after_tax'; // mặc định 'before_tax'
  totalOverride?: Money;           // tổng ghi trên hoá đơn thật (nếu muốn ép khớp)
}

export type RoundingUnit = 0 | 1000 | 5000 | 10000;   // 0 = không làm tròn
export type RoundingMode = 'nearest' | 'up' | 'down';

export interface RoundingConfig {
  unit: RoundingUnit;              // mặc định 1000
  mode: RoundingMode;              // mặc định 'nearest'
}

export interface Bill {
  id: string;
  title: string;                   // mặc định "Ăn uống dd/MM"
  createdAt: number;
  updatedAt: number;
  status: 'draft' | 'completed';
  mode: BillMode;
  participantIds: string[];        // thứ tự này = thứ tự tie-break
  payments: Payment[];             // ai đã trả bao nhiêu (1 chủ chi = 1 phần tử bằng T)
  equalSubtotal?: Money;           // chỉ dùng khi mode = 'equal'
  items: BillItem[];               // chỉ dùng khi mode = 'itemized'
  extras: BillExtras;
  rounding: RoundingConfig;
  // snapshot lúc hoàn tất để lịch sử ổn định:
  snapshot?: {
    members: Record<string, { name: string }>;
    payerBanks?: Record<string, BankAccount>;
    result: SplitResult;
  };
}

export interface PersonShare {
  memberId: string;
  base: Money;                     // tiền món/phần chia gốc (trước phụ thu/giảm giá)
  raw: Money;                      // phần phải trả chính xác sau phân bổ (Σ raw = total)
  extras: number;                  // raw - base (có thể âm khi giảm giá nhiều)
  paid: Money;                     // tổng tiền thành viên này đã trả trong payments
  net: number;                     // paid - raw (>0: được nhận, <0: phải trả; Σ net = 0)
  rounded: Money;                  // raw sau làm tròn
}

export interface SplitResult {
  subtotal: Money;                 // Σ tiền món (hoặc equalSubtotal)
  discountAmount: Money;
  serviceAmount: Money;
  vatAmount: Money;
  total: Money;                    // tổng giá trị hoá đơn
  paidTotal: Money;                // Σ payments
  shares: PersonShare[];           // theo thứ tự participantIds (kèm người trả ngoài nếu có)
  settlements: Settlement[];       // danh sách giao dịch tối giản (≤ n - 1)
  collected: Money;                // Σ settlement.amount
  variance: number;                // tổng lệch làm tròn (hiển thị rõ cho người nhận lớn nhất)
  varianceByMember: Record<string, number>; // lệch sau làm tròn của từng người
  warnings: SplitWarning[];
}

export type SplitWarning =
  | { code: 'ITEM_NO_ASSIGNEE'; itemId: string }
  | { code: 'TOTAL_OVERRIDE_MISMATCH'; computed: Money; override: Money }
  | { code: 'DISCOUNT_EXCEEDS_SUBTOTAL' }
  | { code: 'ZERO_SUBTOTAL' }
  | { code: 'PAYMENTS_MISMATCH'; total: Money; paidTotal: Money };
```

### Khoá AsyncStorage
| Key | Nội dung |
|---|---|
| `@chiabill/members` | `{ version, members: Member[] }` |
| `@chiabill/settings` | `{ version, defaultPayerId?, rounding, defaultVatBp, defaultServiceBp, hasSeenOnboarding }` |
| `@chiabill/draft` | `{ version, bill: Bill \| null }` |
| `@chiabill/history` | `{ version, bills: Bill[] }` (tối đa 50, mới nhất đầu) |

## 4. Công thức tính toán

Ký hiệu: `S` subtotal, `D` giảm giá, `SC` phí phục vụ, `V` VAT, `T` tổng, `bp` basis points.
Mọi phép chia dùng helper số nguyên (xem 4.1).

### 4.1 Helper số học (`src/lib/money/math.ts`)
```ts
// BigInt để tránh tràn 2^53 khi a*b lớn (vd 5e8 * 5e8)
export const mulDivFloor = (a: number, b: number, c: number): number =>
  Number((BigInt(a) * BigInt(b)) / BigInt(c));

// round half-up cho số không âm: floor((2ab + c) / 2c)
export const mulDivRound = (a: number, b: number, c: number): number =>
  Number((BigInt(a) * BigInt(b) * 2n + BigInt(c)) / (BigInt(c) * 2n));

export const pct = (amount: number, bp: number) => mulDivRound(amount, bp, 10_000);
```

### 4.2 Chia phần cho từng người (base)
- **Chế độ `equal`:** `S = equalSubtotal`. `base_i = allocate(S, [1,1,...,1])`.
- **Chế độ `itemized`:** `lineTotal = unitPrice × quantity`; `S = Σ lineTotal`.
  Mỗi món chia cho `n` người được tick:
  ```
  q = floor(lineTotal / n);  r = lineTotal % n
  start = itemIndex % n                         // xoay vòng để không dồn dư vào 1 người
  người thứ k (0..n-1 trong assigneeIds) nhận: q + (((k - start + n) % n) < r ? 1 : 0)
  ```
  → `Σ base_i = S` chính xác. Món không có người → cảnh báo `ITEM_NO_ASSIGNEE` và **không tính** vào S cho tới khi sửa (UI chặn bước tiếp theo).

### 4.3 Khoản phụ → tổng T
```
D  = percent: pct(S, bp)  |  amount: min(amount, S)  |  none: 0

before_tax (mặc định):
  N  = S - D
  SC = pct(N, serviceBp)
  V  = pct(N + SC, vatBp)
  T  = N + SC + V

after_tax:
  SC = pct(S, serviceBp)
  V  = pct(S + SC, vatBp)
  T  = max(0, S + SC + V - D)

Nếu totalOverride có giá trị: T = totalOverride
  (SC, V, D vẫn hiển thị theo công thức; nếu |computed - override| > 1.000đ → cảnh báo TOTAL_OVERRIDE_MISMATCH)
```
> Giá đã gồm VAT → đặt `vatBp = 0`. Không có gì được "tách ngược" VAT.

### 4.4 Phân bổ T theo tỷ lệ giá trị món (Largest Remainder)
Phân bổ **đồng thời** VAT, phí phục vụ, giảm giá = phân bổ T theo trọng số `base_i`:
```
raw_i ≈ T × base_i / S
```
```ts
// src/lib/split/allocate.ts
function allocate(total: number, weights: number[]): number[] {
  const W = sum(weights);
  if (W === 0) return weights.map(() => 0);           // S = 0 → tất cả 0
  const floors = weights.map(w => mulDivFloor(total, w, W));
  const rems   = weights.map(w => (BigInt(total) * BigInt(w)) % BigInt(W));
  let left = total - sum(floors);                     // 0 ≤ left < n
  // sắp xếp index theo phần dư giảm dần; hoà → index nhỏ trước
  const order = indices.sort((a, b) => cmpBigIntDesc(rems[a], rems[b]) || a - b);
  for (let k = 0; k < left; k++) floors[order[k]] += 1;
  return floors;
}
```
- Chế độ `equal`: `raw = allocate(T, ones)` (chia đều cả phụ thu).
- Chế độ `itemized`: `raw = allocate(T, base)`.
- Bất biến: **`Σ raw_i === T`**. `extras_i = raw_i - base_i`.

### 4.5 Làm tròn & thanh toán bù trừ (`settle`)
```
roundMoney(x, unit, mode):
  unit ≤ 1       → x
  'nearest'      → floor((2x + unit) / (2·unit)) · unit
  'up'           → ceil(x / unit) · unit
  'down'         → floor(x / unit) · unit
```
Hợp nhất mọi trường hợp (1 chủ chi hoặc nhiều người ứng tiền) vào mô hình **ledger**:
1. **Vế thanh toán:** `paid_i = Σ p.amount` (với `p.memberId === i`). Nếu người trả nằm ngoài `participantIds`, đưa vào ledger với `raw = 0`. Nếu `Σ paid_i ≠ T` → cảnh báo `PAYMENTS_MISMATCH`.
2. **Số dư ròng:** `net_i = paid_i − raw_i` (`Σ net_i = 0` khi khớp tổng). Dương: được nhận lại; âm: phải trả thêm.
3. **Thuật toán `settle()` (Greedy, ≤ n − 1 giao dịch):**
   - Tách chủ nợ (`net > 0`) và con nợ (`net < 0`, nợ `= -net`).
   - Lặp khi còn cả chủ nợ và con nợ: chọn chủ nợ lớn nhất và con nợ lớn nhất (hoà → ưu tiên theo thứ tự `participantIds`).
   - `rawTransfer = min(creditorRem, debtorRem)`.
   - Áp `RoundingConfig` lên từng khoản chuyển: `amount = roundMoney(rawTransfer, unit, mode)`.
   - Tạo `Settlement { fromId: debtor.id, toId: creditor.id, amount }`; trừ `rawTransfer` khỏi phần dư của cả hai.
4. **Chênh lệch làm tròn (`variance`):**
   - `collected = Σ settlement.amount`.
   - `variance = Σ (amount − rawTransfer)` (`> 0`: thu dư; `< 0`: thiếu). Phần lệch được hiển thị rõ cho **người nhận lớn nhất** (với 1 chủ chi, đây chính là chủ chi).

Hiển thị bắt buộc ở Summary:
- `variance > 0` → "Thu dư **+X đ** ([Tên người nhận lớn nhất] được lợi)"
- `variance < 0` → "Thiếu **X đ** ([Tên người nhận lớn nhất] chịu)"
- `variance = 0` → "Khớp tiền"
- Luôn hiển thị `Tổng hoá đơn`, `Tổng chuyển`, danh sách giao dịch `fromId → toId`.

### 4.6 Ví dụ kiểm chứng bắt buộc
**Ca 1 (bữa nhậu nhiều người góp):**
Vịt 140.000 (Tùng, Thịnh, Khánh, Triệu), Gà 160.000 (cùng 4 người), Hoành thánh 50.000 (cả 5 người gồm Cường).
Góp (`payments`): Tùng 160.000, Thịnh 140.000, Khánh 0, Triệu 50.000, Cường 0 (`unit = 0`).
- `raw`: Tùng 85.000, Thịnh 85.000, Khánh 85.000, Triệu 85.000, Cường 10.000.
- `net`: Tùng `+75.000`, Thịnh `+55.000`, Khánh `-85.000`, Triệu `-35.000`, Cường `-10.000`.
- `settlements`: `Khánh → Tùng 75.000`, `Khánh → Thịnh 10.000`, `Triệu → Thịnh 35.000`, `Cường → Thịnh 10.000`.

**Ca 2 (chia đều nhiều người ứng):**
A trả 50.000, B 30.000, C 100.000, D 0, E 20.000 (`equal`, `total = 200.000`, `unit = 0`).
- `raw`: mỗi người 40.000; `net`: A `+10.000`, B `-10.000`, C `+60.000`, D `-40.000`, E `-20.000`.
- `settlements`: `D → C 40.000`, `E → C 20.000`, `B → A 10.000`.

**Ca 3 (1 chủ chi — SPEC 4.6 gốc):**
Chủ chi = **A** (`payments = [{ memberId: 'A', amount: 459_270 }]`); ăn: Lẩu 300.000 (A,B,C), Bia 120.000 (B,C), Nước 30.000 (A).
Giảm 10%, phí phục vụ 5%, VAT 8%, `before_tax`, làm tròn 1.000 `nearest`.
- `S = 450.000`, `D = 45.000`, `N = 405.000`, `SC = 20.250`, `V = 34.020`, `T = 459.270`.
- `base` A/B/C = `130.000 / 160.000 / 160.000`; `raw` A/B/C = `132.678 / 163.296 / 163.296`.
- `net`: A `+326.592`, B `-163.296`, C `-163.296`.
- `settlements` (`nearest` 1.000): `B → A 163.000`, `C → A 163.000`; `collected = 326.000`; `variance = -592 (THIẾU — A chịu)`.
- Với `mode = 'up'`: `B → A 164.000`, `C → A 164.000`; `collected = 328.000`, `variance = +1.408 (DƯ)`.

### 4.7 Bất biến cần test (property-based, seed cố định)
1. `Σ base = S`, `Σ raw = T`
2. `raw_i ≥ 0` luôn đúng
3. `Σ net = 0` (khi `Σ payments = T`)
4. Sau khi áp dụng `settlements`, mọi `net` về `0` (khi `unit ≤ 1`), hoặc phần lệch từng khoản ≤ sai số làm tròn (`unit/2` với `nearest`, `< unit` với `up/down`)
5. `settlements.length ≤ max(0, n − 1)`
6. Cùng input → cùng output (deterministic)
7. Các biên: 1 người; payer không ăn; S = 0; discount ≥ S; 2 người chia món 1đ; số tiền 999.999.999; `PAYMENTS_MISMATCH`.

## 5. Màn hình & hành vi chính

### 5.0 Điều hướng, trợ giúp & hướng dẫn
- Màn Thành viên, Tạo bill, Chia đều, Theo món, Phụ thu, Thanh toán, Tổng kết, Lịch sử và Cài đặt có nút tròn InfoButton trong header; vùng chạm tối thiểu 48×48dp, accessibility label tiếng Việt.
- InfoButton mở HelpSheet dạng bottom sheet với tiêu đề, giải thích ngắn, ví dụ số nhỏ và nút Đóng. Nội dung từng màn nằm ở `src/constants/help.ts`; mọi nhãn UI nằm ở `src/constants/strings.ts`.
- HelpSheet không chặn luồng chính; mở trợ giúp sẽ ẩn bàn phím, sheet có thể cuộn và nút đóng nằm trong vùng chạm thuận tiện.
- Mỗi bước bill hiển thị rõ nút Quay lại, dòng hướng dẫn ngay dưới tiêu đề và tiến trình `Bước x/y · tên bước`. CTA chính ghim đáy trong `Screen`, tên CTA nói rõ bước kế tiếp.
- Onboarding lần đầu gồm 3 thẻ vuốt, có Bỏ qua; trạng thái đã xem lưu trong settings store (version 3, migrate), có thể mở lại từ Cài đặt.

### 5.1 Thành viên (`members.tsx`)
- Ô thêm nhanh ở **đáy màn hình**: gõ tên → Enter = thêm, giữ focus để thêm tiếp.
- Chip thành viên: chạm = bật/tắt "hay đi cùng" (⭐); vuốt hoặc nút xoá → xoá có **Hoàn tác**.
- Sắp xếp: ⭐ trước, rồi theo `lastUsedAt` giảm dần, rồi tên.
- Chạm vào thành viên → sheet sửa tên + thông tin ngân hàng (tuỳ chọn).
- Header có InfoButton giải thích người trả/góp tiền.

### 5.2 Tạo bill (`bill/new.tsx`)
- Lưới chip chọn người tham gia (⭐ đầu danh sách); nút "Chọn cả nhóm ⭐".
- Chọn **Người trả chính** (mặc định `settings.defaultPayerId`, nếu không có thì người đầu tiên; có thể thêm/sửa nhiều người trả ở bước Thanh toán).
- Chọn cách chia bằng hai thẻ lớn theo tình huống thực tế, mỗi thẻ có mô tả một dòng: **Chia đều** | **Theo món**.
- Nút "Xem ví dụ" nạp bill mẫu bữa nhậu 5 người (vịt, gà, hoành thánh); thành viên và dữ liệu đều là giả. Không ghi đè bill nháp đang có.
- CTA đáy đổi nhãn theo chế độ ("Tiếp: Nhập món" / "Tiếp: Nhập tổng") và kiểm tra điều kiện người trả/người cần chuyển tiền.

### 5.3 Chia đều (`equal.tsx`)
- `MoneyInput` lớn + `NumPad` tuỳ biến (phím `000`, `k`, xoá), hiển thị ngay "mỗi người ≈ X".
- Header hướng dẫn nhập tổng và InfoButton giải thích chia phần.

### 5.4 Theo món (`items.tsx`)
- Mỗi dòng: tên, giá, số lượng (− / +), hàng chip người ăn (tick). Nút "Cả bàn" tick tất cả.
- Nhập giá bằng bàn phím hệ thống (`inputMode="numeric"`) + thanh phím tắt phía trên bàn phím gồm `"000"`, `"k"`, `"Tiếp"` (nằm trong `KeyboardAvoidingView`, không dựa vào `returnKeyType` ở ô giá trên iOS).
- Hỗ trợ nhập nhanh kiểu **"Mua nhiều quán"**: khi bật tuỳ chọn "Có người đã trả món này", thêm 1 `BillItem` (mặc định cả nhóm) kèm 1 `Payment` cho người trả.
- Món mới tự gán "Cả bàn" theo mặc định (có thể đổi trong Cài đặt) để nhập nhanh.
- Thanh tổng tạm tính dính đáy + cảnh báo món chưa có người.
- Header hướng dẫn gán người ăn; CTA đáy "Tiếp: Phụ thu".

### 5.5 Phụ thu (`extras.tsx`)
- Chip nhanh: VAT `0 / 8 / 10`, Phục vụ `0 / 5 / 10`, + ô nhập tay (hỗ trợ 5,5).
- Giảm giá: Không / % / Số tiền; chọn thời điểm `before_tax | after_tax`.
- Làm tròn: đơn vị `Không / 1.000 / 5.000 / 10.000`, mode `Gần nhất / Lên / Xuống`.
- Khối **Xem trước** realtime: Subtotal → Giảm → Phục vụ → VAT → **Tổng**.
- Mục nâng cao (thu gọn): "Nhập tổng trên hoá đơn" (`totalOverride`).
- InfoButton giải thích phí phục vụ, VAT, giảm trước/sau thuế và làm tròn.

### 5.5b Thanh toán — Ai đã trả bao nhiêu (`bill/payments.tsx`)
- Mặc định: 1 người trả toàn bộ `T` (không cần nhập lại nếu chỉ 1 chủ chi).
- Chế độ "Nhiều người ứng tiền": nhập số tiền mỗi thành viên đã trả (`MoneyInput` + nút "Phần còn lại" điền nhanh `T - Σ đã nhập`).
- Cảnh báo `PAYMENTS_MISMATCH` nếu `Σ payments ≠ T`.
- InfoButton giải thích người góp tiền và khoản dư/thiếu; CTA đáy "Tiếp: Xem tổng kết".

### 5.6 Tổng kết (`summary.tsx`)
- Header: tên bill, tổng hoá đơn.
- Danh sách giao dịch **"Ai chuyển cho ai"** (`fromId → toId: amount`), mở rộng để xem chi tiết: tiền món / phụ thu(±) / đã trả / ròng.
- Khối chênh lệch dư/thiếu theo 4.5 (hiển thị rõ cho người nhận lớn nhất).
- Thẻ **Thông tin chuyển khoản** của từng người nhận (Ngân hàng • STK • Tên). Nếu thiếu → CTA "Thêm STK".
- Nút:
  - **Copy thông tin chuyển khoản** (cả nhóm hoặc từng người).
  - **Chia sẻ bill** → `Share.share({ message })` của React Native (hiện sheet hệ thống: Zalo, Messenger…).
  - **Lưu & Xong** → đẩy vào lịch sử, xoá draft, về Trang chủ.
- Header có tiến trình kết thúc và InfoButton giải thích giao dịch cùng chênh lệch do làm tròn.

### 5.7 Mẫu văn bản
**Copy từng người:**
```
💸 Chuyển khoản cho TEST USER
Ngân hàng: Vietcombank
STK: TEST-ACCOUNT (dữ liệu giả)
Số tiền: 163.000đ
Nội dung: Chia bill Lau Hai San 28/11
```
**Chia sẻ bill (cả nhóm):**
```
🍲 Lẩu Hải Sản — 28/11/2026
Tổng: 459.270đ • Người trả: A
─────────────
B: 163.000đ
C: 163.000đ
─────────────
Chuyển khoản: Vietcombank • TEST-ACCOUNT • TEST USER (dữ liệu giả)
(Làm tròn nghìn: thu 326.000đ, thiếu 592đ — A chịu)
```

### 5.8 Lịch sử & Cài đặt
- Lịch sử có header với InfoButton; bill đã lưu mở lại bằng SummaryView.
- Cài đặt có header với InfoButton, một dòng hướng dẫn, mục Giao diện và nút mở lại onboarding.

### 5.9 Giao diện & theme
- Component dùng token CSS variable ngữ nghĩa `bg-app`, `bg-surface`, `bg-surface-raised`, `text-primary`, `text-muted`, `border-line`, `bg-accent`, `text-on-accent`, `success`, `danger`, `warning`; không dùng class `dark:` hoặc màu hex.
- Settings store version 5 lưu độc lập `mode` (`system | light | dark`), `style` (`standard | glass | amoled | pub | paper`), `accent` (`green | blue | orange | pink | violet`), `fontScale` (`normal | large | xlarge`) và các lựa chọn nền kính. Mặc định theme vẫn `system / standard / green / normal`; migration giữ ảnh người dùng, ánh xạ artwork cũ về gradient gần nhất và thêm mặc định cho tuỳ chọn mới.
- `system` theo color scheme thiết bị và cập nhật khi hệ thống đổi. AMOLED chỉ có biến thể tối, Giấy chỉ có biến thể sáng; nếu kết hợp xung đột thì giữ lựa chọn đã lưu, hiển thị chú thích và dùng palette Chuẩn hợp lệ cho chế độ hiện tại.
- Glass giữ bốn preset gradient và chỉ đăng ký artwork có quyền phân phối lại, được khai báo trong manifest cùng dòng tương ứng ở `assets/backgrounds/LICENSE.md`. Ảnh người dùng được thu nhỏ cạnh dài tối đa 1280px, lưu cục bộ trong Expo FileSystem native hoặc IndexedDB web; tải lười, cache và có thể thay/xoá. Không tải ảnh hay dữ liệu qua mạng.
- Bề mặt kính ngắn (tab, header, footer CTA, HelpSheet/onboarding, thẻ xem trước và thẻ tổng tiền) dùng CSS `backdrop-filter` + `-webkit-backdrop-filter` web, `expo-blur` native. Ba mức tương ứng web 12/24/40px và native intensity 30/60/90; không blur từng hàng danh sách. Trình duyệt không hỗ trợ blur, Android dưới API 31, giảm hiệu ứng hoặc reduced-transparency sẽ dùng nền đục.
- Cài đặt kính có lưới thumbnail, mức tối ảnh, ba mức blur, công tắc giảm hiệu ứng, bill preview, mục ghi công sinh từ manifest và đặt lại. `prefers-reduced-transparency` tự tắt blur; scrim thích ứng với độ sáng nền. Token chữ/số tiền/nút chính được kiểm tra tương phản WCAG ≥ 4.5:1 kể cả nền đen/trắng. Các thay đổi không chạm dữ liệu bill hoặc logic tính tiền.
- Cài đặt cho phép chọn từng trục bằng chip vùng chạm tối thiểu 48dp, mỗi trục có InfoButton, xem trước thẻ bill thay đổi tức thời và đặt lại mặc định. Chọn theme/cỡ chữ không đổi dữ liệu bill hoặc logic tính tiền.
- Web áp màu theme lên nền tài liệu và `theme-color` trước lần vẽ đầu tiên, sau đó đồng bộ theo store/system; cỡ chữ lấy từ token để áp dụng cho giao diện và input.
- Test gồm migration/khôi phục cài đặt kính, provider đổi theo system, xung đột style/mode, tương phản token trên nền sáng/tối và đảm bảo mọi ảnh trong manifest có dòng LICENSE.

## 6. Ngoài phạm vi (v1)
- Đồng bộ đám mây, tài khoản, đa thiết bị.
- Sinh mã VietQR (cần mạng hoặc thư viện encode riêng) — có thể làm ở v1.1.
- Quét OCR hoá đơn.
- Đa tiền tệ.