# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: Antigravity IDE
Mô hình agent đã dùng: Gemini 4 Hydrogen (High)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi lời giao mở hỏi đáp cho đề `library` | Đã đọc hợp đồng và dữ liệu; hỏi phạm vi tìm kiếm chỉ theo tên sách hay cả tác giả? (khuyên gộp cả hai) | Tìm trên cả tên sách và tác giả |
| 2 | Brainstorm | Chọn tìm cả tên sách và tác giả, không dấu chữ thường | Ghi nhận; hỏi kết quả có cần hiện trạng thái còn/hết bản và phân trang không? | Hiện kèm `(còn)` hoặc `(hết)`, không phân trang |
| 3 | Brainstorm | Hiện kèm còn/hết, giữ thứ tự sách, chưa làm lệnh thêm/sửa sách | Nêu 2 cách làm (`search` gộp vs tách lệnh), trình bày thiết kế và hỏi "Điều gì sai hoặc còn thiếu?" | Chốt một lệnh `search <từ khóa>` |
| 4 | Brainstorm | Xác nhận thiết kế đúng và yêu cầu ghi spec | Đã ghi nháp `docs/specs/library.md`, chưa sửa tệp mã nào khác | Chốt bản nháp spec để tự duyệt |
| 5 | Plan | Gửi lời giao lập plan từ spec đã duyệt | Đã đọc spec, `docs/contract.md`, `AGENTS.md`; ghi `docs/plans/library.md` gồm 5 task nhỏ | Chốt plan 5 task |
| 6 | Task 1 | Giao làm Task 1 trong `docs/plans/library.md` | Tạo `src/library.js`, sửa `src/app.js`, chạy `node scripts/try.js books` và `unknown` đạt | Xong Task 1 (`c7bbf08`) |
| 7 | Task 2 | Giao làm Task 2 trong `docs/plans/library.md` | Thêm `borrowBook` vào `src/library.js`, nối vào `src/app.js`, chạy 7 lệnh `borrow` đạt | Xong Task 2 (`7be1c4a`) |
| 8 | Task 3 | Giao làm Task 3 trong `docs/plans/library.md` | Thêm `returnLoan` vào `src/library.js`, nối vào `src/app.js`, chạy 4 lệnh `return` đạt | Xong Task 3 (`9ef0af8`) |
| 9 | Task 4 | Giao làm Task 4 trong `docs/plans/library.md` | Thêm `listOverdue` vào `src/library.js`, nối vào `src/app.js`, chạy `overdue` và `npm test` (18/18) | Xong Task 4 (`96d9234`) |
| 10 | Task 5 | Giao làm Task 5 trong `docs/plans/library.md` | Thêm `searchBooks`, cập nhật `USAGE` và `AGENTS.md`, chạy 5 lệnh `search` và `npm test` (18/18) | Xong Task 5 (`4c44a62`) |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 7, 8 (thứ tự lỗi `borrow`) | Sửa | Bổ sung `borrow S02 BD04` và `borrow S02 BD03` để kiểm đúng thứ tự quá hạn và 3 cuốn trước hết bản theo `docs/contract.md` |
| 2 | Spec | Tiêu chí 10, 14 (phiếu `PM008` hạn hôm nay) | Sửa | Đối chiếu `data/loans.json` thấy `PM008` có `due_date` 2026-12-18 nên thêm kiểm chứng chưa quá hạn và trả đúng hạn |
| 3 | Spec | Ngoài phạm vi và lệnh `search` | Giữ | Khớp tin nhắn thêm của chị Ngọc: tìm không dấu, kèm `(còn)`/`(hết)`, không phân trang, không lệnh sửa JSON |
| 4 | Plan | Task 1–5 (phụ thuộc và `Run`/`Expected`) | Giữ | Mỗi task nhỏ tách riêng, `Consumes` chỉ dùng từ task trước, đủ `Run`/`Expected` cho mọi tiêu chí spec |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `c7bbf08` | Agent | `node scripts/try.js books` và `node scripts/try.js unknown` | In đủ 8 sách, `unknown` in `Cách dùng:` mã thoát 1 | Giữ | Đọc diff thấy `src/library.js` dùng `readData`, `daysBetween` đúng quy ước, không sửa `data/` |
| Task 2 | `7be1c4a` | Agent | `node scripts/try.js borrow s03 bd05 + books` và 6 lệnh lỗi `borrow` | Đúng thứ tự 6 lỗi, tạo `PM010` hạn `01/01/2027`, giảm bản S03 | Giữ | Đọc diff xác nhận mã lỗi in lại đúng input người dùng đã trim và ghi qua `writeData` |
| Task 3 | `9ef0af8` | Agent | `node scripts/try.js return pm008`, `PM003`, `PM999`, `PM001` | `pm008` đúng hạn, `PM003` trễ 8 ngày, lỗi trả mã thoát 1 | Giữ | Diff gọn trong `src/library.js` và `src/app.js`, không chạm dữ liệu thật |
| Task 4 | `96d9234` | Agent | `node scripts/try.js overdue`, `return PM003 + return PM009 + overdue`, `npm test` | `PM003` trước `PM009`, hết quá hạn in câu rỗng, `npm test` 18/18 | Giữ | Toàn bộ 18 ca test hợp đồng qua sau Task 4, `data/` nguyên vẹn |
| Task 5 | `4c44a62` | Agent | `node scripts/try.js search mang`, `hung`, `"thiet ke"`, `python`, `search`, `npm test` | Khớp không dấu tên và tác giả, hiện `(còn)`/`(hết)`, `npm test` 18/18 | Giữ | Đọc diff xác nhận `AGENTS.md` còn 27 dòng (≤ 60), lệnh mới chạy đúng mọi tiêu chí |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2
Tìm trên cả tên sách và tên tác giả; hỗ trợ gõ không dấu và chữ thường.

### Lượt 3
Hiển thị kèm trạng thái còn hoặc hết bản, giữ nguyên thứ tự sách, không phân trang; chưa cần lệnh thêm hay sửa sách.

### Lượt 4
Đúng rồi, không thiếu gì. Ghi spec vào `docs/specs/library.md` ngay theo mẫu đã dặn.

### Lượt 5
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 6
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 7
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 8
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
