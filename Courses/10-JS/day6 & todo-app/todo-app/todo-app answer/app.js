// Day 6: Todo App — now with due dates, priorities, search, "mark all as
// done", drag-and-drop reordering, undo delete, and a stats bar.
//
// Same five-part layout as before. Steal it for your own small projects:
//   1. STATE    plain JS data, the one place the truth lives
//   2. STORAGE  load and save that state
//   3. ACTIONS  the functions that change the state, then call commit()
//   4. RENDER   rebuild the DOM from the state
//   5. EVENTS   listen to the user and call the actions
//
// New in Day 6:
//   - every todo has a priority (low/medium/high) and an optional due date
//   - new todos are inserted so the list stays sorted by priority
//     (high at the top); drag & drop lets you override that order
//   - typing in the search box filters the list live
//   - deleting shows a 5-second "Todo deleted. Undo" toast

// ---------------------------------------------------------------------
// DOM references (selected once and reused)
// ---------------------------------------------------------------------
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const dueInput = document.querySelector("#due-input");
const priorityInput = document.querySelector("#priority-input");
const formError = document.querySelector("#form-error");
const searchInput = document.querySelector("#search-input");
const markAllDoneBtn = document.querySelector("#mark-all-done");
const list = document.querySelector("#todo-list");
const template = document.querySelector("#todo-template");
const counter = document.querySelector("#counter");
const emptyState = document.querySelector("#empty-state");
const filtersNav = document.querySelector(".filters");
const clearDoneBtn = document.querySelector("#clear-done");
const themeToggle = document.querySelector("#theme-toggle");
const progressBar = document.querySelector("#progress-bar");
const progressFill = document.querySelector("#progress-fill");
const statsText = document.querySelector("#stats-text");
const toast = document.querySelector("#toast");
const undoBtn = document.querySelector("#undo-btn");

// ---------------------------------------------------------------------
// 2. STORAGE helpers
// ---------------------------------------------------------------------
const STORAGE_KEY = "day5.todos"; // same key as Day 5, so old data survives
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

// Old todos have no priority/due — give them safe defaults on load.
function normalizeTodo(t) {
  const priorities = ["low", "medium", "high"];
  return {
    id: t.id ?? crypto.randomUUID(),
    text: String(t.text ?? ""),
    done: Boolean(t.done),
    createdAt: t.createdAt ?? Date.now(),
    priority: priorities.includes(t.priority) ? t.priority : "medium",
    due: t.due || null, // "YYYY-MM-DD" string, or null
  };
}

// ---------------------------------------------------------------------
// 1. STATE
// ---------------------------------------------------------------------
let todos = load(STORAGE_KEY, []).map(normalizeTodo);
let filter = "all";       // "all" | "active" | "done"
let editingId = null;     // id of the todo being edited, or null
let searchQuery = "";     // lowercase text from the search box

// drag-and-drop, valid only between dragstart and dragend
let draggedId = null;    // id of the todo being dragged
let dropPosition = null; // "before" | "after" the todo under the pointer

// undo delete (one level deep, with a 5-second window)
let lastDeleted = null;  // { todo, index } of the most recent delete
let toastTimer = null;   // id of the 5s timeout

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// ---------------------------------------------------------------------
// 3. ACTIONS: the only places where the state changes
// ---------------------------------------------------------------------
function addTodo(text, priority, due) {
  const newTodo = {
    id: crypto.randomUUID(), // built-in unique id (needs https or localhost)
    text,
    done: false,
    createdAt: Date.now(),
    priority,
    due,
  };

  // Insert so the list stays sorted by priority (high first). Items with
  // equal priority keep the newest on top. Drag & drop can override this.
  const index = todos.findIndex(
    (t) => PRIORITY_RANK[t.priority] > PRIORITY_RANK[priority]
  );
  todos.splice(index === -1 ? todos.length : index, 0, newTodo);
  commit();
}

function toggleTodo(id) {
  todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  commit();
}

function deleteTodo(id) {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return;
  if (editingId === id) editingId = null;

  lastDeleted = { todo: todos[index], index }; // remember it for Undo
  todos = todos.filter((t) => t.id !== id);
  commit();
  showToast();
}

function undoDelete() {
  if (!lastDeleted) return;
  const { todo, index } = lastDeleted;
  const clamped = Math.min(index, todos.length); // in case things moved
  todos.splice(clamped, 0, todo);
  lastDeleted = null;
  hideToast();
  commit();
}

function updateTodoText(id, newText) {
  const text = newText.trim();
  editingId = null;
  if (!text) return deleteTodo(id); // an emptied todo gets removed
  todos = todos.map((t) => (t.id === id ? { ...t, text } : t));
  commit();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.done);
  commit();
}

function markAllDone() {
  todos = todos.map((t) => ({ ...t, done: true }));
  commit();
}

// Move `draggedId` to just before/after `targetId` in the array. Works even
// when filters or search hide some todos, because it uses ids, not positions.
function reorder(draggedId, targetId, position) {
  const from = todos.findIndex((t) => t.id === draggedId);
  if (from === -1) return;
  const [moved] = todos.splice(from, 1);
  let to = todos.findIndex((t) => t.id === targetId);
  if (to === -1) {
    todos.splice(from, 0, moved); // target vanished? put it back, do nothing
    return;
  }
  if (position === "after") to += 1;
  todos.splice(to, 0, moved);
  commit();
}

function setFilter(newFilter) {
  filter = newFilter;
  render(); // filter is UI state, so there's nothing to save
}

function setSearch(query) {
  searchQuery = query.trim().toLowerCase();
  render(); // search is UI state too
}

function commit() {
  save(STORAGE_KEY, todos);
  render();
}

// ---------------------------------------------------------------------
// Undo toast: visible for 5 seconds after a delete
// ---------------------------------------------------------------------
function showToast() {
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 5000); // the 5-second window
}

function hideToast() {
  clearTimeout(toastTimer);
  toastTimer = null;
  lastDeleted = null; // window closed: the delete is final
  toast.hidden = true;
}

// ---------------------------------------------------------------------
// Due-date helpers
// ---------------------------------------------------------------------
function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// Overdue = the due date is a day before today (a due date of today still
// counts as on time) and the todo isn't done yet.
function isOverdue(todo) {
  if (!todo.due || todo.done) return false;
  return startOfDay(todo.due) < startOfDay(Date.now());
}

function formatDue(due) {
  // "T00:00:00" makes the browser parse it as a local date, not UTC
  const d = new Date(due + "T00:00:00");
  const opts = { month: "short", day: "numeric" };
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
  return d.toLocaleDateString(undefined, opts);
}

// ---------------------------------------------------------------------
// 4. RENDER: state -> DOM
// ---------------------------------------------------------------------
function getVisibleTodos() {
  let visible = todos;
  if (filter === "active") visible = visible.filter((t) => !t.done);
  if (filter === "done") visible = visible.filter((t) => t.done);
  if (searchQuery) {
    visible = visible.filter((t) => t.text.toLowerCase().includes(searchQuery));
  }
  return visible;
}

function createTodoElement(todo) {
  const fragment = template.content.cloneNode(true);
  const li = fragment.querySelector(".todo-item");
  const checkbox = li.querySelector(".todo-check");
  const textEl = li.querySelector(".todo-text");
  const dot = li.querySelector(".priority-dot");
  const dueEl = li.querySelector(".todo-due");

  li.dataset.id = todo.id;
  li.classList.toggle("done", todo.done);
  li.classList.toggle("overdue", isOverdue(todo));
  checkbox.checked = todo.done;

  dot.classList.add(todo.priority);
  dot.title = `${todo.priority} priority`;

  if (todo.due) {
    dueEl.textContent = formatDue(todo.due);
    dueEl.dateTime = todo.due;
    dueEl.title = `Due ${dueEl.textContent}`;
  } else {
    dueEl.hidden = true;
  }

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

function render() {
  const visible = getVisibleTodos();

  list.replaceChildren(...visible.map(createTodoElement));

  const activeCount = todos.filter((t) => !t.done).length;
  counter.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;

  // Stats line + progress bar: "You've completed 12 of 20 todos (60%)"
  const total = todos.length;
  const doneCount = total - activeCount;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  statsText.textContent = `You've completed ${doneCount} of ${total} todos (${percent}%)`;
  progressFill.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", percent);

  markAllDoneBtn.disabled = total === 0 || activeCount === 0;
  emptyState.hidden = visible.length > 0;
  if (visible.length === 0) {
    emptyState.textContent = searchQuery
      ? "No todos match your search."
      : "Nothing here. Enjoy your day! 🎉";
  }
  clearDoneBtn.hidden = doneCount === 0;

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
  addTodo(text, priorityInput.value, dueInput.value || null);
  input.value = "";
  dueInput.value = ""; // the priority select keeps its value on purpose
  input.focus();
});

// Hide the error as soon as the user starts typing again
input.addEventListener("input", () => {
  formError.hidden = true;
});

// Live search: filter as you type
searchInput.addEventListener("input", () => {
  setSearch(searchInput.value);
});

// "Mark all as done"
markAllDoneBtn.addEventListener("click", () => {
  if (markAllDoneBtn.disabled) return;
  markAllDone();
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

// ---------------------------------------------------------------------
// Drag and drop reordering (HTML5 DnD, delegated on the list)
//
//   dragstart  fires on the item you pick up — remember which one it is
//   dragover   fires constantly while dragging — must preventDefault()
//              or the browser refuses the drop; also mark the target
//   drop       fires on release — do the actual reorder
//   dragend    fires on the dragged item no matter how the drag ended,
//              so it's the place to clean up
// ---------------------------------------------------------------------
list.addEventListener("dragstart", (e) => {
  const li = e.target.closest(".todo-item");
  if (!li) return;
  draggedId = li.dataset.id;
  // Firefox won't start a drag unless some data is set:
  e.dataTransfer.setData("text/plain", draggedId);
  e.dataTransfer.effectAllowed = "move";
  li.classList.add("dragging");
});

list.addEventListener("dragover", (e) => {
  e.preventDefault(); // without this, `drop` never fires
  if (!draggedId) return;
  e.dataTransfer.dropEffect = "move";

  const li = e.target.closest(".todo-item");
  list.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
  if (!li || li.dataset.id === draggedId) return;

  li.classList.add("drag-over");
  // Pointer in the top half -> drop before it, bottom half -> drop after it
  const rect = li.getBoundingClientRect();
  dropPosition = e.clientY - rect.top < rect.height / 2 ? "before" : "after";
});

list.addEventListener("drop", (e) => {
  e.preventDefault();
  if (!draggedId) return;

  const li = e.target.closest(".todo-item");
  if (li && li.dataset.id !== draggedId) {
    reorder(draggedId, li.dataset.id, dropPosition);
  } else if (!li) {
    // Dropped on the empty space below the list -> move to the very end
    const from = todos.findIndex((t) => t.id === draggedId);
    if (from !== -1) todos.push(...todos.splice(from, 1));
    commit();
  }
  cleanupDrag();
});

list.addEventListener("dragend", cleanupDrag); // fires even after a cancelled drop

function cleanupDrag() {
  draggedId = null;
  dropPosition = null;
  list.querySelectorAll(".dragging, .drag-over").forEach((el) =>
    el.classList.remove("dragging", "drag-over")
  );
}

// ---------------------------------------------------------------------
// Undo toast
// ---------------------------------------------------------------------
undoBtn.addEventListener("click", undoDelete);

// ---------------------------------------------------------------------
// Filters (delegation again)
// ---------------------------------------------------------------------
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

// Keyboard shortcut: press "/" anywhere to jump to the search box
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    searchInput.focus();
  }
});

// ---------------------------------------------------------------------
// Start the app
// ---------------------------------------------------------------------
applyTheme(load(THEME_KEY, "light"));
render();
