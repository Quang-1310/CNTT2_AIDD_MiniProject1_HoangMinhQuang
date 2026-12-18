# Quy ước dự án thư viện sách (`library`)

## Lệnh
- `npm test`: chạy bộ test hợp đồng trong `test/contract.test.js` trên bản sao dữ liệu.
- `node scripts/try.js books`: chạy thử lệnh trên bản sao dữ liệu với ngày mặc định `2026-12-18` (dữ liệu thật không đổi).
- `node scripts/try.js overdue`: kiểm tra các phiếu mượn quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search mang`: tìm sách không dấu theo từ khóa trên bản sao dữ liệu.
- Chạy nhiều lệnh nối tiếp trên cùng bản sao bằng dấu `+`, ví dụ `node scripts/try.js borrow S03 BD05 + books`.

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, định nghĩa `USAGE` và hàm `run(params)`.
- `src/store.js`: cung cấp `readData` và `writeData` đọc/ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today`, `addDays`, `daysBetween`, `formatDate` theo giờ UTC và biến `TODAY`.
- `data/`: chứa `data/books.json`, `data/readers.json`, `data/loans.json` (dữ liệu thật của thư viện).
- `docs/contract.md`: đặc tả hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: công cụ chạy thử app an toàn trên bản sao tạm.
- `test/contract.test.js`: bộ kiểm thử hợp đồng 18 ca.

## Quy ước code
- Dùng Node.js thuần, chuẩn CommonJS (`require` / `module.exports`), không cài thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu phải gọi `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại phải lấy qua `today()` trong `src/dates.js`, lưu dạng `YYYY-MM-DD`, hiển thị `dd/mm/yyyy` qua `formatDate`.
- Thành công trả về `{ code: 0, lines: [...] }` (`console.log`); lỗi người dùng trả về `{ code: 1, errors: [...] }` (`console.error`), không ghi dữ liệu.
- Mã sách, bạn đọc, phiếu mượn vào từ CLI phải `trim()` và so sánh không phân biệt hoa thường; kết quả in dùng mã viết hoa chuẩn trong dữ liệu.
- Câu chữ in ra, thứ tự kiểm lỗi và mã thoát phải khớp từng chữ với `docs/contract.md`.

## Không được làm
- Không sửa tay các tệp trong `data/`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` hoặc `package.json`.
- Không chạy `npm install` hoặc thêm bất kỳ gói npm nào vào `package.json`.
- Không tự chạy `git add` hoặc `git commit`.
