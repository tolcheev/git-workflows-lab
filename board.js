"use strict";

const boardSettings = {
  boardTitle: "QA Board / Release checks",
  severityFilter: false,
  compactMode: false,
};

const tasks = [
  { id: "QA-101", title: "Проверить вход с верным паролем", severity: "critical", status: "todo", note: "После входа открывается личный кабинет." },
  { id: "QA-102", title: "Проверить оплату заказа", severity: "high", status: "progress", note: "Повторный клик не создаёт второй платёж." },
  { id: "QA-103", title: "Проверить пустую корзину", severity: "medium", status: "todo", note: "Видна ссылка на каталог." },
  { id: "QA-104", title: "Проверить подпись кнопки", severity: "low", status: "done", note: "Текст совпадает с макетом." },
  { id: "QA-105", title: "Проверить выход из аккаунта", severity: "high", status: "done", note: "Закрытая страница больше не доступна." },
  { id: "QA-106", title: "Проверить поиск по номеру заказа", severity: "medium", status: "progress", note: "В выдаче только подходящий заказ." },
];

const columns = [
  { id: "todo", title: "К проверке" },
  { id: "progress", title: "Проверяем" },
  { id: "done", title: "Готово" },
];

const board = document.querySelector("#board");
const filter = document.querySelector("#severity-filter");
document.querySelector("#board-title").textContent = boardSettings.boardTitle;
document.querySelector("#severity-control").hidden = !boardSettings.severityFilter;
document.querySelector("#view-mode").textContent = boardSettings.compactMode ? "Компактный вид" : "Обычный вид";
board.classList.toggle("compact", boardSettings.compactMode);

function renderBoard() {
  const visible = tasks.filter((task) => !boardSettings.severityFilter || filter.value === "all" || task.severity === filter.value);
  board.replaceChildren();
  for (const column of columns) {
    const section = document.createElement("section");
    section.className = "column";
    const heading = document.createElement("h2");
    const items = visible.filter((task) => task.status === column.id);
    heading.textContent = `${column.title} · ${items.length}`;
    section.append(heading);
    for (const task of items) {
      const card = document.createElement("article");
      card.className = "card";
      const meta = document.createElement("p");
      meta.className = "card-meta";
      meta.textContent = `${task.id} / ${task.severity.toUpperCase()}`;
      const title = document.createElement("h3");
      title.textContent = task.title;
      const note = document.createElement("p");
      note.className = "card-note";
      note.textContent = task.note;
      card.append(meta, title, note);
      section.append(card);
    }
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "Нет задач с этим уровнем Severity.";
      section.append(empty);
    }
    board.append(section);
  }
  document.querySelector("#result-count").textContent = `Показано задач: ${visible.length} из ${tasks.length}`;
}

filter.addEventListener("change", renderBoard);
renderBoard();
