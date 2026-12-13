/* =====================================================================
  Ai muốn chỉnh thì dô đây :))
   ===================================================================== */
'use strict';

const CONFIG = {
  name: 'Linh Linh',
  cover: 'media/10.jpg',
  stamp: 'media/bia.jpg',
  letter: {
    sample: false,
    speed: 1,
    greeting: 'Gửi Linh Linh,',
    paragraphs: [
     'Đấy là lần đầu tiên tui làm kiểu này nên có thể sẽ có nhiều thiếu sót hehe.',
      'Chúc mừng sinh nhật! Chúc Linh nhiều sức mạnh, luôn happy và thành cong. Mong những điều không vui sẽ không đến với Linh trong tuổi mới này.',
      'Tuổi new, chẳng chúc gì to tát. Chúc Linh ăn no, ngủ kĩ, đi đâu cũng có người chờ về. Chúc những điều Linh đang làm rồi sẽ thành.',
      'Còn hôm nay thì đơn giản thôi: Linh chỉ cần vui. Phần còn lại cứ để cả bầu trời này lo.'
    ],
    signature: 'Sinh nhật vui vẻ, Linh Linh.'
  },
   photos: [
  { src: 'media/1.jpg', caption: '1 mình 1 cựa và ko dựa 1 ai' },
  { src: 'media/2.jpg', caption: 'em chỉ chà dép, chứ ko ép anh iu' },
  { src: 'media/3.mp4', caption: 'Khi buồn bạn hãy chu mỏ lên, nó ko hết buồn nma cx ko cute :))' },
  { src: 'media/4.jpg', caption: 'Trai khôn yêu gái ngân hàng, gái khôn yêu lấy trai làng mà hay'},
  { src: 'media/5.jpg', caption: 'Chiều nay có trận mưa rào, mua tờ vé số nợ nào cũng qua'},
  { src: 'media/6.jpg', caption: 'Mình thích chocopie mà đời lại chocodon'},
  { src: 'media/7.jpg', caption: 'Giữa ăn ít và ko ăn thì Linh chọn ăn ko ít'},
  { src: 'media/8.jpg', caption: 'Nàng khờ ngồi làm thơ, chàng khờ ngồi làm ngơ'},
  { src: 'media/9.jpg', caption: 'Gương kia ngự ở trên tường, bao giờ ta mới có được người yêu thương'},
  { src: 'media/10.jpg', caption: 'Tình yêu là thứ xa xỉ, thứ Linh cần là tiền tỉ và vi la'},
  { src: 'media/11.jpg', caption: 'Chỉ cần em biến thành lợn, dù thế nào anh cũng nhận ra'},
],
  music: { src:'media/SN.mp3', volume: 0.7, start: 0 },
  mail: { key: '11703d07-ac8c-49d6-8cef-7c423c9a1558' },
  wishReply: 'Mình mong những điều ước của bạn sẽ trở thành hiện thực và bạn hãy luôn nhớ rằng bạn của ngày mai luôn là phiên bản tốt hơn bạn của hôm nay.',
  wishes: [
    'Mong những ngày Linh mệt, luôn có ai đó nhắn: “Xuống đi, xem thử có ai không :)) chứ anh đang ở nhà rồi.”',
    'Mong Linh cứ bướng như thế, vì cái bướng ấy đã đưa Linh đi được rất xa.',
    'Mong mỗi chuyến đi của Linh đều có nắng đẹp, pin đầy và một tấm ảnh để đời.',
    'Mong Linh tiêu tiền khỏi cần nhìn giá, ít nhất là với đồ ăn.',
    'Mong mọi tin nhắn Linh chờ đều đến, mọi deadline Linh sợ đều lui.',
    'Mong Linh già đi thật chậm và vui lên thật nhanh.',
    'Mong hôm nào buồn, Linh nhớ là có hẳn một bầu trời chỉ để nói: Linh cứ buồn buồn tiếp đi.'
  ]
};
