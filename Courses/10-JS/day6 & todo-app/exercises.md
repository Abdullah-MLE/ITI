# Day 6: Exercises

You can run most of these with Node 18 or newer, which has `fetch` built in. Save your file as `day6.mjs` and run it like this:

```bash
node day6.mjs
```

The `.mjs` ending tells Node to treat the file as an ES module, and that lets you use `await` at the top of the file, outside any `async` function. Modules get a proper explanation on Day 7; for today, just use the extension.

The APIs we'll use (all free, no key needed):

- JSONPlaceholder: https://jsonplaceholder.typicode.com
- Open-Meteo (weather): https://open-meteo.com
- GitHub users: `https://api.github.com/users/<username>` (limited to 60 requests an hour without a token)

Tasks 1 to 7 are for everyone. 8 to 12 are bonus.

---

### Task 1: Predict the order

Write down the output before you run anything.

```js
// Puzzle A
console.log("start");
setTimeout(() => console.log("timeout 1"), 0);
setTimeout(() => console.log("timeout 2"), 10);
Promise.resolve().then(() => console.log("promise 1"));
Promise.resolve().then(() => {
  console.log("promise 2");
  setTimeout(() => console.log("timeout 3"), 0);
});
console.log("end");
```

```js
// Puzzle B
async function first() {
  console.log("first start");
  await second();
  console.log("first end");
}
async function second() {
  console.log("second");
}
console.log("script start");
first();
new Promise((resolve) => {
  console.log("promise executor");
  resolve();
}).then(() => console.log("then"));
console.log("script end");
```

---

### Task 2: Sleep and countdown

1. Write `sleep(ms)`, which returns a promise.
2. Use it with `async/await` to write `countdown(n)`. It logs `n, n-1, ... 1`, one second apart, and then `"Go!"`.

---

### Task 3: Make your own promise

Write `delayedGreeting(name, ms)`. It returns a promise that:

- resolves with `"Hello, <name>!"` after `ms` milliseconds
- rejects straight away with `Error("Name is required")` if `name` is empty

Use it twice: once with `.then/.catch`, and once with `async/await` and `try/catch`.

---

### Task 4: Escape callback hell

These functions use callbacks:

```js
function getUser(id, cb) {
  setTimeout(() => cb(null, { id, name: "Ali" }), 300);
}
function getOrders(userId, cb) {
  setTimeout(() => cb(null, [{ id: 101, total: 250 }, { id: 102, total: 90 }]), 300);
}
function getOrderItems(orderId, cb) {
  setTimeout(() => {
    if (orderId === 999) return cb(new Error("Order not found"));
    cb(null, ["Book", "Pen"]);
  }, 300);
}
```

1. Use them with callbacks to print the items in the user's first order. (Feel the pain.)
2. Wrap each one in a function that returns a promise: `getUserP`, `getOrdersP`, `getOrderItemsP`.
3. Do step 1 again with a promise chain.
4. And once more with `async/await`.

---

### Task 5: Your first real fetch

1. Write a `fetchJSON(url)` helper that throws if `!response.ok`.
2. Fetch user `1` from JSONPlaceholder and print their name and their company's name.
3. Fetch their posts (`/posts?userId=1`) and print the first three titles.

---

### Task 6: Sequential vs parallel

Fetch users 1 to 5 from JSONPlaceholder:

1. one after another, with a `for...of` loop and `await`
2. all at once, with `map` and `Promise.all`

Time both with `console.time` / `console.timeEnd`. Which is faster, and why?

---

### Task 7: Handle errors gracefully

Write `getUserSafe(id)`:

- returns the user object if it's found
- returns `null` and logs `"User <id> not found"` if the API answers with a 404
- returns `null` and logs `"Network problem"` if fetch itself fails

Try it with ids `1` and `9999`.

---

### Task 8 (bonus): Timeout

Write `withTimeout(promise, ms)`. It rejects with `Error("Timed out after <ms>ms")` if the promise takes too long. Use `Promise.race`.

```js
await withTimeout(sleep(500), 1000);  // fine
await withTimeout(sleep(2000), 1000); // Error: Timed out after 1000ms
```

---

### Task 9 (bonus): Retry

Write `retry(fn, attempts = 3, delayMs = 500)`. It calls the async function `fn`, and if that fails, waits and tries again, up to `attempts` times. If every attempt fails, it throws the last error.

Test it with a function that fails at random 70% of the time.

---

### Task 10 (bonus): allSettled report

Fetch these in parallel and print a report of which worked and which didn't. One failure shouldn't stop the others.

```js
const urls = [
  "https://jsonplaceholder.typicode.com/users/1",
  "https://jsonplaceholder.typicode.com/users/9999",
  "https://jsonplaceholder.typicode.com/posts/1",
  "https://this-domain-does-not-exist-12345.com/",
];
```

---

### Task 11 (bonus): Build `Promise.all` yourself

Write `myPromiseAll(promises)`, which behaves like `Promise.all`:

- resolves with all the results, in the original order
- rejects as soon as any one of them rejects
- resolves immediately with `[]` for an empty array

---

### Task 12 (bonus, browser): Weather or GitHub card

Pick one and build a small page.

A. Weather: an input for a city name. Use the Open-Meteo geocoding API to get the coordinates, then fetch the current temperature:

- `https://geocoding-api.open-meteo.com/v1/search?name=Cairo&count=1`
- `https://api.open-meteo.com/v1/forecast?latitude=30.06&longitude=31.25&current=temperature_2m,wind_speed_10m`

B. GitHub card: an input for a username. Show the avatar, name, bio, number of public repos and followers from `https://api.github.com/users/<username>`.

Whichever you pick, it needs a loading state, an error state ("City not found" / "User not found") and a success state. Disable the button while it's loading.

`fetch-demo.html` is worth a look for ideas.
