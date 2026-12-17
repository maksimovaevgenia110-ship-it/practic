function getBookRows() {
  return Array.from(document.querySelectorAll("tr.book"));
}
function getRowByBookId(id) {
  return getBookRows().find(row => row.dataset.id === String(id)) || null;
}
function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent.trim());
}
function findByAuthor(text) {
  const searchText = String(text).toLowerCase();

  return getBookRows()
    .filter(row =>
      row.querySelector(".author").textContent.toLowerCase().includes(searchText)
    )
    .map(row => row.querySelector(".title").textContent.trim());
}
function getRowFromButton(btn) {
  return btn.closest("tr");
}
function readBooks() {
  return getBookRows().map(row => ({
    id: Number(row.dataset.id),
    title: row.querySelector(".title").textContent.trim(),
    author: row.querySelector(".author").textContent.trim(),
    year: Number(row.querySelector(".year").textContent.trim()),
    genre: row.dataset.genre,
    available: row.dataset.available === "true",
    rating: Number(row.querySelector(".rating").textContent.trim())
  }));
}
function getMyBookIds() {
  const myList = document.getElementById("my-list");

  return Array.from(myList.children, item => Number(item.dataset.bookId));
}
