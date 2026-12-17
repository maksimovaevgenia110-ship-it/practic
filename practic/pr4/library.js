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

      return matchesQuery && (genre === "" || book.genre === genre);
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

  login(login, password) {
    const user = this.users.find(
      item => item.login === login && item.password === password
    );

    if (!user) {
      throw new Error("Неверный логин или пароль");
    }

    this.currentUser = user;
    return user;
  }

  logout() {
    this.currentUser = null;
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
      loan => loan.userId === Number(userId) && loan.returnedAt === null
    );
  }

  addBook(data) {
    const title = String(data.title || "").trim();
    const author = String(data.author || "").trim();
    const year = Number(data.year);
    const genre = String(data.genre || "");
    const genres = ["Роман", "Фантастика", "Повесть"];

    if (title.length < 2) {
      throw new Error("Название должно содержать не менее 2 символов");
    }

    if (!author) {
      throw new Error("Укажите автора");
    }

    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Год должен быть целым числом от 1450 до 2026");
    }

    if (!genres.includes(genre)) {
      throw new Error("Выберите жанр из списка");
    }

    const maxBookId = this.books.length
      ? Math.max(...this.books.map(book => book.id))
      : 0;

    const book = {
      id: maxBookId + 1,
      title,
      author,
      year,
      genre,
      available: Boolean(data.available),
      rating: 0
    };

    this.books.push(book);
    return book;
  }

  getHistory(userId) {
    return this.loans.filter(
      loan => loan.userId === Number(userId) && loan.returnedAt !== null
    );
  }

  returnBook(loanId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы вернуть книгу");
    }

    const loan = this.loans.find(
      item => item.id === Number(loanId) &&
        item.userId === this.currentUser.id &&
        item.returnedAt === null
    );

    if (!loan) {
      throw new Error("Активная выдача не найдена");
    }

    loan.returnedAt = new Date().toISOString().slice(0, 10);

    const book = this.books.find(item => item.id === loan.bookId);
    if (book) {
      book.available = true;
    }

    return loan;
  }

  rateLoan(loanId, rating) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы оценить книгу");
    }

    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      throw new Error("Оценка должна быть целым числом от 1 до 5");
    }

    const loan = this.loans.find(
      item => item.id === Number(loanId) &&
        item.userId === this.currentUser.id &&
        item.returnedAt !== null
    );

    if (!loan) {
      throw new Error("Возвращённая выдача не найдена");
    }

    loan.rating = numericRating;
    return loan;
  }
}

const library = new Library({ books, users, loans });
