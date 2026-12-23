// ************ task 0: dark mode *************
let body = document.querySelector("body");
body.classList.add("dark");
let dark_btn = document.querySelector("#dark-toggle");
function dark_mode_fun(e) {
  body.classList.toggle("dark");
}
dark_btn.addEventListener("click", dark_mode_fun);

//************** Task 1: Highlight **************
/*
 * change the text of #main-title to "DOM is fun!"
 * toggle the class highlight on it (a second click removes it)
 * switch the button's text between "Remove highlight" and "Highlight title" to match
 */
//? step 1: selecting the h2, button
let task1btn = document.querySelector("#highlight-btn");
let highlight_flag = true;
let txt = document.querySelector("#main-title");

//? step 2: make the highlight function
let highlight = () => {
  highlight_flag = false;
  task1btn.style.backgroundColor = "#ffffd0";
  task1btn.textContent = "Highlight title";
};

//? step 3: make the dehighlight function
let removeHighlight = () => {
  highlight_flag = true;
  task1btn.style.backgroundColor = "#ffffff";
  task1btn.textContent = "Remove highlight";
};

//? step 4: make the event
let event_fun = (event) => {
  highlight_flag ? highlight() : removeHighlight();
};
task1btn.addEventListener("click", event_fun);

// ************** Task 2: Counter **************
//? step 1: select the elements
let decrement_btn = document.querySelector('[data-action="decrement"]');
let increment_btn = document.querySelector('[data-action="increment"]');
let reset_btn = document.querySelector('[data-action="reset"]');
let count = document.querySelector("#count");

//? step 2: functions
let decrement_fun = (event) => {
  count.textContent = Number(count.textContent) - 1;
};
decrement_btn.addEventListener("click", decrement_fun);

let increment_fun = (event) => {
  count.textContent = Number(count.textContent) + 1;
};
increment_btn.addEventListener("click", increment_fun);

let reset_fun = (event) => {
  count.textContent = 0;
};
reset_btn.addEventListener("click", reset_fun);

//*************** Task 3: Character counter **************
//? step 1: selecting
let tweet = document.querySelector("#tweet");
let char_count = document.querySelector("#char-count");

//? step 2: functions
let char_count_fun = (event) => {
  console.log(event);
  let len = 140 - tweet.value.length;
  if (0 < len && len < 20) {
    char_count.classList.add("warning");
    char_count.classList.remove("danger");
  } else if (len <= 0) {
    char_count.classList.remove("warning");
    char_count.classList.add("danger");
  } else if (len > 20) {
    char_count.classList.remove("warning");
    char_count.classList.remove("danger");
  }
  char_count.textContent = `${140 - tweet.value.length} characters left`;
};
tweet.addEventListener("input", char_count_fun);

//************** Task 4: Render a table **************
let users = [
  { name: "Ali Hassan", email: "ali@example.com", role: "admin" },
  { name: "Mona Adel", email: "mona@example.com", role: "editor" },
  { name: "Omar Khaled", email: "omar@example.com", role: "viewer" },
];

//? step 1: selecting
let users_body = document.querySelector("#users-body");

//? rendring
let fragment = document.createDocumentFragment();
users.forEach((obj) => {
  let tr = document.createElement("tr");
  for (let [key, value] of Object.entries(obj)) {
    let td = document.createElement("td");
    td.textContent = value;
    tr.appendChild(td);
  }
  fragment.appendChild(tr);
});
users_body.appendChild(fragment);

//************** Task 5: Tabs **************
//? select:

let tabs_div = document.querySelector(".tabs");
let btns = document.querySelectorAll("[data-tab]");
let panels = document.querySelectorAll("[data-panel]");

//? functions:
let tabs_div_fun = (event) => {
  let clickedBtn = event.target.closest("[data-tab]");
  let element = clickedBtn.dataset.tab;

  btns.forEach((btn) => {
    btn.classList.remove("active");
    if (btn.dataset.tab == element) {
      btn.classList.add("active");
    }
  });
  console.log(element);

  panels.forEach((panel) => {
    panel.hidden = panel.dataset.panel !== element;
  });
};
tabs_div.addEventListener("click", tabs_div_fun);

// ************** Task 6: Form validation **************
let registerForm = document.querySelector("#register-form");
let registerResult = document.querySelector("#register-result");

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let formData = new FormData(registerForm);

  let username = formData.get("username").trim();
  let email = formData.get("email").trim();
  let password = formData.get("password");
  let confirm = formData.get("confirm");

  let isValid = true;

  // Clear previous validation messages and classes
  document.querySelectorAll("[data-error-for]").forEach((error) => {
    error.textContent = "";
  });

  document.querySelectorAll("input").forEach((input) => {
    input.classList.remove("invalid");
  });

  registerResult.textContent = "";

  // Username
  if (username.length < 3) {
    document.querySelector('[data-error-for="username"]').textContent =
      "Username must be at least 3 characters";
    document.querySelector('[name="username"]').classList.add("invalid");
    isValid = false;
  }

  // Email
  let atIndex = email.indexOf("@");
  let dotIndex = email.indexOf(".", atIndex);

  if (atIndex === -1 || dotIndex === -1) {
    document.querySelector('[data-error-for="email"]').textContent =
      "Please enter a valid email";
    document.querySelector('[name="email"]').classList.add("invalid");
    isValid = false;
  }

  // Password
  if (password.length < 8 || !/\d/.test(password)) {
    document.querySelector('[data-error-for="password"]').textContent =
      "Password needs 8+ characters and a number";
    document.querySelector('[name="password"]').classList.add("invalid");
    isValid = false;
  }

  // Confirm password
  if (confirm !== password) {
    document.querySelector('[data-error-for="confirm"]').textContent =
      "Passwords don't match";
    document.querySelector('[name="confirm"]').classList.add("invalid");
    isValid = false;
  }

  // Success
  if (isValid) {
    registerResult.textContent = `Welcome, ${username}!`;
    registerForm.reset();
  }
});
