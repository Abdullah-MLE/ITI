# Day 5: The DOM & Events

Four days of logic, and today we finally make things happen on the page: buttons that react, lists that grow, forms that check what you typed.

This is usually the day people enjoy most, because you see the result straight away. Don't let that fool you, though. Everything from Days 1 to 4 gets used constantly today: functions, arrays, objects, closures, `this`, arrow functions.

## Plan for today

1. What is the DOM?
2. Selecting elements
3. Moving around the tree
4. Reading and changing content (`textContent` vs `innerHTML`, and XSS)
5. Attributes, properties and `data-*`
6. Classes and styles
7. Creating, inserting and removing elements
8. Events: `addEventListener` and the event object
9. Event propagation: capturing and bubbling
10. Event delegation
11. Forms
12. Saving data with `localStorage`
13. Performance
14. Mini project: the Todo App
15. Things worth remembering

Setup for today: make an `index.html` and an `app.js`, link the script with `defer`, and open the page with Live Server. Keep DevTools open on Elements and Console all day.

If you'd rather not write the HTML yourself, open [`demo.html`](./demo.html) with Live Server instead. It has an element for every example in these notes, with the same ids and classes (`#title`, `.list`, `.box`, `#outer`, `#todo-list`, `#signup` and so on), so you can paste any snippet from here into `demo.js` or the console and it works as it is. Whatever you `console.log` also shows up in a panel at the bottom of the page.

---

## 1. What is the DOM?

DOM stands for Document Object Model. When the browser loads your HTML, it builds a tree of objects in memory, and every tag becomes a node in that tree. JavaScript never touches your HTML file. It talks to this tree.

```html
<html>
  <body>
    <h1 id="title">Shop</h1>
    <ul class="list">
      <li>Apples</li>
      <li>Bread</li>
    </ul>
  </body>
</html>
```

```
document
 +-- html
      +-- body
           +-- h1#title
           |    +-- "Shop"          (a text node)
           +-- ul.list
                +-- li
                |    +-- "Apples"
                +-- li
                     +-- "Bread"
```

Two names you'll see all day. `window` is the browser tab itself, the global object, where `alert`, `setTimeout`, `localStorage` and `innerWidth` live. `document` is the page loaded in that tab, and it's the root of the DOM tree.

Change the tree and the browser redraws the page. That's all "DOM manipulation" means.

Try this: in the Elements panel, click any element, then type `$0` in the Console. That's a reference to the element you just picked. Very handy for experimenting.

---

## 2. Selecting elements

```js
// the modern, flexible way: any CSS selector
const title = document.querySelector("#title"); // first match, or null
const firstItem = document.querySelector(".list li"); // first <li> inside .list
const allItems = document.querySelectorAll(".list li"); // ALL matches (a NodeList)

// older, still fine
const byId = document.getElementById("title"); // no # here
const byClass = document.getElementsByClassName("list"); // HTMLCollection
const byTag = document.getElementsByTagName("li"); // HTMLCollection
```

### NodeList vs HTMLCollection

|                                 | `querySelectorAll` gives a NodeList | `getElementsBy...` gives an HTMLCollection |
| ------------------------------- | ----------------------------------- | ------------------------------------------ |
| Live?                           | no, it's a snapshot                 | yes, it updates by itself                  |
| `.forEach`                      | yes                                 | no                                         |
| Array methods (`map`, `filter`) | no, convert it first                | no, convert it first                       |

```js
const items = document.querySelectorAll("li");
items.forEach((li) => console.log(li.textContent)); // works

// need map or filter? turn it into a real array
const texts = [...items].map((li) => li.textContent);
// or Array.from(items, (li) => li.textContent)
```

Honestly, I'd just use `querySelector` and `querySelectorAll` for everything. One API, and CSS selectors you already know.

### Expect `null`

```js
const btn = document.querySelector("#does-not-exist");
// btn.addEventListener(...) -> TypeError: Cannot read properties of null
```

When you see that error, either the selector is wrong, or your script ran before the element existed (usually a missing `defer`).

### You can search inside an element too

```js
const list = document.querySelector(".list");
const itemsInList = list.querySelectorAll("li"); // only looks inside list
```

---

## 3. Moving around the tree

```js
const item = document.querySelector("li");

item.parentElement; // the <ul>
item.children; // child elements (HTMLCollection)
item.firstElementChild;
item.lastElementChild;
item.nextElementSibling; // the next <li>
item.previousElementSibling;

// closest(): walk UP until you find a matching ancestor (or null)
item.closest(".list"); // the <ul class="list">
item.closest("body");
```

`closest` turns out to be incredibly useful with events. Section 10 shows why.

Stay away from `childNodes`, `firstChild` and `nextSibling` (the ones without "Element" in the name). They include text nodes, i.e. the whitespace between your tags, which is almost never what you want.

---

## 4. Reading and changing content

```js
const title = document.querySelector("#title");

title.textContent = "My Shop"; // plain text, safe
title.innerHTML = "My <em>Shop</em>"; // parses it as HTML
title.innerText; // like textContent, but respects CSS (skips hidden text)
```

|               | What it does                                       | Safe with user input? |
| ------------- | -------------------------------------------------- | --------------------- |
| `textContent` | gets/sets the raw text                             | yes                   |
| `innerText`   | gets/sets the visible text (triggers layout, slower) | yes                 |
| `innerHTML`   | gets/sets HTML markup                              | no                    |

### `innerHTML` and XSS

This is the one security rule you need from today: never put user input into `innerHTML`.

```js
const comment = `<img src="x" onerror="alert('Your cookies: ' + document.cookie)">`;

commentBox.innerHTML = comment; // the attacker's code RUNS
commentBox.textContent = comment; // shows up as harmless text
```

That's called XSS (Cross-Site Scripting), and it's one of the most common holes on the web. So: anything that came from a user, an API or a URL gets displayed with `textContent` (or built with `createElement`). Use `innerHTML` only with HTML you wrote yourself, or after cleaning it with a library like DOMPurify.

### Form values

```js
const input = document.querySelector("#name");
input.value; // what's been typed (always a string)
input.value = ""; // clear it

const checkbox = document.querySelector("#agree");
checkbox.checked; // true / false

const select = document.querySelector("#country");
select.value; // the chosen option's value
```

---

## 5. Attributes, properties and `data-*`

```js
const link = document.querySelector("a");

// attributes (what's written in the HTML)
link.getAttribute("href");
link.setAttribute("target", "_blank");
link.removeAttribute("target");
link.hasAttribute("href");

// properties (the live JS object). Most of the time you just use these:
link.href = "https://developer.mozilla.org";
img.src = "cat.jpg";
img.alt = "A cute cat";
button.disabled = true;
```

### `data-*`: your own data on an element

```html
<button class="add-btn" data-product-id="42" data-price="199.5">Add to cart</button>
```

```js
const btn = document.querySelector(".add-btn");
btn.dataset.productId; // "42" (kebab-case becomes camelCase)
Number(btn.dataset.price); // 199.5 (it's always a string, so convert it)
btn.dataset.inCart = "true"; // adds data-in-cart="true"
```

This is the standard way to connect an element on the page to a piece of your data, like a todo's `id`.

---

## 6. Classes and styles

### `classList`

This is how you should change how things look:

```js
const box = document.querySelector(".box");

box.classList.add("active");
box.classList.remove("hidden");
box.classList.toggle("dark"); // add it if it's missing, remove it if it's there
box.classList.toggle("dark", isDark); // force it: add if true, remove if false
box.classList.contains("active"); // true / false
box.classList.replace("old", "new");
```

### Inline styles

```js
box.style.backgroundColor = "tomato"; // camelCase, not background-color
box.style.width = "200px"; // don't forget the unit
box.style.removeProperty("width");

// read the FINAL computed style (including what came from CSS files)
getComputedStyle(box).fontSize; // "16px"

// CSS custom properties (variables)
document.documentElement.style.setProperty("--main-color", "#4f46e5");
```

Keep the styling in CSS and use JS to switch classes on and off. Writing `element.style.x = ...` all over the place turns into a mess very quickly. Inline styles are fine for values that really are dynamic: positions, the width of a progress bar, a colour the user picked.

---

## 7. Creating, inserting and removing elements

### `createElement`

Safe and flexible:

```js
const li = document.createElement("li");
li.textContent = "Milk";
li.classList.add("item");
li.dataset.id = "3";

const list = document.querySelector(".list");
list.append(li); // add it as the last child
```

### Where to put it

```js
parent.append(a, b, "text"); // at the end (several nodes and text allowed)
parent.prepend(a); // at the start
el.before(a); // as a sibling before el
el.after(a); // as a sibling after el
el.replaceWith(a); // swap it out
el.remove(); // delete it

// the older way (you'll see it in tutorials)
parent.appendChild(a);
parent.removeChild(a);
```

### `insertAdjacentHTML`, for HTML you wrote yourself

```js
list.insertAdjacentHTML("beforeend", `<li class="item">Eggs</li>`);
// positions: "beforebegin" | "afterbegin" | "beforeend" | "afterend"
```

The same XSS warning as `innerHTML` applies here.

### Building lots of elements

```js
const fruits = ["Apple", "Banana", "Mango", "Orange"];

// not great: touches the live DOM 4 times
fruits.forEach((f) => {
  const li = document.createElement("li");
  li.textContent = f;
  list.append(li);
});

// better: build it all off-screen, insert once
const fragment = document.createDocumentFragment();
fruits.forEach((f) => {
  const li = document.createElement("li");
  li.textContent = f;
  fragment.append(li);
});
list.append(fragment); // one insertion

// also fine: append takes lots of nodes at once
list.append(...fruits.map((f) => {
  const li = document.createElement("li");
  li.textContent = f;
  return li;
}));
```

### Emptying a container

```js
list.innerHTML = ""; // quick, and very common
list.replaceChildren(); // modern and more explicit
```

### `<template>`: reusable chunks of HTML

```html
<template id="card-template">
  <article class="card">
    <h3 class="card-title"></h3>
    <p class="card-body"></p>
  </article>
</template>
```

```js
const template = document.querySelector("#card-template");

function createCard(title, body) {
  const card = template.content.cloneNode(true); // a deep copy of the template
  card.querySelector(".card-title").textContent = title; // safe
  card.querySelector(".card-body").textContent = body;
  return card;
}

document.body.append(createCard("Hello", "This came from a template."));
```

The HTML stays in the HTML file, and `textContent` keeps it safe. I use these a lot for cards and list items.

---

## 8. Events

An event is something that happens: a click, a key press, a form being submitted, the page finishing loading.

```js
const button = document.querySelector("#greet");

button.addEventListener("click", (event) => {
  console.log("Clicked!", event);
});
```

### Events you'll use a lot

| Category          | Events                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Mouse             | `click`, `dblclick`, `mouseenter`, `mouseleave`, `mousemove`, `contextmenu`              |
| Keyboard          | `keydown`, `keyup`                                                                       |
| Forms             | `submit`, `input` (every keystroke), `change` (once the user commits), `focus`, `blur`   |
| Window / document | `DOMContentLoaded`, `load`, `resize`, `scroll`                                           |
| Pointer / touch   | `pointerdown`, `pointerup`, `pointermove`                                                |

### The event object

```js
document.addEventListener("click", (e) => {
  e.type; // "click"
  e.target; // the element that was ACTUALLY clicked (might be a child)
  e.currentTarget; // the element the listener is attached to
  e.clientX, e.clientY; // mouse position
});

document.addEventListener("keydown", (e) => {
  e.key; // "a", "Enter", "Escape", "ArrowUp"...
  e.code; // "KeyA", "Enter"... (the physical key, whatever the layout)
  e.ctrlKey, e.shiftKey, e.altKey, e.metaKey;

  if (e.key === "Escape") closeModal();
  if (e.ctrlKey && e.key === "s") {
    e.preventDefault(); // stop the browser's "Save page" dialog
    saveDocument();
  }
});
```

### Removing a listener

You need a reference to the same function you added:

```js
function handleClick() {
  console.log("clicked");
}

button.addEventListener("click", handleClick);
button.removeEventListener("click", handleClick); // works

button.addEventListener("click", () => console.log("x"));
button.removeEventListener("click", () => console.log("x")); // does NOT work, it's a different function
```

### Handy options

```js
button.addEventListener("click", handler, { once: true }); // removes itself after one call
window.addEventListener("scroll", handler, { passive: true }); // you promise not to preventDefault, so scrolling stays smooth
```

### Skip inline handlers

```html
<!-- the old style, avoid it -->
<button onclick="doSomething()">Click</button>
```

It mixes HTML and JS, you only get one handler, and the function has to be global. Use `addEventListener`.

### `this` in event handlers (back to Day 4)

```js
button.addEventListener("click", function () {
  console.log(this); // the button (same as e.currentTarget)
});

button.addEventListener("click", () => {
  console.log(this); // NOT the button. Arrows don't have their own `this`.
});
```

My advice is to use `e.currentTarget` instead of `this`. It works the same with both kinds of function, and nobody has to think about it.

That's the event listener row for Day 4's `this` cheat sheet: a regular function used as a listener gets the element as `this`.

And the "losing `this`" bug from Day 4 turns up here too, when you hand an object's method straight to `addEventListener`:

```js
const user = {
  name: "Omar",
  greet() {
    console.log(`Hi, I'm ${this.name}`);
  },
};

button.addEventListener("click", user.greet); // `this` is the button, so you get the button's name
button.addEventListener("click", () => user.greet()); // fix 1: wrap it, so it's a method call again
button.addEventListener("click", user.greet.bind(user)); // fix 2: bind it
```

---

## 9. Event propagation: capturing and bubbling

When you click a `<button>` inside a `<div>` inside `<body>`, you're really clicking all of them. The event travels in three phases:

```
            1. CAPTURE (down)          3. BUBBLE (up)
  window         |                          ^
  document       |                          |
  html           |                          |
  body           |                          |
  div            v                          |
  button   ---- 2. TARGET -----------------+
```

By default, listeners run during the bubbling phase, on the way back up.

```html
<div id="outer">
  <button id="inner">Click me</button>
</div>
```

```js
document.querySelector("#outer").addEventListener("click", () => console.log("div"));
document.querySelector("#inner").addEventListener("click", () => console.log("button"));

// click the button -> "button", then "div"
```

```js
// listen during the capture phase instead
outer.addEventListener("click", () => console.log("div (capture)"), { capture: true });
// click the button -> "div (capture)", "button", ...
```

### Stopping things

```js
// stop the event from travelling any further
inner.addEventListener("click", (e) => {
  e.stopPropagation();
});

// stop the browser's DEFAULT action (following a link, submitting a form...)
link.addEventListener("click", (e) => {
  e.preventDefault();
});
```

People mix these two up, so to be clear: `preventDefault()` tells the browser "don't do your usual thing". `stopPropagation()` tells the other listeners up the tree "you don't need to hear about this".

Go easy on `stopPropagation`. It breaks things like analytics and "click outside to close" menus, and there's nearly always a better way.

---

## 10. Event delegation

Picture a list with 500 items, each with its own delete button. You could add 500 listeners. Or, thanks to bubbling, you could add one listener to the parent.

```html
<ul id="todo-list">
  <li data-id="1">Learn JS <button class="delete">✕</button></li>
  <li data-id="2">Build a project <button class="delete">✕</button></li>
</ul>
```

```js
const list = document.querySelector("#todo-list");

list.addEventListener("click", (e) => {
  // was the click on (or inside) a delete button?
  const deleteBtn = e.target.closest(".delete");
  if (!deleteBtn) return; // somewhere else, ignore it

  const li = deleteBtn.closest("li");
  console.log("Deleting item", li.dataset.id);
  li.remove();
});
```

Why this is so good: one listener instead of hundreds, so less memory. It works for items you add later, with no extra code, because new `<li>`s are covered automatically. And the code ends up cleaner.

Why `closest()` and not just `e.target`? If the button has an icon inside it (`<button><svg>...</svg></button>`), `e.target` could be the `<svg>` or a `<path>`. `closest(".delete")` walks up and finds the button anyway.

---

## 11. Forms

```html
<form id="signup">
  <input name="email" type="email" required placeholder="Email" />
  <input name="password" type="password" minlength="8" required placeholder="Password" />
  <select name="plan">
    <option value="free">Free</option>
    <option value="pro">Pro</option>
  </select>
  <label><input name="terms" type="checkbox" /> I agree</label>
  <button type="submit">Sign up</button>
  <p class="error" hidden></p>
</form>
```

```js
const form = document.querySelector("#signup");
const errorEl = form.querySelector(".error");

form.addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading

  const data = new FormData(form);
  const email = data.get("email").trim();
  const password = data.get("password");
  const plan = data.get("plan");
  const agreed = data.get("terms") === "on"; // a checkbox gives "on" or null

  // or grab everything at once:
  const values = Object.fromEntries(data); // { email, password, plan, terms? }

  if (!agreed) {
    errorEl.textContent = "Please accept the terms.";
    errorEl.hidden = false;
    return;
  }

  errorEl.hidden = true;
  console.log("Submitting:", { email, plan });
  form.reset(); // clear every field
});
```

### The important bits

Listen for `submit` on the form, not `click` on the button; that way pressing Enter works too. Always call `e.preventDefault()`, or the page reloads and everything is gone. `FormData` reads the fields by their `name` attribute. HTML gives you some validation for free (`required`, `type="email"`, `minlength`, `pattern`), and you add JS for your own rules on top.

And remember that validation in the browser is there to help the user, not to protect you. The server has to check everything again.

### Live input

```js
const search = document.querySelector("#search");
search.addEventListener("input", (e) => {
  console.log("typing:", e.target.value);
});
```

`input` fires on every single keystroke. If each one called an API you'd want to debounce it, which is on Day 8.

---

## 12. Saving data with `localStorage`

Anything in a variable disappears when you refresh. `localStorage` keeps it in the browser, even after it's closed.

```js
localStorage.setItem("theme", "dark");
localStorage.getItem("theme"); // "dark"
localStorage.getItem("nope"); // null
localStorage.removeItem("theme");
localStorage.clear(); // removes everything for this site
```

It only stores strings. For arrays and objects, go through JSON:

```js
const todos = [{ id: 1, text: "Learn DOM", done: false }];

localStorage.setItem("todos", JSON.stringify(todos));

const saved = JSON.parse(localStorage.getItem("todos")) ?? [];
```

Here's a pair of helpers I reuse in nearly every small project. `load` is Day 4's `safeParse` idea again: if the saved text is corrupted, `JSON.parse` throws, and we fall back instead of crashing.

```js
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback; // corrupted data shouldn't take the app down
  }
}
```

|                    | `localStorage` | `sessionStorage`     | Cookies               |
| ------------------ | -------------- | -------------------- | --------------------- |
| Lasts              | until cleared  | until the tab closes | you decide            |
| Size               | ~5 MB          | ~5 MB                | ~4 KB                 |
| Sent to the server | no             | no                   | yes, on every request |

Never put passwords, tokens for sensitive actions, or personal data in localStorage. Any script on the page can read it, and that includes an XSS attack.

---

## 13. Performance

- Batch your DOM changes. Build in a fragment (or a string you control) and insert once.
- Don't read and write layout in a loop. Reading `offsetHeight` right after changing a style forces the browser to recalculate the layout every time. People call this "layout thrashing".
- Use event delegation for lists.
- Toggle classes instead of setting lots of inline styles.
- Debounce or throttle events that fire constantly, like `scroll`, `resize` and `input` (Day 8).
- Keep your selectors in variables. Don't call `document.querySelector("#list")` inside a loop that runs a thousand times.

---

## 14. Mini project: the Todo App

The full working code is in [`todo-app/`](./todo-app/). Here's how it's structured, and honestly, how I'd like you to structure every small app you build.

### The one rule: state, then render

```
  user action (click, submit)
          |
          v
   update the STATE (a plain JS array)
          |
          v
   save the state (localStorage)
          |
          v
   RENDER: rebuild the UI from the state
```

Don't treat the DOM as the place where your data lives. The array is the truth, and the DOM is just a picture of it. React, Vue and the rest all work this way. You're learning the idea before the framework.

```js
// STATE
let todos = load("todos", []);
let filter = "all"; // "all" | "active" | "done"

// ACTIONS: change the state, then render
function addTodo(text) {
  todos = [...todos, { id: crypto.randomUUID(), text, done: false }];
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

function commit() {
  save("todos", todos);
  render();
}

// RENDER: state -> DOM
function render() {
  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );
  list.replaceChildren(...visible.map(createTodoElement));
  counter.textContent = `${todos.filter((t) => !t.done).length} left`;
}
```

What the finished version does:

- add, toggle, delete, and edit (double-click)
- filters: All / Active / Done
- "Clear completed"
- a counter of items left
- everything saved to localStorage
- event delegation for every list action
- safe rendering with `textContent` (try adding `<img src=x onerror=alert(1)>` as a todo; nothing happens)

---

## 15. Things worth remembering

1. `querySelector` / `querySelectorAll` for everything.
2. Script in the `<head>` with `defer`.
3. `textContent` for anything a user typed, never `innerHTML`. XSS is real.
4. Style with classes (`classList.toggle`), not inline styles.
5. `e.target.closest(selector)` plus event delegation makes lists easy.
6. Listen for `submit` on forms, and call `preventDefault()`.
7. `FormData` with `Object.fromEntries` reads a whole form in one line.
8. `dataset` connects elements to your data (`data-id`).
9. localStorage only stores strings: `JSON.stringify` going in, `JSON.parse` with a fallback coming out.
10. State, then render. The array is the truth; the DOM just reflects it.
11. `$0` in the console is whatever element you've selected in the Elements panel.
12. Right-click an element, Break on, subtree modifications: a quick way to find the code that's changing it.

---

Tomorrow (Day 6): asynchronous JavaScript. The event loop, promises, `async/await`, and fetching real data from real APIs.
