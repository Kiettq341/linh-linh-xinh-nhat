/* =====================================================================
   config.js · CHỖ ĐỂ SỬA NỘI DUNG

   letter  Lời chào, từng đoạn thư, chữ ký. Sửa xong đặt sample:false để ẩn dòng "thư mẫu".

   photos  Ảnh và video trong album. Để trống [] thì trang hiện bộ ảnh mẫu.
           Mỗi dòng một tệp, ví dụ:
             { src: 'media/anh-01.jpg', caption: 'Đà Lạt, tháng Ba' },
             { src: 'media/clip-01.mp4', caption: 'Lúc thổi nến', poster: 'media/clip-01.jpg' },
           Ảnh ngang, dọc, vuông đều được: trang tự đo tỉ lệ nên không cắt ảnh.
           Tệp .mp4 hoặc .webm tự nhận là video. caption và poster có thể bỏ.
           Nên dùng ảnh JPG, PNG hoặc WebP và video MP4 (H.264) để máy nào cũng mở được.

   wishes  Các câu hiện ra khi bắn điều ước.
   ===================================================================== */
'use strict';

const CONFIG = {
  name: 'Linh Linh',
  letter: {
    sample: false,
    greeting: 'Gửi Linh Linh,',
    paragraphs: [
      'Đấy là lần đầu tiên tui làm kiểu này nên có thể sẽ có nhiều thiếu sót hehe.',
      'Chúc mừng sinh nhật! Chúc Linh nhiều sức mạnh, luôn happy và thành cong. Mong những điều không vui sẽ không đến với Linh trong tuổi mới này.',
      'Tuổi new, chẳng chúc gì to tát. Chúc Linh ăn no, ngủ kĩ, đi đâu cũng có người chờ về. Chúc những điều Linh đang làm rồi sẽ thành.',
      'Còn hôm nay thì đơn giản thôi: Linh chỉ cần vui. Phần còn lại cứ để cả bầu trời này lo.'
    ],
    signature: 'Sinh nhật zui dẻ, Linh Linh.'
  },
  photos: [
  { src: 'media/1.jpg', caption: 'Nhìn mặt không ưa tí nào' },
  { src: 'media/2.jpg', caption: '1 năm rồi mới chà được cái dép' },
  { src: 'media/3.mp4', caption: 'Khi buồn bạn hãy chu mỏ lên, nó ko hết buồn nma cx ko cute :))' },
  { src: 'media/4.jpg', caption: 'Cái áo khổ nhất thế giới'},
  { src: 'media/5.jpg', caption: 'Cô bé bán dim'},
  { src: 'media/6.jpg', caption: 'Những người bạn và Linh Linh'},
  { src: 'media/7.jpg', caption: 'Giữa ăn ít và ko ăn thì Linh chọn ăn ko ít'},
],
  wishes: [
    'Mong năm nay số lần Linh được ngủ nướng nhiều hơn số lần phải đặt báo thức.',
    'Mong những ngày Linh mệt, luôn có ai đó nhắn: “Xuống đi, đang ở dưới nhà rồi.”',
    'Mong Linh cứ bướng như thế, vì cái bướng ấy đã đưa Linh đi được rất xa.',
    'Mong mỗi chuyến đi của Linh đều có nắng đẹp, pin đầy và một tấm ảnh để đời.',
    'Mong Linh tiêu tiền khỏi cần nhìn giá, ít nhất là với đồ ăn.',
    'Mong mọi tin nhắn Linh chờ đều đến, mọi deadline Linh sợ đều lùi.',
    'Mong Linh già đi thật chậm và vui lên thật nhanh.',
    'Mong hôm nào buồn, Linh nhớ là có hẳn một bầu trời chỉ để nói: Linh xinh nhất.'
  ]
};
