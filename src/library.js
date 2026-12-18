const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function isOverdueLoan(loan, currentDay) {
  return loan.return_date === null && daysBetween(loan.due_date, currentDay) > 0;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = String(loan.code || '').match(/^PM(\d+)$/i);
    if (match) maxNum = Math.max(maxNum, Number(match[1]));
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => {
    const remaining = availableCopies(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
  });
  return { code: 0, lines };
}

function borrowBook(bookArg, readerArg) {
  const rawBook = String(bookArg || '').trim();
  const rawReader = String(readerArg || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) return { code: 1, errors: [`Không có sách ${rawBook}`] };
  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };

  const currentDay = today();
  const activeLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some(l => isOverdueLoan(l, currentDay))) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(currentDay, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDay,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function returnLoan(loanArg) {
  const rawLoan = String(loanArg || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(rawLoan));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDay = today();
  loan.return_date = currentDay;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, currentDay);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

function listOverdue() {
  const currentDay = today();
  const overdue = readData('loans')
    .filter(l => isOverdueLoan(l, currentDay))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdue.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = overdue.map(l => {
    const lateDays = daysBetween(l.due_date, currentDay);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function searchBooks(keywordParts) {
  const rawQuery = (keywordParts || []).join(' ').trim();
  const query = normalizeSearch(rawQuery);
  if (!rawQuery || !query) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(
    book => normalizeSearch(book.name).includes(query) || normalizeSearch(book.author).includes(query)
  );
  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }
  const lines = matches.map(book => {
    const remaining = availableCopies(book, loans);
    const status = remaining > 0 ? 'còn' : 'hết';
    return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies} (${status})`;
  });
  return { code: 0, lines };
}

module.exports = {
  normalizeCode,
  normalizeSearch,
  availableCopies,
  isOverdueLoan,
  nextLoanCode,
  listBooks,
  borrowBook,
  returnLoan,
  listOverdue,
  searchBooks,
};
