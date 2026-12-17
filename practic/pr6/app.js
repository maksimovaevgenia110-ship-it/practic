const library = new Library();

const $searchForm = $("#search-form");
const $searchInput = $searchForm.find('[name="q"]');
const $genreSelect = $searchForm.find('[name="genre"]');
const $booksBody = $("#books tbody");
const $booksHead = $("#books thead");
const $authBlock = $("#auth");
const $loginSection = $("#login");
const $loginForm = $("#login-form");
const $loginError = $("#login-error");
const $addForm = $("#add-form");
const $addError = $("#add-error");
const $myList = $("#my-list");
const $historyContainer = $("#my");

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

const originalTitle = document.title;

function showMessage(message) {
  let $message = $("#action-message");

  if (!$message.length) {
    $message = $("<p>", {
      id: "action-message",
      class: "error"
    });
    $("main").prepend($message);
  }

  $message.text(message);
}

function renderAuth() {
  $authBlock.empty();

  const greeting = library.currentUser
    ? `здравствуйте, ${library.currentUser.name}! `
    : "гость. ";

  const $label = $("<span>").text(greeting);
  const $button = $("<button>", {
    type: "button"
  })
    .attr("data-action", library.currentUser ? "logout" : "show-login")
    .text(library.currentUser ? "выйти" : "войти");

  $authBlock.append($label, $button);
}

function createRow(book) {
  const $row = $("<tr>", { class: "book" })
    .attr({
      "data-id": book.id,
      "data-genre": book.genre,
      "data-available": book.available
    });

  $row.append(
    $("<td>", { class: "title" }).text(book.title),
    $("<td>", { class: "author" }).text(book.author),
    $("<td>", { class: "year" }).text(book.year),
    $("<td>", { class: "genre" }).text(book.genre),
    $("<td>", { class: "rating" }).text(book.rating)
  );

  const $button = $("<button>", {
    type: "button",
    class: "take"
  })
    .attr("data-book-id", book.id)
    .text(book.available ? "взять" : "выдана")
    .prop("disabled", !book.available);

  $row.append($("<td>").append($button));
  $row.toggleClass("unavailable", !book.available);

  return $row;
}

function renderCatalog(books) {
  $booksBody.empty();

  books.forEach(book => {
    $booksBody.append(createRow(book));
  });
}

function refresh() {
  renderCatalog(library.find(state));
}

function renderMyBooks() {
  $myList.empty();

  if (!library.currentUser) return;

  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;

    const $item = $("<li>").attr("data-loan-id", loan.id);
    const $title = $("<span>").text(
      `${book.title} — взята ${loan.takenAt}`
    );
    const $returnButton = $("<button>", {
      type: "button"
    })
      .attr("data-action", "return")
      .text("вернуть");

    $item.append($title, " ", $returnButton);
    $myList.append($item);
  });
}

function renderHistory() {
  let $historyTitle = $("#history-title");
  let $historyList = $("#history");

  if (!$historyTitle.length) {
    $historyTitle = $("<h3>", {
      id: "history-title"
    }).text("история");

    $historyList = $("<ul>", {
      id: "history"
    });

    $myList.after($historyTitle, $historyList);
  }

  $historyList.empty();

  if (!library.currentUser) return;

  library.getHistory(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;

    const $item = $("<li>");
    const $title = $("<span>").text(`${book.title} — `);
    const $stars = $("<span>", {
      class: "star"
    }).text(
      loan.rating
        ? "★".repeat(loan.rating) + "☆".repeat(5 - loan.rating)
        : "не оценена"
    );

    const $rating = $("<select>", {
      "aria-label": "оценка книги"
    }).attr({
      "data-action": "rate",
      "data-loan-id": loan.id
    });

    $rating.append(
      $("<option>", { value: "" }).text("оценить")
    );

    for (let value = 1; value <= 5; value++) {
      $rating.append(
        $("<option>", {
          value,
          selected: loan.rating === value
        }).text("★".repeat(value))
      );
    }

    $item.append($title, $stars, " ", $rating);
    $historyList.append($item);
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

function readForm($form) {
  const values = {};

  $form.serializeArray().forEach(({ name, value }) => {
    values[name] = value;
  });

  return values;
}

$searchInput.on("input", function () {
  state.query = $(this).val();
  refresh();
});

$genreSelect.on("change", function () {
  state.genre = $(this).val();
  refresh();
});

$searchForm.on("submit", function (event) {
  event.preventDefault();
  state.query = $searchInput.val();
  state.genre = $genreSelect.val();
  refresh();
});

$booksHead.on("click", "th[data-sort]", function () {
  const sortKey = $(this).data("sort");

  if (state.sortKey === sortKey) {
    state.sortDir *= -1;
  } else {
    state.sortKey = sortKey;
    state.sortDir = 1;
  }

  refresh();
});

$booksBody.on("click", "button.take", function () {
  const bookId = $(this).data("book-id");
  act(() => library.takeBook(bookId));
});

$authBlock.on("click", "button[data-action]", function () {
  const action = $(this).data("action");

  if (action === "show-login") {
    $loginSection.removeClass("hidden").stop(true, true).slideDown(200);
  }

  if (action === "logout") {
    library.logout();
    $loginSection.addClass("hidden").hide();
    renderAuth();
    renderMyBooks();
    renderHistory();
  }
});

$loginForm.on("submit", function (event) {
  event.preventDefault();
  const values = readForm($loginForm);

  try {
    library.login(values.login, values.password);
    $loginError.text("");
    $loginForm.trigger("reset");
    $loginSection.addClass("hidden").stop(true, true).slideUp(200);
    renderAuth();
    renderMyBooks();
    renderHistory();
  } catch (error) {
    $loginError.text(error.message);
  }
});

$addForm.on("submit", function (event) {
  event.preventDefault();
  const values = readForm($addForm);
  values.available = $addForm.find('[name="available"]').prop("checked");

  try {
    library.addBook(values);
    $addError.text("");
    $addForm.trigger("reset");
    refresh();
  } catch (error) {
    $addError.text(error.message);
  }
});

$myList.on("click", 'button[data-action="return"]', function () {
  const loanId = $(this).closest("li").data("loan-id");
  act(() => library.returnBook(loanId));
});

$historyContainer.on("change", 'select[data-action="rate"]', function () {
  const $select = $(this);
  const rating = $select.val();

  if (!rating) return;

  act(() => library.rateLoan($select.data("loan-id"), rating));
});

$(document).on("keydown", function (event) {
  if (event.key === "Escape") {
    $loginSection.addClass("hidden").stop(true, true).slideUp(200);
  }
});

$(window).on("resize", function () {
  console.log(window.innerWidth);
});

$(document).on("visibilitychange", function () {
  document.title = document.hidden ? "Вернись" : originalTitle;
});

const $heading = $("h1").first();

function firstHeadingHandler() {
  $heading.addClass("highlight");
}

function secondHeadingHandler() {
  $heading.removeClass("highlight");
}

$heading.on("click", firstHeadingHandler);
$heading.on("click", secondHeadingHandler);
$heading.off("click", secondHeadingHandler);

$(document).on("click", function (event) {
  console.log(event.type, event.target.tagName, event.clientX, event.clientY);
});

async function init() {
  try {
    await library.load();
    renderAuth();
    refresh();
    renderMyBooks();
    renderHistory();
  } catch (error) {
    showMessage(`Не удалось загрузить данные: ${error.message}`);
  }
}

init();
