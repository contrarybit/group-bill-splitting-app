export type HelpScreen =
  | 'members'
  | 'newBill'
  | 'equal'
  | 'items'
  | 'extras'
  | 'payments'
  | 'summary'
  | 'history'
  | 'settings'
  | 'themeMode'
  | 'themeStyle'
  | 'themeAccent'
  | 'fontScale'
  | 'themeGlass';

export interface HelpContent {
  title: string;
  description: string;
  example: string;
}

export const HELP_CONTENT: Record<HelpScreen, HelpContent> = {
  members: {
    title: 'Thành viên',
    description:
      'Tạo danh sách người thường đi ăn cùng. Người trả là người ứng tiền trước; họ có thể không tham gia bữa ăn.',
    example: 'Thêm 4 người ăn và 1 người trả hộ để chia bill cho đúng.',
  },
  newBill: {
    title: 'Bắt đầu bill',
    description:
      'Chọn người cần chia tiền và chọn cách ghi bill. Người trả chính là người ứng tiền trước.',
    example: '5 người ăn, một người trả 350.000đ: chọn 5 người và Theo món.',
  },
  equal: {
    title: 'Chia đều',
    description:
      'Tổng bill được chia đồng đều giữa những người tham gia; phần lẻ được phân bổ để tổng tiền luôn khớp.',
    example: '100.000đ chia 3 người = 33.334đ, 33.333đ và 33.333đ.',
  },
  items: {
    title: 'Theo món',
    description:
      'Mỗi món chỉ chia cho những người được chọn. Người trả món ghi nhận tiền đã ứng, không làm thay đổi phần ai đã ăn.',
    example: 'Vịt 140.000đ chia 4 người = 35.000đ mỗi người.',
  },
  extras: {
    title: 'Phụ thu và giảm giá',
    description:
      'Phí phục vụ là khoản nhà hàng thu thêm; VAT là thuế giá trị gia tăng. Giảm trước thuế làm giảm phần tính phí/thuế, giảm sau thuế trừ khỏi tổng cuối. Làm tròn đổi khoản chuyển theo đơn vị đã chọn và có thể tạo dư/thiếu.',
    example: 'Bill 100.000đ giảm 10% trước thuế còn 90.000đ để tính phí và VAT.',
  },
  payments: {
    title: 'Ai đã trả',
    description:
      'Ghi số tiền mỗi người đã góp hoặc ứng. Chênh lệch dư/thiếu là tổng đã trả chưa bằng tổng bill.',
    example: 'Bill 100.000đ, A trả 60.000đ và B trả 40.000đ: đã khớp.',
  },
  summary: {
    title: 'Tổng kết',
    description:
      'Xem khoản chuyển giữa từng người. Dư/thiếu là chênh lệch do làm tròn so với số nợ chính xác; phần lệch được quy về người nhận lớn nhất.',
    example: 'Nợ 32.600đ làm tròn lên 1.000đ thành 33.000đ: thu dư 400đ.',
  },
  history: {
    title: 'Lịch sử',
    description:
      'Bill đã lưu giữ bản chụp tên và kết quả tại thời điểm hoàn tất, nên vẫn xem lại được sau khi sửa thành viên.',
    example: 'Mở bill 200.000đ tuần trước để xem lại khoản A chuyển cho B.',
  },
  settings: {
    title: 'Cài đặt',
    description: 'Các lựa chọn ở đây là mặc định cho bill mới. Thay đổi không sửa các bill đã lưu.',
    example: 'Đặt VAT 8% để bill mới tự điền mức này.',
  },
  themeMode: {
    title: 'Chế độ sáng/tối',
    description:
      'Theo thiết bị sẽ đổi sáng/tối cùng cài đặt hệ thống. Bạn cũng có thể cố định một chế độ.',
    example: 'Chọn Tối để giữ nền tối ngay cả khi thiết bị đang dùng chế độ sáng.',
  },
  themeStyle: {
    title: 'Phong cách giao diện',
    description:
      'Chọn kiểu hiển thị. AMOLED chỉ dùng nền đen ở chế độ tối; Giấy chỉ dùng ở chế độ sáng.',
    example: 'Chọn Kính để xem các thẻ bán trong suốt; thiết bị không hỗ trợ sẽ dùng nền đặc.',
  },
  themeAccent: {
    title: 'Màu nhấn',
    description:
      'Màu nhấn đổi nút chính, lựa chọn đang bật và điểm nhấn; không đổi trạng thái đúng/sai.',
    example: 'Chọn xanh dương để nút tiếp tục và mục đang chọn chuyển sang tông xanh dương.',
  },
  fontScale: {
    title: 'Cỡ chữ',
    description: 'Tăng cỡ chữ để dễ đọc hơn; nội dung và số tiền không thay đổi.',
    example: 'Chọn Rất lớn để tăng chữ trong nút, thẻ và tiêu đề.',
  },
  themeGlass: {
    title: 'Kính mờ / Frosted glass',
    description:
      'Chọn nền gradient hoặc ảnh riêng, mức blur và giảm hiệu ứng. Ảnh riêng được thu nhỏ trước khi lưu; scrim tự điều chỉnh để dễ đọc. / Choose a gradient or personal photo, blur level, and reduced effects. Personal photos are resized before saving; the scrim adapts for readability.',
    example:
      'Chọn Mờ đậm để tăng blur; bật Giảm hiệu ứng để tắt blur. / Choose Extra frosted for stronger blur; enable Reduce effects to turn blur off.',
  },
};
