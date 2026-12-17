library.currentUser = users[0];

const searchForm = document.getElementById("search-form");
const searchInput = searchForm.elements.q;
const genreSelect = searchForm.elements.genre;
const booksBody = document.querySelector("#books tbody");
const loginButton = document.getElementById("login-btn");
const loginSection = document.getElementById("login");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  const title = document.createElement("td");
  title.className = "title";
  title.textContent = book.title;

  const author = document.createElement("td");
  author.className = "author";
  author.textContent = book.author;

  const year = document.createElement("td");
  year.className = "year";
  year.textContent = book.year;

  const genre = document.createElement("td");
  genre.className = "genre";
  genre.textContent = book.genre;

  const rating = document.createElement("td");
  rating.className = "rating";
  rating.textContent = book.rating;

  const action = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.textContent = book.available ? "взять" : "выдана";
  button.disabled = !book.available;
  button.addEventListener("click", () => take(book.id));
  action.append(button);

  row.append(title, author, year, genre, rating, action);

  if (!book.available) {
    row.classList.add("unavailable");
  }

  return row;
}

function renderCatalog(list) {
  booksBody.replaceChildren(...list.map(createRow));
}

function refresh() {
  renderCatalog(library.find(state));
}

function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
    renderMyBooks();
  } catch (error) {
    alert(error.message);
  }
}

function renderMyBooks() {
  const myList = document.getElementById("my-list");

  if (!library.currentUser) {
    myList.replaceChildren();
    return;
  }

  const activeLoans = library.getActiveLoans(library.currentUser.id);

  const items = activeLoans.map(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    return li;
  });

  myList.replaceChildren(...items);
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh();
});

genreSelect.addEventListener("change", () => {
  state.genre = genreSelect.value;
  refresh();
});

document.querySelectorAll("#books th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const selectedSortKey = th.dataset.sort;

    if (state.sortKey === selectedSortKey) {
      state.sortDir *= -1;
    } else {
      state.sortKey = selectedSortKey;
      state.sortDir = 1;
    }

    refresh();
  });
});

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  state.query = searchInput.value;
  state.genre = genreSelect.value;
  refresh();
});

loginButton.addEventListener("click", () => {
  loginSection.classList.toggle("hidden");
  loginButton.textContent = loginSection.classList.contains("hidden")
    ? "войти"
    : "закрыть";
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    loginSection.classList.add("hidden");
    loginButton.textContent = "войти";
  }
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  const login = loginForm.elements.login.value;
  const password = loginForm.elements.password.value;

  const user = users.find(
    item => item.login === login && item.password === password
  );

  if (!user) {
    loginError.textContent = "неверный логин или пароль";
    return;
  }

  library.currentUser = user;
  loginError.textContent = "";
  loginSection.classList.add("hidden");
  loginButton.textContent = "войти";
  renderMyBooks();
});

function firstClickHandler() {
  pageTitle.classList.toggle("highlight");
}

function secondClickHandler() {
  pageTitle.dataset.clicked = "true";
}

const pageTitle = document.querySelector("h1");
pageTitle.addEventListener("click", firstClickHandler);
pageTitle.addEventListener("click", secondClickHandler);
pageTitle.removeEventListener("click", firstClickHandler);

document.addEventListener("click", event => {
  console.log(
    event.type,
    event.target.tagName,
    event.clientX,
    event.clientY
  );
});

refresh();
renderMyBooks();
