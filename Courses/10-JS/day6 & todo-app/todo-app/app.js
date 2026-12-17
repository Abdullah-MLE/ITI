// Day 5: Todo App
//
// It's split into five parts. Steal this layout for your own small projects:
//   1. STATE    plain JS data, the one place the truth lives
//   2. STORAGE  load and save that state
//   3. ACTIONS  the functions that change the state, then call commit()
//   4. RENDER   rebuild the DOM from the state
//   5. EVENTS   listen to the user and call the actions
//
// (The parts appear in the file in a slightly different order, because the
// storage helpers have to exist before the state can be loaded.)

// ---------------------------------------------------------------------
// DOM references (selected once and reused)
// ---------------------------------------------------------------------
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const formError = document.querySelector("#form-error");
const list = document.querySelector("#todo-list");
const template = document.querySelector("#todo-template");
const counter = document.querySelector("#counter");
const emptyState = document.querySelector("#empty-state");
const filtersNav = document.querySelector(".filters");
const clearDoneBtn = document.querySelector("#clear-done");
const themeToggle = document.querySelector("#theme-toggle");

// ---------------------------------------------------------------------
// 2. STORAGE helpers
// ---------------------------------------------------------------------
const STORAGE_KEY = "day5.todos";
const THEME_KEY = "day5.theme";

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// ---------------------------------------------------------------------
// 1. STATE
// ---------------------------------------------------------------------
let todos = load(STORAGE_KEY, []); // [{ id, text, done, createdAt }, {..}, {..}, ..]
let filter = "all"; // "all" | "active" | "done"
let editingId = null; // id of the todo being edited, or null

// ---------------------------------------------------------------------
// 3. ACTIONS: the only places where the state changes
// ---------------------------------------------------------------------
function addTodo(text) {
  const newTodo = {
    id: crypto.randomUUID(), // built-in unique id (needs https or localhost)
    text,
    done: false,
    createdAt: Date.now(),
  };
  todos = [newTodo, ...todos]; // newest first
  commit();
}

function toggleTodo(id) {
  todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  commit();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  commit();
}

function updateTodoText(id, newText) {
  const text = newText.trim();
  // ? why <<<<------------------ ?????????
  editingId = null;
  if (!text) return deleteTodo(id); // an emptied todo gets removed
  todos = todos.map((t) => (t.id === id ? { ...t, text } : t));
  commit();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.done);
  commit();
}

function setFilter(newFilter) {
  filter = newFilter;
  render(); // filter is UI state, so there's nothing to save
}

function commit() {
  save(STORAGE_KEY, todos);
  render();
}

// ---------------------------------------------------------------------
// 4. RENDER: state -> DOM
// ---------------------------------------------------------------------
function render() {
  const visible = getVisibleTodos();

  list.replaceChildren(...visible.map(createTodoElement));

  const activeCount = todos.filter((t) => !t.done).length;
  counter.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;

  emptyState.hidden = visible.length > 0;
  clearDoneBtn.hidden = !todos.some((t) => t.done);

  filtersNav.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });

  // If we're editing, focus the edit box and put the cursor at the end
  const editInput = list.querySelector(".todo-edit");
  if (editInput) {
    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);
  }
}

function getVisibleTodos() {
  if (filter === "active") return todos.filter((t) => !t.done);
  if (filter === "done") return todos.filter((t) => t.done);
  return todos;
}

function createTodoElement(todo) {
  const fragment = template.content.cloneNode(true);
  const li = fragment.querySelector(".todo-item");
  const checkbox = li.querySelector(".todo-check");
  const textEl = li.querySelector(".todo-text");

  li.dataset.id = todo.id;
  li.classList.toggle("done", todo.done);
  checkbox.checked = todo.done;

  if (todo.id === editingId) {
    const editInput = document.createElement("input");
    editInput.className = "todo-edit";
    editInput.value = todo.text;
    textEl.replaceWith(editInput);
  } else {
    textEl.textContent = todo.text; // textContent, so it's safe from XSS
  }

  return li;
}

// ---------------------------------------------------------------------
// 5. EVENTS
// ---------------------------------------------------------------------

// Add a todo
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();

  if (!text) {
    formError.textContent = "Please type something first.";
    formError.hidden = false;
    return;
  }

  formError.hidden = true;
  addTodo(text);
  input.value = "";
  input.focus();
});

// Hide the error as soon as the user starts typing again
input.addEventListener("input", () => {
  formError.hidden = true;
});

// Event delegation: one listener handles every todo, including ones added later
list.addEventListener("click", (e) => {
  const li = e.target.closest(".todo-item");
  if (!li) return;
  const { id } = li.dataset;

  if (e.target.closest(".todo-delete")) deleteTodo(id);
  else if (e.target.matches(".todo-check")) toggleTodo(id);
});

// Double-click to edit
list.addEventListener("dblclick", (e) => {
  const textEl = e.target.closest(".todo-text");
  if (!textEl) return;
  editingId = textEl.closest(".todo-item").dataset.id;
  render();
});

// Save with Enter, cancel with Escape
list.addEventListener("keydown", (e) => {
  if (!e.target.matches(".todo-edit")) return;
  const id = e.target.closest(".todo-item").dataset.id;

  if (e.key === "Enter") updateTodoText(id, e.target.value);
  if (e.key === "Escape") {
    editingId = null;
    render();
  }
});

// Clicking somewhere else also saves the edit.
// `focusout` bubbles (unlike `blur`), so delegation works.
list.addEventListener("focusout", (e) => {
  if (!e.target.matches(".todo-edit") || editingId === null) return;
  const id = e.target.closest(".todo-item").dataset.id;
  updateTodoText(id, e.target.value);
});

// Filters (delegation again)
filtersNav.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (btn) setFilter(btn.dataset.filter);
});

clearDoneBtn.addEventListener("click", () => {
  const doneCount = todos.filter((t) => t.done).length;
  if (confirm(`Delete ${doneCount} completed todo(s)?`)) clearCompleted();
});

// Dark mode, remembered in localStorage
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
}

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  save(THEME_KEY, next);
});

// Keyboard shortcut: press "/" anywhere to jump to the input
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    input.focus();
  }
});

// ---------------------------------------------------------------------
// Start the app
// ---------------------------------------------------------------------
applyTheme(load(THEME_KEY, "light"));
render();
