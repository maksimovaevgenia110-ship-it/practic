const searchForm = document.getElementById("search-form");
const searchInput = searchForm.elements.q;
const genreSelect = searchForm.elements.genre;
const booksBody = document.querySelector("#books tbody");
const booksHead = document.querySelector("#books thead");
const authBlock = document.getElementById("auth");
const loginSection = document.getElementById("login");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const addForm = document.getElementById("add-form");
const addError = document.getElementById("add-error");
const myList = document.getElementById("my-list");

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

function showMessage(message) {
  let messageElement = document.getElementById("action-message");

  if (!messageElement) {
    messageElement = document.createElement("p");
    messageElement.id = "action-message";
    messageElement.className = "error";
    document.querySelector("main").prepend(messageElement);
  }

  messageElement.textContent = message;
}

function renderAuth() {
  authBlock.replaceChildren();

  const label = document.createElement("span");
  label.textContent = library.currentUser
    ? `здравствуйте, ${library.currentUser.name}! `
    : "гость. ";

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = library.currentUser ? "logout" : "show-login";
  button.textContent = library.currentUser ? "выйти" : "войти";

  authBlock.append(label, button);
}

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
  button.dataset.bookId = book.id;
  button.textContent = book.available ? "взять" : "выдана";
  button.disabled = !book.available;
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

function renderMyBooks() {
  myList.replaceChildren();

  if (!library.currentUser) {
    return;
  }

  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;

    const item = document.createElement("li");
    item.dataset.loanId = loan.id;

    const text = document.createElement("span");
    text.textContent = `${book.title} — взята ${loan.takenAt}`;

    const returnButton = document.createElement("button");
    returnButton.type = "button";
    returnButton.dataset.action = "return";
    returnButton.textContent = "вернуть";

    item.append(text, " ", returnButton);
    myList.append(item);
  });
}

function renderHistory() {
  let historyTitle = document.getElementById("history-title");
  let historyList = document.getElementById("history");

  if (!historyTitle) {
    historyTitle = document.createElement("h3");
    historyTitle.id = "history-title";
    historyTitle.textContent = "история";
    historyList = document.createElement("ul");
    historyList.id = "history";
    myList.after(historyTitle, historyList);
  }

  historyList.replaceChildren();

  if (!library.currentUser) return;

  library.getHistory(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;

    const item = document.createElement("li");
    const title = document.createElement("span");
    title.textContent = `${book.title} — `;

    const stars = document.createElement("span");
    stars.className = "star";
    stars.textContent = loan.rating
      ? "★".repeat(loan.rating) + "☆".repeat(5 - loan.rating)
      : "не оценена";

    const ratingSelect = document.createElement("select");
    ratingSelect.dataset.action = "rate";
    ratingSelect.dataset.loanId = loan.id;
    ratingSelect.setAttribute("aria-label", "оценка книги");

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "оценить";
    ratingSelect.append(emptyOption);

    for (let value = 1; value <= 5; value++) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = "★".repeat(value);
      option.selected = loan.rating === value;
      ratingSelect.append(option);
    }

    item.append(title, stars, " ", ratingSelect);
    historyList.append(item);
  });
}

function act(action) {
  try {
    action();
    refresh();
    renderMyBooks();
    renderHistory();
    showMessage("");
  } catch (error) {
    showMessage(error.message);
  }
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh();
});

genreSelect.addEventListener("change", () => {
  state.genre = genreSelect.value;
  refresh();
});

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  state.query = searchInput.value;
  state.genre = genreSelect.value;
  refresh();
});

booksHead.addEventListener("click", event => {
  const header = event.target.closest("th[data-sort]");
  if (!header) return;

  const selectedSortKey = header.dataset.sort;

  if (state.sortKey === selectedSortKey) {
    state.sortDir *= -1;
  } else {
    state.sortKey = selectedSortKey;
    state.sortDir = 1;
  }

  refresh();
});

booksBody.addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (!button) return;

  act(() => library.takeBook(button.dataset.bookId));
});

authBlock.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "show-login") {
    loginSection.classList.remove("hidden");
  }

  if (button.dataset.action === "logout") {
    library.logout();
    loginSection.classList.add("hidden");
    renderAuth();
    renderMyBooks();
    renderHistory();
  }
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(loginForm));

  try {
    library.login(formData.login, formData.password);
    loginError.textContent = "";
    loginForm.reset();
    loginSection.classList.add("hidden");
    renderAuth();
    renderMyBooks();
    renderHistory();
  } catch (error) {
    loginError.textContent = error.message;
  }
});

addForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(addForm));
  formData.available = addForm.elements.available.checked;

  try {
    library.addBook(formData);
    addError.textContent = "";
    addForm.reset();
    refresh();
  } catch (error) {
    addError.textContent = error.message;
  }
});

myList.addEventListener("click", event => {
  const button = event.target.closest('button[data-action="return"]');
  if (!button) return;

  const loanId = button.closest("li").dataset.loanId;
  act(() => library.returnBook(loanId));
});

const historyContainer = document.getElementById("my");
historyContainer.addEventListener("change", event => {
  const select = event.target.closest('select[data-action="rate"]');
  if (!select || !select.value) return;

  act(() => library.rateLoan(select.dataset.loanId, select.value));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    loginSection.classList.add("hidden");
  }
});

function firstTitleClickHandler() {
  document.querySelector("h1").classList.toggle("highlight");
}

function secondTitleClickHandler() {
  document.querySelector("h1").dataset.clicked = "true";
}

const pageTitle = document.querySelector("h1");
pageTitle.addEventListener("click", firstTitleClickHandler);
pageTitle.addEventListener("click", secondTitleClickHandler);
pageTitle.removeEventListener("click", firstTitleClickHandler);

document.addEventListener("click", event => {
  console.log(
    event.type,
    event.target.tagName,
    event.clientX,
    event.clientY
  );
});

renderAuth();
refresh();
renderMyBooks();
renderHistory();
