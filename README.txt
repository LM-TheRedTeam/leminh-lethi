V22.1 — FINAL WEDDING EXPERIENCE
Đã điền guestbookEndpoint do chủ thiệp cung cấp; cần thử gửi nhận thực tế sau khi đăng. Nếu dùng repo mới, đổi siteUrl trong config.js và og:url, og:image trong index.html thành địa chỉ mới trước khi gửi khách.
Lê Minh & Lệ Thi | 20.12.2026

1. MỞ THIỆP / TRIỂN KHAI
Giải nén ZIP. Mở index.html để xem thử. Để xem đầy đủ nhạc, bản đồ, chia sẻ, album tự động và sổ lưu bút, dùng HTTPS trên GitHub Pages.
Tạo repository GitHub mới (Public). Upload toàn bộ nội dung ZIP vào thư mục gốc, không upload nguyên ZIP. Bật Settings > Pages > Deploy from a branch > main > / (root). Đợi triển khai xong và lấy URL mới. Điền URL đó vào siteUrl trong config.js, và đổi og:url, og:image trong index.html (og:image = URL mới + assets/share-preview.jpg). Không cần dùng repo cũ. CSS/JS có tham số phiên bản để giảm lỗi cache.

2. MỞ THƯ VÀ TỰ CUỘN
Nhấn Mở thiệp để phát nhạc và chuyển cảnh khoảng 1 giây. Sau khoảng 3 giây, trang tự cuộn. Chạm, lăn chuột, nhấn phím hoặc vuốt sẽ dừng. Nút mũi tên cạnh nút nhạc bật/tắt tự cuộn. Tự dừng khi đến bản đồ, lưu bút, quà mừng; bấm nút để tiếp tục. Chế độ giảm chuyển động của hệ điều hành sẽ bỏ qua hiệu ứng và tự cuộn.
Nhạc có thể bị trình duyệt chặn, khi đó bấm nút nhạc. Trình duyệt iOS có thể không hỗ trợ chỉnh âm lượng bằng JavaScript.

3. CÁ NHÂN HÓA TÊN KHÁCH
Ưu tiên link ngắn: <URL thiệp mới>?g=hoang. Trong config.js, tìm guestAliases, bỏ dấu // trước dòng ví dụ hoặc thêm dòng mới, ví dụ "hoang": "Anh Hoàng", rồi commit. Mỗi mã cần duy nhất, dùng chữ thường không dấu, có thể có dấu gạch nối (chi-lan). Khi mở link, tên đầy đủ có dấu xuất hiện ở phong bì và lời mời. Mã không có trong danh sách sẽ mở thiệp chung. Danh sách mặc định trống; tên ví dụ chỉ là chú thích, chưa phải khách mời thật. Danh sách tên nằm trong mã nguồn công khai, không đưa thông tin nhạy cảm vào. Link ?to= và ?guest= vẫn tương thích. Nút chia sẻ cuối thiệp loại bỏ cả ba tham số tên khách.

4. ALBUM
Thư mục album/ có 15 ảnh, phiên bản đăng web đã tối ưu. Bản V21 vẫn chứa ảnh gốc độ phân giải đầy đủ. Không dùng V22 thay cho kho ảnh gốc để in ảnh.
Thêm ảnh vào album/. JPG/JPEG/PNG/WebP/AVIF/GIF được nhận diện. Sắp xếp theo tên. GitHub Pages dùng Jekyll sẽ tự sinh album-list.json và nhận ảnh mới sau khi deploy. Để tối ưu và tạo ảnh preview cho ảnh mới, trên Windows chạy CapNhatAlbum.bat rồi upload album/, assets/album-previews/, album-list.js, album-previews.js. Nếu Python + Pillow đã cài, BAT tự gọi OptimizeAlbum.py: ảnh JPEG lớn được lưu bản gốc ở thư mục bên cạnh tên <tên thư mục website>_Originals, rồi giảm cạnh dài xuống tối đa 2560px. Các định dạng khác chỉ được tạo preview. Nếu không có Pillow, BAT chỉ cập nhật danh sách. Cài Pillow: py -3 -m pip install Pillow. Không upload thư mục _Originals lên GitHub. Không cần tạo lại website khi thêm ảnh.
Album tự chuyển khi đang nằm trong màn hình và khách không tương tác; có thể vuốt, nhấn mũi tên, phóng lớn và tải ảnh bản web.

5. SỔ LƯU BÚT CHUNG — CẦN CẤU HÌNH MỘT LẦN
URL /exec do chủ thiệp cung cấp đã được điền vào guestbookEndpoint trong config.js; guestbookDemo=false. Không cần triển khai lại nếu Web App đã hoạt động. Nếu đổi code Apps Script, tạo phiên bản mới trong Manage deployments.
Thử gửi lời chúc từ hai thiết bị. Mặc định cần duyệt: đổi cột Duyệt trong tab LoiChuc từ Chờ duyệt thành OK; tải lại thiệp để thấy lời chúc. Nếu muốn hiện ngay, sửa REQUIRE_APPROVAL=false trước khi triển khai. Có kiểm tra độ dài, honeypot, chống gửi trùng và giới hạn tần suất đơn giản; không phải hệ thống chống bot tuyệt đối. Sheet chứa lời chúc và tên, không chia sẻ quyền chỉnh sửa cho khách. Chỉ lời chúc được duyệt xuất hiện công khai.
Nếu muốn thử giao diện offline, đặt guestbookDemo:true (chỉ lưu cục bộ, không dùng khi gửi thiệp thật).

6. CHỈNH CẤU HÌNH
config.js: ngày giờ đếm ngược (ISO +07:00), map, directions, address, music, dữ liệu ngân hàng/QR, sổ lưu bút, tốc độ tự cuộn (px/giây), thời gian chờ, tự chuyển album. Tên, thông tin gia đình, lịch tháng, giờ lễ và ngày hiển thị tĩnh vẫn trong index.html, lịch tải xuống trong wedding.ics. Nếu đổi ngày cưới phải đồng bộ cả các mục này và ảnh share-preview.jpg. Không thay ngày cưới hiện tại.
Muốn đổi nhạc: thay assets/music.mp3 hoặc sửa music trong config.js. Đảm bảo có quyền sử dụng.
Muốn đổi QR: đổi cả giftQR (file tải) và giftDisplay (file hiển thị) cùng thông tin ngân hàng trong config.js; thử quét trước khi gửi. Thông tin tĩnh trong HTML dùng làm fallback, cũng cần đồng bộ khi đổi.
Muốn dùng tên rút gọn: thêm mã vào guestAliases trong config.js rồi dùng ?g=ma-khach.

7. CHIA SẺ
assets/share-preview.jpg (1200x630) và OG metadata dùng link tuyệt đối GitHub Pages. Nếu chuyển domain/repo, đổi og:url, og:image và siteUrl. Zalo/Facebook/Messenger có cache riêng, ảnh mới có thể chưa cập nhật ngay. Chưa kiểm chứng trên các ứng dụng này.

8. KIỂM THỬ / GIỚI HẠN
Đã kiểm thử Chromium bằng cách nạp HTML/CSS/JS vào trang thử nghiệm với ảnh bìa, ảnh nội dung và QR nhúng trực tiếp do môi trường chặn điều hướng trực tiếp. Kiểm tra 1440x900, 390x844, 320x568, 768x1024, 844x390: mở thư, tên khách, tự cuộn/dừng, không tràn ngang, đủ 15 slide, chuyển ảnh, lightbox, mở/đóng QR, khóa gửi lưu bút khi chưa cấu hình. Chưa kiểm thử trực tiếp Safari/Android/iOS thật, nhạc, font mạng, Maps, Jekyll, Apps Script và Zalo/Messenger; cần thử trên site đã triển khai. Không thay đổi dữ liệu QR và nhạc gốc.
