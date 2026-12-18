# Đặc tả: Quản lý thư viện sách

Người duyệt: Hoang Minh Quang · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn quản lý danh sách sách, mượn trả, theo dõi phiếu quá hạn và tìm kiếm sách theo tên hoặc tác giả không dấu bằng lệnh `search`, để xử lý mượn trả đúng quy định và trả lời nhanh bạn đọc khi được hỏi về sách.

## Các cách đã cân nhắc

- Phương án 1 (đã chọn): Thêm một lệnh `search <từ khóa>` hỗ trợ tìm không phân biệt hoa thường và không dấu trên cả tên sách lẫn tên tác giả, hiển thị kèm trạng thái `(còn)` hoặc `(hết)` và giữ nguyên thứ tự trong `books.json`.
- Phương án 2: Tách hai lệnh `search-title` và `search-author`, nhưng người dùng chỉ muốn gõ một từ khóa bất kỳ nên một lệnh gộp gọn hơn.

## Tiêu chí chấp nhận

1. `node scripts/try.js books` → in đủ 8 đầu sách theo thứ tự dữ liệu, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. `node scripts/try.js borrow s03 bd05 + books` → tạo phiếu với mã viết hoa chuẩn `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và số bản sách S03 giảm còn `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
7. `node scripts/try.js borrow S02 BD04` → kiểm tra quá hạn trước hết bản nên báo `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. `node scripts/try.js borrow S02 BD03` → kiểm tra giới hạn 3 cuốn trước hết bản nên báo `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` (dữ liệu phiếu mượn giữ nguyên) → mã thoát 1.
10. `node scripts/try.js return pm008` → phiếu có hạn đúng hôm nay vẫn tính đúng hạn, in `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
11. `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
13. `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
14. `node scripts/try.js overdue` → chỉ liệt kê phiếu quá hạn (hạn sớm trước), không gồm PM008 hạn hôm nay: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
15. `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
16. `node scripts/try.js search mang` → tìm không dấu theo tên sách, in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn)` → mã thoát 0.
17. `node scripts/try.js search hung` → tìm không dấu theo tên tác giả, in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn)` → mã thoát 0.
18. `node scripts/try.js search "thiet ke"` → sách đã hết bản hiển thị trạng thái hết: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1 (hết)` → mã thoát 0.
19. `node scripts/try.js search python` → `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
20. `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
21. `node scripts/try.js unknown` → `Cách dùng:` → mã thoát 1.

## Ngoài phạm vi

- Không hỗ trợ phân trang hay sắp xếp kết quả tìm kiếm `search` theo độ liên quan.
- Không có lệnh thêm, sửa hoặc xóa sách, bạn đọc qua CLI (quản trị viên tự chỉnh tệp JSON khi cần).
- Không hỗ trợ gia hạn phiếu mượn hay xuất dữ liệu ra tệp khác.
