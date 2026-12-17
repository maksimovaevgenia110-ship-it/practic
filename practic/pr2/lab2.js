document.querySelector("h1").textContent = "библиотека колледжа";
document.getElementById("year").textContent = new Date().getFullYear();

const auth = document.getElementById("auth");
auth.textContent = "здравствуйте, анна!";
auth.insertAdjacentHTML("beforeend", '<a href="#">выйти</a>');

auth.textContent = "здравствуйте, <b>анна</b>!";
auth.insertAdjacentHTML("beforeend", '<a href="#">выйти</a>');
auth.innerHTML = "здравствуйте, <b>анна</b>!";
auth.insertAdjacentHTML("beforeend", '<a href="#">выйти</a>');
const sortableValues = Array.from(
  document.querySelectorAll("th[data-sort]"),
  th => th.getAttribute("data-sort")
);
console.log(sortableValues);

document.querySelectorAll(".take").forEach(button => {
  button.setAttribute(
    "title",
    button.disabled ? "книга выдана" : "взять книгу"
  );
});

const book6 = document.querySelector('#books tr[data-id="6"]');
book6.dataset.available = "true";

const book6Button = book6.querySelector(".take");
book6Button.disabled = false;
book6Button.textContent = "взять";

const bookData = Array.from(document.querySelectorAll("#books tbody tr.book"))
  .map(row => ({ ...row.dataset }));

function convertDataTypes(data) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (value === "true") return [key, true];
      if (value === "false") return [key, false];
      if (value.trim() !== "" && !Number.isNaN(Number(value))) {
        return [key, Number(value)];
      }
      return [key, value];
    })
  );
}

const convertedBookData = bookData.map(convertDataTypes);
const bookRows = Array.from(document.querySelectorAll("#books tbody tr.book"));

bookRows.forEach(row => {
  const rating = Number(row.querySelector(".rating").textContent.trim());

  if (rating >= 4.5) {
    row.classList.add("highlight");
  }
});

const login = document.getElementById("login");
login.classList.remove("hidden");
login.classList.add("hidden");

const firstBookRow = document.querySelector("#books tbody tr.book");
console.log(firstBookRow.classList.contains("highlight"));
console.log(firstBookRow.className);

document.querySelectorAll('#books tbody tr.book[data-available="false"]').forEach(row => {
  row.style.opacity = "0.5";
});

document.querySelectorAll("#books tbody tr.book").forEach(row => {
  row.style.removeProperty("opacity");
});

const zebraStyle = document.createElement("style");
zebraStyle.textContent = ".odd { background: #f4f4f4; }";
document.head.append(zebraStyle);

document.querySelectorAll("#books tbody tr.book").forEach((row, index) => {
  if (index % 2 === 0) {
    row.classList.add("odd");
  }
});
const myList = document.getElementById("my-list");

const hyperionItem = document.createElement("li");
hyperionItem.textContent = "гиперион";
myList.append(hyperionItem);

const warAndPeaceItem = document.createElement("li");
warAndPeaceItem.textContent = "война и мир";
myList.prepend(warAndPeaceItem);

const dogHeartItem = document.createElement("li");
dogHeartItem.textContent = "собачье сердце";
myList.firstElementChild.after(dogHeartItem);

myList.lastElementChild.remove();

const solarisItem = document.createElement("li");
solarisItem.textContent = "солярис";
myList.children[1].replaceWith(solarisItem);

const firstCatalogRow = document.querySelector("#books tbody tr.book");
const copiedRow = firstCatalogRow.cloneNode(true);
copiedRow.dataset.id = "7";
copiedRow.querySelector(".title").textContent = "копия";
document.querySelector("#books tbody").append(copiedRow);

myList.insertAdjacentHTML("beforebegin", '<p>начало списка</p>');
myList.insertAdjacentHTML("afterbegin", "<li>добавлено в начало</li>");
myList.insertAdjacentHTML("beforeend", "<li>добавлено в конец</li>");
myList.insertAdjacentHTML("afterend", "<p>конец списка</p>");
function createRow(book) {
  const row = document.createElement("tr");
  row.classList.add("book");
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  const titleCell = document.createElement("td");
  titleCell.className = "title";
  titleCell.textContent = book.title;

  const authorCell = document.createElement("td");
  authorCell.className = "author";
  authorCell.textContent = book.author;

  const yearCell = document.createElement("td");
  yearCell.className = "year";
  yearCell.textContent = book.year;

  const genreCell = document.createElement("td");
  genreCell.className = "genre";
  genreCell.textContent = book.genre;

  const ratingCell = document.createElement("td");
  ratingCell.className = "rating";
  ratingCell.textContent = book.rating;

  const actionCell = document.createElement("td");
  const button = document.createElement("button");
  button.className = "take";
  button.type = "button";
  button.textContent = book.available ? "взять" : "выдана";
  button.disabled = !book.available;
  actionCell.append(button);

  row.append(
    titleCell,
    authorCell,
    yearCell,
    genreCell,
    ratingCell,
    actionCell
  );

  return row;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  const rows = list.map(book => {
    const row = createRow(book);
    const rating = Number(book.rating);

    if (rating >= 4.7) {
      row.classList.add("top");
    }

    const ratingCell = row.querySelector(".rating");
    ratingCell.dataset.value = book.rating;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;
    ratingCell.textContent =
      "★".repeat(fullStars) +
      (hasHalfStar ? "☆" : "") +
      "☆".repeat(5 - fullStars - (hasHalfStar ? 1 : 0));

    return row;
  });

  tbody.replaceChildren(...rows);
}

renderCatalog(books);
renderCatalog(books.filter(book => book.available));
renderCatalog(books.filter(book => book.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year));
renderCatalog([]);
renderCatalog([{
  id: 8,
  title: "<i>Тест</i>",
  author: "тестовый автор",
  year: 2026,
  genre: "Роман",
  available: true,
  rating: 4.8
}]);
function renderMyBooks(userId) {
  const myBooksList = document.getElementById("my-list");

  const userLoans = loans.filter(
    loan => loan.userId === userId && loan.returnedAt === null
  );

  const items = userLoans.map(loan => {
    const book = books.find(item => item.id === loan.bookId);
    const li = document.createElement("li");
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    return li;
  });

  myBooksList.replaceChildren(...items);
}

renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);

const historyTitle = document.createElement("h3");
historyTitle.textContent = "история";

const historyList = document.createElement("ul");
historyList.id = "history";

const returnedLoans = loans.filter(
  loan => loan.userId === 1 && loan.returnedAt !== null
);

returnedLoans.forEach(loan => {
  const book = books.find(item => item.id === loan.bookId);
  const item = document.createElement("li");
  item.textContent = `${book.title} — ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`;
  historyList.append(item);
});

myList.after(historyTitle, historyList);
