# Day 6: Asynchronous JavaScript

Until now every line we wrote ran immediately, one after another. Real apps spend a lot of their time waiting, though: for data from a server, for a timer, for a file, for the user to click something.

If JavaScript just stopped and waited, the whole page would freeze. So it doesn't. Today is about how JavaScript waits without blocking: the event loop, callbacks, promises and `async/await`. Then we use all of that to pull real data from real APIs.

In my experience this is the topic that separates "I know the JavaScript syntax" from "I understand JavaScript". Give it the time it needs.

## Plan for today

1. Sync vs async, and why it matters
2. Timers: a quick recap from Day 4
3. The event loop (call stack, Web APIs, task queue, microtask queue)
4. Callbacks and "callback hell"
5. Promises
6. Promise chaining
7. `async` / `await`
8. Handling errors in async code
9. Running promises together: `all`, `allSettled`, `race`, `any`
10. Sequential vs parallel
11. `fetch`: talking to APIs
12. Cancelling requests and timeouts with `AbortController`
13. Putting it together: loading, error and success states
14. Things worth remembering

---

## 1. Sync vs async

Synchronous code runs line by line, and each line waits for the one before it to finish.

```js
console.log("1");
console.log("2");
console.log("3");
// 1, 2, 3
```

Here's what "blocking" looks like:

```js
console.log("Start");

const end = Date.now() + 3000;
while (Date.now() < end) {} // busy-wait for 3 seconds

console.log("End");
```

Run that in the browser and try clicking around during those 3 seconds. Nothing responds. The page is frozen, because JavaScript has a single thread (the single call stack from Day 4) and that thread is busy.

Asynchronous code starts something now and deals with the result later, without blocking anything:

```js
console.log("Start");

setTimeout(() => {
  console.log("Timer done");
}, 2000);

console.log("End");

// Start
// End
// Timer done  (2 seconds later)
```

`setTimeout` didn't wait. It handed the timer over to the browser and moved on.

---

## 2. Timers (recap from Day 4)

You met these on Day 4. A thirty-second refresher:

```js
const timeoutId = setTimeout(() => console.log("2 seconds passed"), 2000); // once
clearTimeout(timeoutId); // cancel it

let ticks = 0;
const intervalId = setInterval(() => {
  // over and over
  ticks++;
  if (ticks === 5) clearInterval(intervalId); // always give yourself a way to stop
}, 1000);
```

On Day 4 I said the callback runs "later, after everything else in the current script". Today you find out why.

### `setTimeout(fn, 0)` doesn't mean "now"

```js
setTimeout(() => console.log("timeout"), 0);
console.log("sync");
// sync
// timeout
```

The delay is a minimum, not a promise. The callback only runs once the call stack is empty. To see why, we need the event loop.

---

## 3. The event loop

Here's the whole picture. Once this diagram makes sense to you, async JavaScript stops being mysterious.

```
 +--------------+      +-----------------------------+
 |  CALL STACK  |      |  WEB APIs (browser / Node)  |
 |              | ---> |  timers, fetch, DOM events  |
 |  (runs JS,   |      |  (these run OUTSIDE JS)     |
 |  one thing   |      +--------------+--------------+
 |  at a time)  |                     | when done, the callback goes into a queue
 +------^-------+                     v
        |            +----------------------------------------+
        |            | MICROTASK QUEUE (high priority)        |
        |            | promise .then / await continuations,   |
        |            | queueMicrotask                         |
        |            +----------------------------------------+
        |            | TASK QUEUE (macrotasks)                |
        |            | setTimeout, setInterval, events, I/O   |
        |            +-------------------+--------------------+
        |                                |
        +---------- EVENT LOOP <---------+
```

The event loop goes round this cycle forever:

1. Run whatever is on the call stack until it's empty.
2. Run every microtask in the queue, including any new ones they add.
3. (In the browser) repaint the screen if needed.
4. Take one task from the task queue and run it.
5. Back to step 2.

### The classic ordering puzzle

```js
console.log("1: sync");

setTimeout(() => console.log("2: timeout"), 0);

Promise.resolve().then(() => console.log("3: promise"));

queueMicrotask(() => console.log("4: microtask"));

console.log("5: sync");
```

Output:

```
1: sync
5: sync
3: promise
4: microtask
2: timeout
```

`1` and `5` are synchronous, so they go first. Then the stack is empty, so the microtasks run: `3`, then `4`. Only after that does the next task get a turn: `2`.

So the order is always: sync code, then all the microtasks, then one macrotask, then all the microtasks again, then one macrotask, and so on. In practice that means promises always beat `setTimeout`.

If you want to see it happen, paste these puzzles into https://www.jsv9000.app/ and watch the stack and queues animate. I recommend it to every group.

### Why this matters in real code

A long synchronous calculation blocks everything: clicks, rendering, timers. Keep the work on the main thread short. `setTimeout(fn, 1000)` runs at least 1000ms later, possibly more if the stack is busy. And promise callbacks run "as soon as possible", ahead of timers and ahead of the next repaint.

---

## 4. Callbacks and callback hell

Before promises existed, async code used callbacks: "here's a function, call it when you're done."

```js
function getUser(id, callback) {
  setTimeout(() => {
    callback({ id, name: "Ali" });
  }, 500);
}

getUser(1, (user) => {
  console.log("Got user:", user.name);
});
```

### Node's error-first convention

```js
const fs = require("fs");

fs.readFile("data.txt", "utf8", (err, data) => {
  if (err) {
    console.error("Failed:", err.message);
    return;
  }
  console.log(data);
});
```

### Callback hell (the "pyramid of doom")

Now picture each step depending on the one before:

```js
getUser(1, (user) => {
  getOrders(user.id, (orders) => {
    getOrderDetails(orders[0].id, (details) => {
      getShippingStatus(details.trackingId, (status) => {
        console.log(status);
        // ...plus error handling at EVERY level
      });
    });
  });
});
```

Hard to read, hard to handle errors in, hard to change. Promises were invented to fix exactly this.

---

## 5. Promises

A promise is an object that stands for a value that isn't available yet, but will be (or will fail).

I always explain it with a restaurant buzzer. You don't stand at the counter waiting for your food. You get a buzzer (the promise) and go sit down. Later it either buzzes because your food is ready (fulfilled), or the waiter comes over to say they've run out (rejected).

### The three states

```
                +--> FULFILLED (resolved with a value)
  PENDING ------+
                +--> REJECTED  (with a reason / error)
```

Once a promise has settled, fulfilled or rejected, it never changes again.

### Making a promise

```js
const promise = new Promise((resolve, reject) => {
  // do something async...
  setTimeout(() => {
    const success = Math.random() > 0.3;
    if (success) {
      resolve({ id: 1, name: "Ali" }); // fulfil
    } else {
      reject(new Error("Server unavailable")); // reject
    }
  }, 1000);
});
```

```js
function handleTimeout(resolve, reject) {
    const success = Math.random() > 0.3;

    if (success) {
        resolve({ id: 1, name: "Ali" });
    } else {
        reject(new Error("Server unavailable"));
    }
}

function executor(resolve, reject) {
    setTimeout(functionCallback, 1000);

    function functionCallback() {
        handleTimeout(resolve, reject);
    }
}

const promise = new Promise(executor);
```

### Using a promise

```js
promise
  .then((user) => {
    console.log("Success:", user);
  })
  .catch((error) => {
    console.error("Failed:", error.message);
  })
  .finally(() => {
    console.log("Done either way (hide the spinner here)");
  });
```

`.then` runs when it's fulfilled, `.catch` when it's rejected, and `.finally` in both cases.

Reject with an `Error` object (`new Error("...")`), not a string, for the same reason as on Day 4: you get a stack trace, and debugging is much easier.

### A helper you'll use constantly: `sleep`

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

sleep(1000).then(() => console.log("1 second later"));
```

### Turning a callback function into a promise

```js
function getUserPromise(id) {
  return new Promise((resolve, reject) => {
    if (id <= 0) return reject(new Error("Invalid id"));
    setTimeout(() => resolve({ id, name: "Ali" }), 500);
  });
}
```

(In Node, `util.promisify` does this for you with error-first callback functions, and most Node APIs have promise versions now anyway, like `fs/promises`.)

### Shortcuts

```js
Promise.resolve(42); // a promise that's already fulfilled
Promise.reject(new Error("nope")); // a promise that's already rejected
```

---

## 6. Promise chaining

Here's the key idea: `.then()` returns a new promise. Whatever you return from a `.then` callback becomes the value passed to the next `.then`.

```js
Promise.resolve(2)
  .then((n) => n * 10) // returns 20
  .then((n) => n + 1) // returns 21
  .then((n) => console.log(n)); // 21
```

And if you return a promise, the chain waits for it:

```js
getUser(1)
  .then((user) => getOrders(user.id)) // returns a promise, so the chain waits
  .then((orders) => getOrderDetails(orders[0].id))
  .then((details) => getShippingStatus(details.trackingId))
  .then((status) => console.log(status))
  .catch((err) => console.error("Something failed:", err.message)); // ONE catch for all of it
```

Compare that with the callback pyramid. It's flat, it's readable, and there's a single error handler.

### The most common chaining bug: no `return`

```js
getUser(1)
  .then((user) => {
    getOrders(user.id); // no return
  })
  .then((orders) => {
    console.log(orders); // undefined
  });
```

With braces `{ }`, you need an explicit `return`. Same rule as arrow functions back on Day 2.

### Errors jump ahead to the nearest `.catch`

```js
Promise.resolve(1)
  .then(() => {
    throw new Error("Boom"); // throwing inside .then is the same as rejecting
  })
  .then(() => console.log("skipped")) // never runs
  .catch((err) => {
    console.log("Caught:", err.message);
    return "recovered"; // and the chain carries on after the catch
  })
  .then((v) => console.log(v)); // "recovered"
```

---

## 7. `async` / `await`

`async/await` is a nicer way to write promises. Underneath it's exactly the same mechanism, but the code reads as if it were synchronous.

```js
// promise chain
function showOrderStatus() {
  return getUser(1)
    .then((user) => getOrders(user.id))
    .then((orders) => getShippingStatus(orders[0].trackingId))
    .then((status) => console.log(status));
}

// async/await: the same thing
async function showOrderStatus() {
  const user = await getUser(1);
  const orders = await getOrders(user.id);
  const status = await getShippingStatus(orders[0].trackingId);
  console.log(status);
}
```

### The rules

1. `await` pauses the function until the promise settles, then hands you its value.
2. You can only use `await` inside an `async` function. (Or at the top level of an ES module, which you'll meet on Day 7.)
3. An `async` function always returns a promise.

```js
async function getNumber() {
  return 42;
}

getNumber(); // Promise {<fulfilled>: 42}, not 42
getNumber().then((n) => console.log(n)); // 42
// or, inside another async function:
const n = await getNumber(); // 42
```

### `await` pauses the function, not the whole program

```js
async function demo() {
  console.log("A");
  await sleep(1000);
  console.log("C");
}

demo();
console.log("B");

// A
// B      <- the rest of the program keeps going
// C      (1 second later)
```

Under the hood, everything after the `await` becomes a microtask, just like a `.then` callback.

### Arrows and methods can be async too

```js
const loadData = async () => { /* ... */ };

const api = {
  async getUser(id) { /* ... */ },
};

button.addEventListener("click", async () => {
  const data = await loadData();
});
```

---

## 8. Handling errors in async code

### `try / catch / finally` with `await`

You learned `try/catch/finally` on Day 4 for ordinary synchronous code. The good news is that with `await`, it works exactly the same way:

```js
async function loadUser(id) {
  try {
    const user = await getUser(id);
    console.log(user);
  } catch (error) {
    console.error("Could not load user:", error.message);
  } finally {
    console.log("Hide spinner");
  }
}
```

A rejected promise that you `await` turns into an exception you can `catch`.

### Unhandled rejections

```js
async function broken() {
  throw new Error("Nobody catches me");
}

broken(); // "Uncaught (in promise) Error: Nobody catches me"
```

In Node (version 15 and up), an unhandled rejection crashes the whole process. Every promise chain needs a `.catch()` or a `try/catch` somewhere.

### Throwing your own errors

```js
async function getAdultUser(id) {
  const user = await getUser(id);
  if (user.age < 18) {
    throw new Error(`User ${id} is not an adult`);
  }
  return user;
}
```

---

## 9. Running promises together

Now that you know `await`, we can run several promises at the same time.

### `Promise.all`: wait for all of them, fail fast

```js
const [user, posts, comments] = await Promise.all([
  fetchUser(1),
  fetchPosts(1),
  fetchComments(1),
]);
```

They run in parallel, and you get back an array of results in the same order you passed them in. But if any single one rejects, the whole thing rejects straight away, and the other results are lost.

### `Promise.allSettled`: wait for all of them, never reject

```js
const results = await Promise.allSettled([fetchUser(1), fetchUser(999)]);
// [
//   { status: "fulfilled", value: {...} },
//   { status: "rejected",  reason: Error(...) }
// ]

const successful = results
  .filter((r) => r.status === "fulfilled")
  .map((r) => r.value);
```

Use this when partial success is fine, like a dashboard where each widget loads on its own.

### `Promise.race`: whoever settles first wins (success or failure)

```js
const timeout = (ms) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms));

const data = await Promise.race([fetchSlowThing(), timeout(5000)]);
```

### `Promise.any`: whoever succeeds first wins

```js
// try several mirrors and use whichever answers successfully first
const data = await Promise.any([
  downloadFrom("https://mirror1.example.com/data"),
  downloadFrom("https://mirror2.example.com/data"),
]);
// it only rejects if they ALL fail (with an AggregateError)
```

### Cheat sheet

| Method               | Resolves when             | Rejects when             |
| -------------------- | ------------------------- | ------------------------ |
| `Promise.all`        | all fulfil                | any one rejects          |
| `Promise.allSettled` | all settle                | never                    |
| `Promise.race`       | the first settles (fulfilled) | the first settles (rejected) |
| `Promise.any`        | the first fulfils         | all of them reject       |

---

## 10. Sequential vs parallel

This is a real performance trap, and I see it in production code all the time.

```js
// SEQUENTIAL: each await waits for the one before. Total: about 3 seconds
async function slow() {
  const a = await fetchA(); // 1s
  const b = await fetchB(); // 1s
  const c = await fetchC(); // 1s
  return [a, b, c];
}

// PARALLEL: they all start at once. Total: about 1 second
async function fast() {
  const [a, b, c] = await Promise.all([fetchA(), fetchB(), fetchC()]);
  return [a, b, c];
}
```

If the requests don't depend on each other, run them in parallel with `Promise.all`. Only `await` them one after another when the second one genuinely needs the result of the first.

### The `forEach` + `async` trap

```js
const ids = [1, 2, 3];

// BROKEN: forEach doesn't wait for async callbacks
ids.forEach(async (id) => {
  const user = await getUser(id);
  console.log(user.name);
});
console.log("Done!"); // prints BEFORE any of the users

// one after another, in order: for...of
for (const id of ids) {
  const user = await getUser(id);
  console.log(user.name);
}
console.log("Done!"); // prints after all the users

// all at once: map + Promise.all
const users = await Promise.all(ids.map((id) => getUser(id)));
console.log("Done!", users);
```

So: never give `forEach` an async callback. Use `for...of` for one-at-a-time, or `map` with `Promise.all` for all-at-once.

---

## 11. `fetch`: talking to APIs

`fetch` makes HTTP requests and gives you a promise. It's built into browsers and into Node 18+.

For practice we'll use JSONPlaceholder (https://jsonplaceholder.typicode.com), a free fake REST API.

### A GET request

```js
async function getUsers() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  const users = await response.json(); // reading the body is ALSO async
  return users;
}

getUsers().then((users) => console.log(users.map((u) => u.name)));
```

Two `await`s: the first waits for the response headers to arrive, the second reads and parses the body.

### `fetch` doesn't reject on HTTP errors

This catches everyone out at least once:

```js
const res = await fetch("https://jsonplaceholder.typicode.com/users/99999");
console.log(res.ok); // false
console.log(res.status); // 404
// and no error was thrown
```

`fetch` only rejects when the network itself fails: no internet, a DNS error, CORS blocking the request. From fetch's point of view, a `404` or a `500` is a perfectly successful HTTP conversation. Checking `response.ok` is your job.

### A proper fetch helper

```js
async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

try {
  const user = await fetchJSON("https://jsonplaceholder.typicode.com/users/1");
  console.log(user.name);
} catch (err) {
  console.error("Request failed:", err.message);
}
```

Write something like this once and carry it into every project.

### POST, PUT, PATCH, DELETE

```js
// create
const newPost = await fetchJSON("https://jsonplaceholder.typicode.com/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Hello", body: "My first post", userId: 1 }),
});
console.log(newPost); // { id: 101, title: "Hello", ... }

// update part of it
await fetchJSON("https://jsonplaceholder.typicode.com/posts/1", {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Updated title" }),
});

// delete
await fetch("https://jsonplaceholder.typicode.com/posts/1", { method: "DELETE" });
```

(JSONPlaceholder only pretends to save things, so nothing actually changes, but the responses look real.)

### Query parameters

```js
const params = new URLSearchParams({ userId: 1, _limit: 5 });
const posts = await fetchJSON(`https://jsonplaceholder.typicode.com/posts?${params}`);
// .../posts?userId=1&_limit=5
```

`URLSearchParams` takes care of encoding awkward characters for you: spaces, `&`, Arabic text and so on.

### The response object

```js
response.ok; // true if the status is 200-299
response.status; // 200, 404, 500...
response.headers.get("content-type");
await response.json(); // parse as JSON
await response.text(); // as plain text
await response.blob(); // binary (images, files)
```

You can only read the body once.

### CORS in one paragraph

If you fetch from another domain and get *"blocked by CORS policy"*, it means the server hasn't allowed browsers on your site to call it. It's a browser security feature, and there's nothing you can do about it in your frontend code; the server has to send the right headers. (Public practice APIs like JSONPlaceholder allow everyone.)

---

## 12. Cancelling and timeouts with `AbortController`

```js
const controller = new AbortController();

fetch("https://jsonplaceholder.typicode.com/photos", { signal: controller.signal })
  .then((res) => res.json())
  .then((data) => console.log(data.length))
  .catch((err) => {
    if (err.name === "AbortError") console.log("Request was cancelled");
    else console.error(err);
  });

controller.abort(); // cancel it
```

### A built-in timeout

```js
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
} catch (err) {
  if (err.name === "TimeoutError") console.log("Took more than 5s");
}
```

Where you'd really use this: a search box. Every time the user types another letter, abort the previous request, so an old slow response can't arrive late and overwrite the newer one.

---

## 13. Putting it together: loading, error and success states

Any bit of UI that loads data has at least three states: loading, error and success. Handle all three.

```html
<button id="load">Load users</button>
<p id="status"></p>
<ul id="users"></ul>
```

```js
const btn = document.querySelector("#load");
const statusEl = document.querySelector("#status");
const list = document.querySelector("#users");

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

btn.addEventListener("click", async () => {
  // LOADING
  btn.disabled = true;
  statusEl.textContent = "Loading...";
  list.replaceChildren();

  try {
    const users = await fetchJSON("https://jsonplaceholder.typicode.com/users");

    // SUCCESS
    list.append(
      ...users.map((u) => {
        const li = document.createElement("li");
        li.textContent = `${u.name} (${u.email})`;
        return li;
      })
    );
    statusEl.textContent = `Loaded ${users.length} users.`;
  } catch (err) {
    // ERROR
    statusEl.textContent = `Something went wrong: ${err.message}. Please try again.`;
  } finally {
    btn.disabled = false; // runs either way
  }
});
```

There's a fuller version with more features in [`fetch-demo.html`](./fetch-demo.html).

---

## 14. Things worth remembering

1. JavaScript has one thread. Async means "start it now, handle the result later", not "run things at the same time".
2. The order is sync code, then microtasks (promises), then macrotasks (timers).
3. `fetch` doesn't throw on a 404 or 500. Check `response.ok`.
4. Write a `fetchJSON` helper once and use it everywhere.
5. Every promise chain needs a `.catch` or a `try/catch`.
6. Reject and throw `Error` objects, not strings.
7. Independent requests go in a `Promise.all`. Don't await them one by one.
8. Never use `forEach` with an `async` callback. Use `for...of`, or `map` with `Promise.all`.
9. In `.then(x => { ... })` with braces, don't forget the `return`.
10. An `async` function always returns a promise.
11. Show loading, error and success states, and disable buttons while loading.
12. `const sleep = (ms) => new Promise(r => setTimeout(r, ms));` will keep coming in handy.
13. Use `AbortController` to cancel stale requests (search boxes especially).
14. The Network tab in DevTools shows every request, its status, headers and response. Switch on "Slow 3G" throttling to test your loading states properly.

---

## Quick self-check

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve()
  .then(() => console.log("C"))
  .then(() => console.log("D"));
(async () => {
  console.log("E");
  await null;
  console.log("F");
})();
console.log("G");
```

<details>
<summary>Answer</summary>

```
A
E    (an async function runs synchronously up to its first await)
G
C
F
D
B
```

Microtasks run in the order they were queued. `C`'s callback and the code after the `await` (`F`) get queued first. `D` only gets queued once `C`'s `.then` has finished. `B` is a macrotask, so it comes last.

</details>

---

Tomorrow (Day 7): prototypes, classes, inheritance, and splitting code into modules.
