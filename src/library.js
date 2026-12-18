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

module.exports = {
  normalizeCode,
  normalizeSearch,
  availableCopies,
  isOverdueLoan,
  nextLoanCode,
  listBooks,
  borrowBook,
};
