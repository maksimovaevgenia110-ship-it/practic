class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const normalizedQuery = query.toLowerCase();

    let result = this.books.filter(book => {
      const matchesQuery =
        book.title.toLowerCase().includes(normalizedQuery) ||
        book.author.toLowerCase().includes(normalizedQuery);

      const matchesGenre = genre === "" || book.genre === genre;

      return matchesQuery && matchesGenre;
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const first = a[sortKey];
        const second = b[sortKey];

        if (typeof first === "string" && typeof second === "string") {
          return first.localeCompare(second, "ru") * sortDir;
        }

        return (first - second) * sortDir;
      });
    }

    return result;
  }

  takeBook(bookId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы взять книгу");
    }

    const book = this.books.find(item => item.id === Number(bookId));

    if (!book) {
      throw new Error("Книга не найдена");
    }

    if (!book.available) {
      throw new Error("Книга уже выдана");
    }

    const maxLoanId = this.loans.length
      ? Math.max(...this.loans.map(loan => loan.id))
      : 0;

    const loan = {
      id: maxLoanId + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };

    this.loans.push(loan);
    book.available = false;

    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(
      loan => loan.userId === userId && loan.returnedAt === null
    );
  }
}

const library = new Library({ books, users, loans });
