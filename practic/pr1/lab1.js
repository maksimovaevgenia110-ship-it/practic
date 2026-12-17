console.group("1.1. Паспорт страницы");

console.log("Адрес страницы:", location.href);
const pageFileName = location.pathname.split("/").pop();
console.log("Имя файла:", pageFileName);

console.log("Язык браузера:", navigator.language);
console.log("Ширина окна:", window.innerWidth);
console.log("Высота окна:", window.innerHeight);
console.log("Есть интернет:", navigator.onLine);

const userName = prompt("Введите ваше имя:");
console.log("Имя пользователя:", userName === null ? "Аноним" : userName);
setTimeout(() => {
  location.hash = "#my";

  setTimeout(() => {
    location.hash = "#catalog";
  }, 3000);
}, 3000);
let secondsOnPage = 0;

const pageTimer = setInterval(() => {
  secondsOnPage++;
  console.log(`Вы на странице ${secondsOnPage} с`);

  if (secondsOnPage === 10) {
    clearInterval(pageTimer);
  }
}, 1000);

console.groupEnd();
console.group("1.2. Карта страницы");

const nav = document.querySelector("nav");
const myList = document.getElementById("my-list");
const mySection = document.getElementById("my");
const main = document.querySelector("main");

console.log("nav — childNodes:", nav.childNodes.length);
console.log("nav — children:", nav.children.length);

console.log("#my-list — childNodes:", myList.childNodes.length);
console.log("#my-list — children:", myList.children.length);

console.log("#my — childNodes:", mySection.childNodes.length);
console.log("#my — children:", mySection.children.length);

console.log("main — childNodes:", main.childNodes.length);
console.log("main — children:", main.children.length);
console.log("#my-list — nodeType первого дочернего узла:", myList.firstChild.nodeType);
console.log("#my-list — nodeType последнего дочернего узла:", myList.lastChild.nodeType);
function countNodes(node) {
  const counts = { 1: 0, 3: 0 };

  if (node.nodeType === 1 || node.nodeType === 3) {
    counts[node.nodeType]++;
  }

  for (const child of node.childNodes) {
    const childCounts = countNodes(child);
    counts[1] += childCounts[1];
    counts[3] += childCounts[3];
  }

  return counts;
}

console.log("countNodes(#my-list):", countNodes(myList));
console.groupEnd();
console.group("1.3. Навигация по таблице");

const table = document.getElementById("books");
const columnNames = Array.from(table.tHead.rows[0].cells, cell => cell.textContent.trim());
console.log("Названия колонок:", columnNames);
const thirdBookAuthor = table.tBodies[0].rows[2].cells[1].textContent.trim();
console.log("Автор третьей книги:", thirdBookAuthor);
for (const row of table.tBodies[0].rows) {
  const title = row.cells[0].textContent.trim();
  const year = row.cells[2].textContent.trim();
  console.log(`${title} — ${year}`);
}
const lastBookRow = table.tBodies[0].lastElementChild;
console.log(
  "Последняя книга:",
  lastBookRow.cells[0].textContent.trim()
);
let currentRow = table.tBodies[0].firstElementChild;

while (currentRow) {
  console.log("data-id:", currentRow.getAttribute("data-id"));
  currentRow = currentRow.nextElementSibling;
}
let oldestBook = null;

for (const row of table.tBodies[0].rows) {
  const year = Number(row.cells[2].textContent.trim());

  if (oldestBook === null || year < oldestBook.year) {
    oldestBook = {
      title: row.cells[0].textContent.trim(),
      year: year
    };
  }
}

console.log("Самая старая книга:", `${oldestBook.title} (${oldestBook.year})`);
console.groupEnd();
console.group("1.4. Поиск селекторами");
const allBookTitles = Array.from(
  document.querySelectorAll("#books .book .title"),
  element => element.textContent.trim()
);
console.log("1. Все названия книг:", allBookTitles);
const availableBooksCount = document.querySelectorAll(
  '#books tbody tr.book[data-available="true"]'
).length;
console.log("2. Количество доступных книг:", availableBooksCount);
const issuedBookTitles = Array.from(
  document.querySelectorAll('#books tbody tr.book[data-available="false"] .title'),
  element => element.textContent.trim()
);
console.log("3. Названия выданных книг:", issuedBookTitles);
const fantasyBookTitles = Array.from(
  document.querySelectorAll('#books tbody tr.book[data-genre="Фантастика"] .title'),
  element => element.textContent.trim()
);
console.log("4. Книги жанра «Фантастика»:", fantasyBookTitles);
const bulgakovBooks = Array.from(document.querySelectorAll("#books tbody tr.book"))
  .filter(row => row.querySelector(".author").textContent.includes("Булгаков"))
  .map(row => row.querySelector(".title").textContent.trim());
console.log("5. Книги Булгакова:", bulgakovBooks);
const lastTableRow = document.querySelector("#books tbody tr:last-child");
console.log("6. Последняя строка таблицы:", lastTableRow);
const evenTableRows = document.querySelectorAll("#books tbody tr:nth-child(even)");
console.log("7. Чётные строки:", evenTableRows);
const sortableHeaders = document.querySelectorAll("#books th[data-sort]");
console.log("8. Сортируемые заголовки:", sortableHeaders);
const anchorLinks = document.querySelectorAll('a[href^="#"]');
console.log("9. Ссылки-якоря:", anchorLinks);
const requiredAddFields = document.querySelectorAll("#add-form [required]");
console.log("10. Обязательные поля формы:", requiredAddFields);
function titlesByGenre(genre) {
  return Array.from(document.querySelectorAll("#books tbody tr.book"))
    .filter(row => row.dataset.genre === genre)
    .map(row => row.querySelector(".title").textContent.trim());
}

console.log("titlesByGenre('Роман'):", titlesByGenre("Роман"));
console.log("titlesByGenre('Фантастика'):", titlesByGenre("Фантастика"));
console.log("titlesByGenre('Повесть'):", titlesByGenre("Повесть"));
console.groupEnd();
console.group("1.5. Очистка таблицы");
function clearBooksMethod1() {
  document.querySelectorAll("#books .book").forEach(row => row.remove());
  console.log(
    "Способ 1. Осталось элементов .book:",
    document.getElementsByClassName("book").length
  );
}
function clearBooksMethod2() {
  document.querySelector("#books tbody").innerHTML = "";
  console.log(
    "Способ 2. Осталось элементов .book:",
    document.getElementsByClassName("book").length
  );
}

console.log("Для проверки способа 1 выполните clearBooksMethod1(), затем F5.");
console.log("Для проверки способа 2 выполните clearBooksMethod2(), затем F5.");
console.groupEnd();
console.log("1.6. Функции разведчика подключаются из scout.js.");
