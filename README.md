# Garment OS — Website giới thiệu & bán hàng

Website tiếng Việt bằng HTML/CSS/JavaScript thuần, không cần build hoặc cài thư viện. Mở trực tiếp `index.html`, hoặc chạy `npm start` và truy cập http://localhost:3000.

## Thay nội dung trước khi xuất bản

Mọi cấu hình ở `config.js`:
- `prices`: giá VNĐ cho từng gói theo tháng, năm, trọn đời. `null` hiển thị “Nhận báo giá”.
- `downloads`: link bộ cài chính thức cho ba sản phẩm.
- `screenshots`: đường dẫn ảnh phần mềm tỷ lệ 16:9. `null` dùng mockup SVG/CSS có nhãn minh họa, không phải ảnh chụp sản phẩm thật.
- `contacts`: link Zalo, Messenger và số hotline.
- `releaseNotes`, `docs`: link ghi chú phát hành và hướng dẫn.
- `leadEndpoint`: endpoint POST JSON nhận `name`, `phone`, `plan`, `message`, `period`. Cần cấu hình CORS nếu khác domain, xác thực dữ liệu, giới hạn tần suất và cơ chế lưu/xử lý lead trên server. Frontend chỉ báo gửi thành công khi HTTP trả về 2xx. Không đặt khóa bí mật ở đây.

Chưa cấu hình endpoint: form tạo file yêu cầu `.txt` trên thiết bị, thông báo rõ chưa gửi; không lưu thông tin khách hàng vào localStorage. Chưa cấu hình liên hệ/bộ cài: hiển thị trạng thái đang cập nhật. Chưa tích hợp thanh toán, cấp license, hoặc backend tiếp nhận đơn hàng.

## Nội dung & giao diện

Có tab phần mềm, 4 nhóm công cụ, sơ đồ quy trình, so sánh hiệu quả, bảng giá 3 kỳ hạn, FAQ, form tư vấn và dialog tải dùng thử. Tab hỗ trợ phím mũi tên/Home/End; dialog hỗ trợ Escape; giao diện hỗ trợ reduced motion, điều hướng bàn phím và mobile.

Thông số tính năng dựa trên brief sản phẩm. Mức tiết kiệm 70–85% được ghi là mục tiêu tham khảo; không phải benchmark đã kiểm chứng. Cần xác nhận cấu hình máy, điều khoản license, tương thích và số liệu trước khi công bố. Font Google có font hệ thống dự phòng. Mockup áo và họa tiết tạo bằng SVG/CSS, không phụ thuộc ảnh bên ngoài.

`npm run check` kiểm tra cú pháp JS. `server.cjs` chỉ là server preview nội bộ. Thư mục `designgrabber` không bị thay đổi.

## Tham chiếu giao diện JAST Solution

Đã đọc mã giao diện launcher, stylesheet, release notes và màn hình công cụ trong app tham chiếu; không chạy app, không chỉnh sửa thư mục nguồn. Ba logo được sao chép sang `assets/` của website. Không sao chép mã ứng dụng, cơ chế license hay dữ liệu cấu hình nội bộ.

Website có nền lưới CAD, thanh điều hướng kính mờ, chế độ sáng/tối và thư viện công cụ tìm kiếm/lọc theo nhóm. `catalog.js` chứa nội dung 18 công cụ tiêu biểu. Nhãn Beta và VE theo launcher. Chỉ số 22+ theo nhãn bộ tool của launcher, không đếm file code như công cụ độc lập. Số phiên bản giữ ở nhánh v8.8 vì launcher hiển thị v8.8.7 nhưng release notes là v8.8.5; chưa coi bản nào là bộ cài phát hành công khai mới nhất.

## Showcase launcher tương tác

`launcher-preview.js` dựng giao diện mô phỏng launcher: danh sách 18 công cụ có tìm kiếm, chuyển môi trường minh họa Illustrator/Vectitch, màn hình tính năng và kho phần mềm Vectitch/Pixtitch. Không còn mockup áo trong showcase hero. Trên mobile, danh sách công cụ chuyển sang thanh cuộn ngang và màn hình tính năng xếp dọc. Các thông số, bảng đơn hàng là dữ liệu minh họa, không thực thi tác vụ sản xuất. `CONFIG.screenshots` vẫn có thể thay toàn bộ showcase bằng ảnh thật. Chỉ đọc app tham chiếu; mọi mã showcase được viết trong website.

### Chi tiết ba màn hình showcase

`showcase-screens.js` bổ sung Size Master (4 chế độ, 4 tab thiết lập, chọn size và sơ đồ rập), Auto Nesting Ultra (preview trái, khổ 158 cm / cao max 570 cm / thời gian 60 s, hai sơ đồ mẫu) và CMYK Image Matcher (Trước/Sau, cặp màu, ngưỡng khớp, độ phủ, giữ vân, DPI/ICC). Tên trường và cấu trúc tham khảo từ các file UI tương ứng trong app gốc. Thông số rập, tỷ lệ scale, sơ đồ và họa tiết là minh họa; không nhảy size, nesting hoặc chuyển CMYK thực sự. Thanh so sánh, chọn size, tab và chế độ có tương tác; các thanh tinh chỉnh CMYK chỉ thay giá trị hiển thị.

### Hiệu ứng & tương tác

`effects.js`: xuất hiện nhẹ khi cuộn, ánh sáng theo con trỏ trên thẻ, phản hồi khi nhấn, chuyển màn hình launcher, mảnh rập xuất hiện lần lượt, thanh tiến trình đọc trang. Nút “Khám phá nhanh” luân phiên Size Master → Auto Nesting Ultra → CMYK. Có thể kéo trực tiếp vùng CMYK hoặc dùng thanh range bằng bàn phím; chạm dọc vẫn dành cho cuộn trang. Hiệu ứng tôn trọng `prefers-reduced-motion`, không có vòng animation nền liên tục, nội dung vẫn hiển thị nếu lớp hiệu ứng không chạy. Đã kiểm tra tour 3 bước, kéo CMYK đến 80%, viewport mobile không tràn ngang và không có lỗi console trong phiên kiểm tra.

Showcase tự chuyển Size Master → Auto Nesting Ultra → CMYK mỗi 8 giây. Nút Tạm dừng/Tiếp tục nằm dưới launcher. Tương tác chuột, cảm ứng, bàn phím hoặc nhập liệu sẽ dừng cho đến khi khách bấm Tiếp tục. Bộ đếm nghỉ khi khuất màn hình hoặc tab bị ẩn; không tự chạy khi bật giảm chuyển động. Chỉnh thời gian tại biến interval trong showcase-autoplay.js.


### Video demo từng công cụ
Trong config.js, toolVideos chứa cấu hình riêng cho 18 tool. Điền src là đường dẫn MP4/WebM hoặc link YouTube (watch, youtu.be, shorts, embed, live). poster là ảnh bìa tùy chọn cho MP4/WebM. Để null sẽ hiện placeholder khi mở popup.

Ví dụ: 'Size Master': { src: 'assets/videos/size-master.mp4', poster: 'assets/videos/size-master.webp' }. Với YouTube, dán URL video thật vào src. Video phải cho phép nhúng; popup có link xem trên YouTube nếu trình phát bị hạn chế.

Showcase chỉ hiện hàng Xem demo gọn. Video được tải khi mở popup, không tự phát; trình chiếu tự tạm dừng. Đóng bằng nút ×, Esc hoặc bấm ngoài popup sẽ dọn trình phát, dừng âm thanh và trả focus về nút mở. Showcase chỉ chạy lại khi bấm Tiếp tục.

Đăng ký dùng thử qua Zalo: điền SITE_CONFIG.contacts.zalo bằng link https://zalo.me/SO_DIEN_THOAI chính thức. Form tạo nội dung 3 ngày, 1 máy/SĐT, hướng dẫn online. Khách sao chép, mở Zalo, dán và bấm Gửi. Không truyền dữ liệu cá nhân trên URL, không tự gửi tin nhắn và không báo đã gửi. Nếu chưa cấu hình Zalo, nút mở Zalo ẩn và hiện thông báo rõ ràng. trialEndpoint không được sử dụng trong luồng Zalo. Việc xác nhận SĐT và cấp dùng thử vẫn do đội hỗ trợ thực hiện.

Video demo hiện phát trực tiếp trong showcase (MP4/WebM hoặc YouTube), không mở popup. Chuyển tool dừng và gỡ trình phát cũ; phát video tạm dừng autoplay, chỉ chạy lại khi bấm Tiếp tục. Cấu hình src/poster tại SITE_CONFIG.toolVideos. Chưa có URL thật nên kiểm tra phát media thực tế cần bổ sung video. YouTube dùng IFrame API: https://developers.google.com/youtube/iframe_api_reference .

