const { readData } = require('./store');
const { daysBetween } = require('./dates');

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

module.exports = {
  normalizeCode,
  normalizeSearch,
  availableCopies,
  isOverdueLoan,
  nextLoanCode,
  listBooks,
};
