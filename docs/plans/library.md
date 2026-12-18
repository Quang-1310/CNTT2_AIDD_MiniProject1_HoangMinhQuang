# Kế hoạch triển khai: Quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Tiện ích chuẩn hóa dữ liệu và lệnh `books`

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `daysBetween` (`src/dates.js`)
- Produces: `normalizeCode`, `normalizeSearch`, `availableCopies`, `isOverdueLoan`, `nextLoanCode`, `listBooks` (`src/library.js`), điều phối `books` trong `run` (`src/app.js`)

Các bước:
1. Tạo `src/library.js`, viết `normalizeCode(s)` (cắt khoảng trắng hai đầu và đổi hoa), `normalizeSearch(s)` (NFD, bỏ dấu tiếng Việt, đổi `đ` thành `d`, viết thường), `availableCopies(book, loans)`, `isOverdueLoan(loan, currentDay)`, `nextLoanCode(loans)`.
2. Viết `listBooks()` đọc `books` và `loans` qua `readData`, trả về `{ code: 0, lines }` với từng dòng `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`.
3. Cập nhật `src/app.js` điều phối lệnh `books` sang `listBooks()`, các lệnh khác hoặc rỗng trả `{ code: 1, errors: USAGE }`.
4. Dừng lại để người làm chạy kiểm tra và đọc diff.

- Run: `node scripts/try.js books`
- Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```
- Run: `node scripts/try.js unknown`
- Expected: `Cách dùng:` và `mã thoát 1`

### Task 2: Triển khai lệnh `borrow` tạo phiếu mượn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies`, `isOverdueLoan`, `nextLoanCode`), `readData`, `writeData`, `today`, `addDays`, `formatDate`
- Produces: `borrowBook(bookArg, readerArg)` (`src/library.js`), điều phối `borrow` trong `run` (`src/app.js`)

Các bước:
1. Thêm `borrowBook(bookArg, readerArg)` vào `src/library.js` kiểm tra lỗi đúng thứ tự: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn → bạn đọc đang giữ 3 cuốn → sách hết bản.
2. Khi hợp lệ: sinh mã phiếu bằng `nextLoanCode(loans)`, tính `due_date = addDays(currentDay, 14)`, lưu `loans` qua `writeData('loans', loans)`, trả về `Đã tạo phiếu <mã>: <mã sách> cho <mã bạn đọc>, hạn trả <dd/mm/yyyy>`.
3. Cập nhật `src/app.js` điều phối `borrow` sang `borrowBook(params[1], params[2])`.
4. Dừng lại để người làm chạy kiểm tra và đọc diff.

- Run: `node scripts/try.js borrow s03 bd05 + books`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` và `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
- Run: `node scripts/try.js borrow s99 BD01`
- Expected: `Không có sách s99` và `mã thoát 1`
- Run: `node scripts/try.js borrow S01 bd09`
- Expected: `Không có bạn đọc bd09` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản` và `mã thoát 1`

### Task 3: Triển khai lệnh `return` trả sách

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`), `readData`, `writeData`, `today`, `daysBetween`, `formatDate`
- Produces: `returnLoan(loanArg)` (`src/library.js`), điều phối `return` trong `run` (`src/app.js`)

Các bước:
1. Thêm `returnLoan(loanArg)` vào `src/library.js` kiểm tra đúng thứ tự: thiếu mã phiếu → không tìm thấy phiếu → phiếu đã có `return_date`.
2. Khi hợp lệ: gán `return_date = today()`, ghi lại `loans` bằng `writeData('loans', loans)`, tính `lateDays = daysBetween(loan.due_date, currentDay)`, nếu `lateDays > 0` thêm ` (trễ <n> ngày)`.
3. Cập nhật `src/app.js` điều phối `return` sang `returnLoan(params[1])`.
4. Dừng lại để người làm chạy kiểm tra và đọc diff.

- Run: `node scripts/try.js return pm008`
- Expected: `Đã trả phiếu PM008: S01 của BD05` và `mã thoát 0`
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999` và `mã thoát 1`
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`

### Task 4: Triển khai lệnh `overdue` liệt kê phiếu quá hạn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`isOverdueLoan`), Task 3 (`returnLoan`), `readData`, `today`, `daysBetween`, `formatDate`
- Produces: `listOverdue()` (`src/library.js`), điều phối `overdue` trong `run` (`src/app.js`)

Các bước:
1. Thêm `listOverdue()` vào `src/library.js` lọc các phiếu thỏa `isOverdueLoan(loan, currentDay)`, sắp xếp `due_date` tăng dần rồi theo `code` tăng dần.
2. Nếu rỗng trả `Không có phiếu quá hạn`, ngược lại trả từng dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
3. Cập nhật `src/app.js` điều phối `overdue` sang `listOverdue()`.
4. Dừng lại để người làm chạy kiểm tra và đọc diff.

- Run: `node scripts/try.js overdue`
- Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: `Không có phiếu quá hạn` và `mã thoát 0`
- Run: `npm test`
- Expected: `# pass 18` và `# fail 0`

### Task 5: Triển khai lệnh `search` tìm sách không dấu và cập nhật `AGENTS.md`

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`normalizeSearch`, `availableCopies`), `readData`
- Produces: `searchBooks(keywordParts)` (`src/library.js`), cập nhật `USAGE` và điều phối `search` trong `src/app.js`

Các bước:
1. Thêm `searchBooks(keywordParts)` vào `src/library.js`: ghép và cắt khoảng trắng từ khóa; nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
2. Chuẩn hóa từ khóa qua `normalizeSearch`, lọc các sách có `normalizeSearch(book.name)` hoặc `normalizeSearch(book.author)` chứa từ khóa; giữ nguyên thứ tự `books.json`, định dạng `<mã> | <tên> | <tác giả> | còn <còn>/<tổng> (còn|hết)`. Không có kết quả thì trả `Không tìm thấy sách phù hợp với "<từ khóa>"` với mã thoát 0.
3. Thêm dòng hướng dẫn `search` vào `USAGE` và điều phối lệnh `search` trong `src/app.js`; thêm lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
4. Dừng lại để người làm chạy kiểm tra và đọc diff.

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn)` và `mã thoát 0`
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn)` và `mã thoát 0`
- Run: `node scripts/try.js search "thiet ke"`
- Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1 (hết)` và `mã thoát 0`
- Run: `node scripts/try.js search python`
- Expected: `Không tìm thấy sách phù hợp với "python"` và `mã thoát 0`
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
- Run: `npm test`
- Expected: `# pass 18` và `# fail 0`
