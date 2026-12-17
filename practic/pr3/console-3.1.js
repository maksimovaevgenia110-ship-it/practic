const booksBody = document.querySelector("#books tbody");
const lastRow = booksBody.lastElementChild;
booksBody.prepend(lastRow);

const sortedRows = [...booksBody.children].sort((a, b) =>
  a.querySelector(".title").textContent.localeCompare(
    b.querySelector(".title").textContent,
    "ru"
  )
);
booksBody.append(...sortedRows);

const myList = document.getElementById("my-list");
const template = document.createElement("template");
template.innerHTML = "<li></li>";

const firstItem = template.content.cloneNode(true);
firstItem.querySelector("li").textContent = "гиперион";

const secondItem = template.content.cloneNode(true);
secondItem.querySelector("li").textContent = "солярис";

myList.append(firstItem, secondItem);
