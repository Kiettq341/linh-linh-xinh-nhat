# Linh Linh xinh nhat

Trang chúc mừng sinh nhật Linh Linh, ngày 20 tháng 12.
Mở `index.html` bằng trình duyệt là chạy, không cần cài gì thêm.

## Cấu trúc thư mục

```
linh-linh-xinh-nhat/
├── index.html    Khung trang (HTML): bầu trời, trang chính, màn mở đầu, thư, album, điều ước
├── css/          Giao diện, mỗi tệp lo một phần của trang
├── js/           Hành vi, mỗi tệp lo một việc
└── media/        Ảnh và video của album
```

## css/ (giao diện)

| Tệp | Lo phần nào |
| --- | --- |
| `base.css` | Bảng màu trời đêm và trời sáng, phông chữ, quy tắc chung, nút biểu tượng tròn, lớp phủ của các màn |
| `home.css` | Trang chính: chòm sao, tên, ngày, đếm ngược, ba nút tròn, nút nhạc |
| `intro.css` | Màn "Gửi Linh Linh, chạm để mở" và nút bỏ qua |
| `letter.css` | Phong bì, dấu sáp, trang thư |
| `gallery.css` | Album: dải ảnh, khung ảnh, điều khiển video, chú thích, chế độ phóng to |
| `wish.css` | Lời ước giữa trời và nút Ước thêm |

## js/ (hành vi)

| Tệp | Lo việc gì |
| --- | --- |
| `config.js` | **Nội dung để sửa**: thư, danh sách ảnh và video, các câu ước |
| `utils.js` | Hàm dùng chung và kích thước màn hình |
| `theme.js` | Đổi trời đêm và trời sáng |
| `sky.js` | Canvas bầu trời: sao, sao băng mang tên, bụi sao xếp thành tên |
| `effects.js` | Canvas hiệu ứng: tia lửa, pháo hoa, mũi tên |
| `music.js` | Nhạc hộp phát bằng Web Audio |
| `intro.js` | Chạm để mở, bỏ qua, hiện trang chính |
| `countdown.js` | Đếm ngược tới 20 tháng 12, pháo hoa đúng ngày sinh nhật |
| `scenes.js` | Mở và đóng ba màn nổi: thư, album, điều ước |
| `letter.js` | Dựng thư và chuỗi chuyển động mở thư |
| `gallery.js` | Dựng album, tự đo tỉ lệ ảnh, phát video, phóng to, lướt ảnh |
| `wish.js` | Bắn mũi tên, nổ pháo hoa, hiện lời ước |
| `main.js` | Bàn phím, đổi cỡ màn hình, vòng lặp vẽ, khởi động |

## Muốn sửa gì thì mở tệp nào

| Muốn sửa | Mở tệp |
| --- | --- |
| Nội dung thư | `js/config.js`, mục `letter`. Sửa xong đặt `sample: false` để ẩn dòng "Thư mẫu" |
| Các câu ước | `js/config.js`, mục `wishes` |
| Ảnh và video trong album | Bỏ tệp vào `media/`, rồi khai báo trong `js/config.js`, mục `photos` |
| Màu sắc, phông chữ | `css/base.css`, khối `:root` (trời đêm) và `:root[data-sky="dawn"]` (trời sáng) |
| Màu sao băng, pháo hoa | `js/theme.js`, bảng `PAL` |
| Tên "Linh Linh" | `index.html` (thẻ `h1`, màn mở đầu) và `js/config.js` (`name`: tên trên sao băng) |
| Ngày sinh nhật | `index.html` (dòng `20 · 12`) và `js/countdown.js` (tháng tính từ 0 nên tháng 12 là số 11) |
| Tên trên tab trình duyệt | Thẻ `<title>` trong `index.html` |

## Thêm ảnh và video

Trong `js/config.js`, mỗi tệp là một dòng trong `photos`:

```js
photos: [
  { src: 'media/anh-01.jpg', caption: 'Đà Lạt, tháng Ba' },
  { src: 'media/clip-01.mp4', caption: 'Lúc thổi nến', poster: 'media/clip-01.jpg' },
],
```

- Ảnh ngang, dọc, vuông đều được: trang tự đo tỉ lệ nên không cắt ảnh.
- Tệp `.mp4` hoặc `.webm` tự được nhận là video. `caption` và `poster` có thể bỏ.
- Khi `photos` có ít nhất một tệp, bộ ảnh mẫu tự biến mất.
- Nên dùng ảnh JPG, PNG hoặc WebP với cạnh dài khoảng 2000 px, và video MP4 (H.264), để điện thoại nào cũng mở được và tải nhanh.

## Lưu ý

- Giữ nguyên thứ tự các thẻ `<script>` ở cuối `index.html`: các tệp JS dùng chung biến với nhau, tệp sau cần tệp trước.
- `css/base.css` phải được nạp trước các tệp CSS khác.
- Nhạc chỉ phát sau lần chạm đầu tiên. Đây là quy định của trình duyệt, vì vậy trang mở bằng màn "chạm để mở".
- Phông chữ lấy từ Google Fonts nên cần có mạng để hiện đúng kiểu chữ.
