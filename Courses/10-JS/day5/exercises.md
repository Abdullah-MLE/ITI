# Day 5: Exercises

Everything today happens in `playground.html`, which already has the HTML and CSS you need.

1. Make a file called `exercises.js` in the same folder.
2. Open `playground.html` with Live Server.
3. Write all your code in `exercises.js`, and leave the HTML alone unless a task says otherwise.

Tasks 1 to 6 are for everyone; 7 to 10 are bonus. The bigger piece of work is the Todo App: read through `todo-app/`, then pick some of the extensions at the bottom of this page.

---

### Task 1: Highlight

When `#highlight-btn` is clicked:

- change the text of `#main-title` to `"DOM is fun!"`
- toggle the class `highlight` on it (a second click removes it)
- switch the button's text between `"Remove highlight"` and `"Highlight title"` to match

### Task 2: Counter

Make the three buttons in `#task2` work: `−`, `Reset` and `+`.

- Use a single event listener on `.counter-buttons` (delegation) and read `data-action`.
- When the count is negative, `#count` gets the class `negative`. When it's positive, `positive`. At zero, neither.

### Task 3: Character counter

While the user types in `#tweet`:

- update `#char-count` to show how many of the 140 characters are left
- add the class `warning` once fewer than 20 are left
- add `danger` (and drop `warning`) once it goes below 0

Which event fires on every keystroke?

### Task 4: Render a table

Render this array into `#users-body`, using `createElement` and `textContent` (not `innerHTML`):

```js
const users = [
  { name: "Ali Hassan", email: "ali@example.com", role: "admin" },
  { name: "Mona Adel", email: "mona@example.com", role: "editor" },
  { name: "Omar Khaled", email: "omar@example.com", role: "viewer" },
];
```

If you have time: clicking a row logs that user's object. (Hint: `data-index` and delegation.)

### Task 5: Tabs

Clicking a tab button shows the panel that matches it (`data-tab="css"` goes with `data-panel="css"`) and hides the rest. The active button gets the class `active`. One listener only.

### Task 6: Form validation

When `#register-form` is submitted (and without letting the page reload), check:

| Field    | Rule                                    | Message                                       |
| -------- | --------------------------------------- | --------------------------------------------- |
| username | at least 3 characters                   | "Username must be at least 3 characters"      |
| email    | contains `@`, with a `.` somewhere after it | "Please enter a valid email"              |
| password | at least 8 characters and at least 1 digit | "Password needs 8+ characters and a number" |
| confirm  | same as password                        | "Passwords don't match"                       |

- Put each message in the matching `<p data-error-for="...">`.
- Give the wrong inputs the class `invalid`.
- If everything's fine, show `"Welcome, <username>!"` in `#register-result` and reset the form.
- Read the values with `FormData`.

---

### Task 7 (bonus): Modal

- `#open-modal` shows `#modal` (remove its `hidden` attribute).
- Three ways to close it: the close button, the Escape key, or a click on the dark backdrop. Clicking inside the white box should not close it.

Hint: compare `e.target` with `e.currentTarget`.

### Task 8 (bonus): Dark mode that remembers

`#dark-toggle` toggles the class `dark` on `<body>`, and the choice survives a page refresh (localStorage).

### Task 9 (bonus): FAQ accordion

Build the FAQ from this data:

```js
const faqs = [
  { q: "What is the DOM?", a: "A tree of objects that represents the page." },
  { q: "What is event delegation?", a: "One listener on a parent handles events from its children." },
  { q: "Is innerHTML safe?", a: "Not with user input. Use textContent instead." },
];
```

Each question is a button that shows or hides its answer. Only one answer may be open at a time.

### Task 10 (bonus): Key viewer

Whenever a key is pressed, show `e.key` in `#key-display`, and `e.code` plus whichever modifiers are held (Ctrl/Shift/Alt) in `#key-info`. Show `"Space"` rather than an empty-looking `" "`.

---

## Mini project: Todo App extensions

Open `todo-app/` and read the whole of `app.js`. Make sure you understand every line, and ask if you don't. Then add at least two of these:

1. Due dates: add a date input, and show overdue todos in red.
2. Priority: low / medium / high, with a coloured dot, sorted by priority.
3. A search box that filters the todos as you type.
4. A "Mark all as done" button.
5. Drag and drop to reorder. Look up the `draggable` attribute and the `dragstart` / `dragover` / `drop` events.
6. Undo delete: show a "Todo deleted. Undo" message for 5 seconds.
7. Stats: "You've completed 12 of 20 todos (60%)", with a progress bar.
