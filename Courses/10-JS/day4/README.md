# Day 4: Functions Deep Dive

So far we've been using functions. Today we open the box and look at what's actually going on: how JavaScript runs your code, what happens when something goes wrong, why some variables are visible and others aren't, why you can call some functions before you've written them, and what on earth `this` is.

These are also the topics interviewers love most. Closures and `this` on their own come up in nearly every frontend interview I've heard about.

Go slowly today. If closures feel strange the first time, that's normal. They feel strange to everybody the first time.

## Plan for today

Part 1, how code runs
1. Execution contexts and the call stack
2. When things go wrong: errors, `throw`, `try/catch/finally`
3. Scope, the scope chain, and strict mode
4. Hoisting and the Temporal Dead Zone

Part 2, functions that work with functions
5. Higher-order functions and callbacks
6. Running code later: `setTimeout` and `setInterval`
7. Closures
8. IIFEs and the module pattern

Part 3, `this` and friends
9. `this`: method calls, plain calls, `call`/`apply`/`bind`, and arrow functions
10. Currying and composition
11. Pure functions and side effects
12. Recursion
13. Things worth remembering

---

# Part 1: How code runs

## 1. How JavaScript runs your code

When JavaScript runs a script, it sets up an execution context. Think of it as the environment that holds the variables and functions for that piece of code.

It happens in two phases. First comes the creation phase (some people call it the memory phase), where JS scans the code and reserves memory: function declarations are stored completely, `var` variables are stored as `undefined`, and `let`/`const` are registered but not initialized yet (that's the TDZ, section 4). Then comes the execution phase, where it runs the code line by line and assigns the real values.

Every time you call a function, a new execution context is created for that call and pushed onto the call stack.

### The call stack

```js
function multiply(a, b) {
  return a * b;
}

function square(n) {
  return multiply(n, n);
}

function printSquare(n) {
  const result = square(n);
  console.log(result);
}

printSquare(4);
```

Here's the stack while that runs:

```
 call printSquare   call square    call multiply   multiply returns   square returns
                                   multiply
                    square         square          square
 printSquare        printSquare    printSquare     printSquare        printSquare  (now logs 16)
 global             global         global          global             global
```

It's last in, first out, like a stack of plates. When a function returns, its plate comes off the top. And JavaScript has exactly one call stack, which means it does one thing at a time. Keep that in mind for Day 6.

### Stack overflow

```js
function forever() {
  forever();
}
forever(); // RangeError: Maximum call stack size exceeded
```

Every call adds a plate, nobody ever takes one off, and eventually there's no room left.

Do this once, it's worth ten explanations: open DevTools, go to Sources, put a breakpoint inside `multiply`, and look at the Call Stack panel on the right.

---

## 2. When things go wrong: errors

You've seen plenty of red text by now: `TypeError: Cannot read properties of undefined`, `ReferenceError: x is not defined`, and yesterday `JSON.parse` throwing a `SyntaxError`. Today you learn to create errors on purpose, and to handle them.

### `throw`: raise the alarm yourself

```js
function parseAge(text) {
  const age = Number(text);
  if (Number.isNaN(age)) {
    throw new Error(`"${text}" is not a number`);
  }
  return age;
}

parseAge("25"); // 25
parseAge("abc"); // Uncaught Error: "abc" is not a number
```

`throw` stops the function immediately, the same way `return` does, except that instead of handing back a value it raises an error.

`new Error("message")` creates an error object. The `new` keyword builds an object from a built-in blueprint; you already used `new Date()` in the Day 1 homework, and on Day 7 you'll write your own blueprints with classes. Every error object has a `name` (`"Error"`, `"TypeError"`...), a `message` and a `stack`.

Always throw `Error` objects, never plain strings. `throw "oops"` gives you no stack trace and no `.message`.

### Errors travel down the call stack

This is where section 1 pays off. When a function throws, JavaScript looks in that function for something that handles the error. If it finds nothing, it pops the function off the stack and looks in the caller. Then the caller's caller, and so on, all the way down.

```js
function c() {
  throw new Error("Something broke in c");
}
function b() {
  c();
}
function a() {
  b();
}

a();
// Uncaught Error: Something broke in c
//     at c
//     at b
//     at a      <- the "stack trace" really is the call stack
```

If nothing handles it, the program crashes. In the browser that script stops; in Node the whole process exits.

### `try / catch / finally`: handle it

```js
try {
  const age = parseAge("abc");
  console.log(age); // skipped, because the line above threw
} catch (error) {
  console.error("Could not read the age:", error.message);
} finally {
  console.log("This always runs");
}

console.log("The program keeps going");
```

`try` holds the code that might fail. `catch` only runs if something was thrown, and it receives the error object. `finally` always runs, error or no error, which makes it the place for clean-up like closing a connection or hiding a loading spinner. It's optional. If you don't need the error object you can leave out the parameter: `catch { ... }`.

The error from `c()` above can be caught anywhere further down the stack:

```js
try {
  a();
} catch (err) {
  console.log("Caught at the bottom:", err.message); // "Something broke in c"
}
```

### Built-in error types

| Type             | When                                                            |
| ---------------- | --------------------------------------------------------------- |
| `Error`          | generic                                                         |
| `TypeError`      | wrong type: `null.foo`, calling something that isn't a function |
| `ReferenceError` | using a variable that doesn't exist                             |
| `SyntaxError`    | invalid code, or `JSON.parse` on bad JSON                       |
| `RangeError`     | a number out of range: `new Array(-1)`, too much recursion      |

You can throw whichever type describes the problem best:

```js
function divide(a, b) {
  if (typeof a !== "number" || typeof b !== "number") {
    throw new TypeError("Both arguments must be numbers");
  }
  if (b === 0) {
    throw new RangeError("Cannot divide by zero");
  }
  return a / b;
}

try {
  divide(10, 0);
} catch (err) {
  console.log(err.name, "-", err.message); // "RangeError - Cannot divide by zero"
}
```

### Errors from built-ins: safe JSON parsing

Remember yesterday's `JSON.parse("{bad json}")` crash? Now we can deal with it:

```js
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

safeParse('{"ok":true}'); // { ok: true }
safeParse("{bad json}"); // null, no crash
```

One warning, and I really mean this one: don't swallow errors. Only catch an error when you can do something useful with it, like showing a message or falling back to `null` as above. An empty `catch {}` that hides every problem will cost you whole afternoons of debugging. On Day 7 you'll learn to make your own error types and re-throw the ones you can't handle.

---

## 3. Scope and the scope chain

Scope is where a variable can be used. JavaScript has three kinds: global scope (declared outside any function or block), function scope (declared inside a function), and block scope (`let`/`const` declared inside `{ }`).

### Lexical scope

"Lexical" means the place where you write the code decides the scope, not the place where you call it.

```js
const name = "global";

function outer() {
  const name = "outer";

  function inner() {
    console.log(name); // which one?
  }

  return inner;
}

const fn = outer();
fn(); // "outer"
```

`inner` was written inside `outer`, so it sees `outer`'s variables, no matter where or when it's called later.

(And yes, a function can return another function. Functions are values, Day 2. We'll lean on that a lot in section 7.)

### The scope chain

When JS looks up a variable, it checks the current scope first, then the parent scope, then the grandparent, all the way up to global. If it isn't anywhere, you get a `ReferenceError`.

```js
const a = "A";

function level1() {
  const b = "B";

  function level2() {
    const c = "C";
    console.log(a, b, c); // A B C, it walks up the chain
  }

  level2();
  // console.log(c); // ReferenceError, you can't look DOWN the chain
}

level1();
```

### Shadowing

An inner variable with the same name hides the outer one:

```js
const color = "blue";

function paint() {
  const color = "red"; // shadows the global one
  console.log(color); // "red"
}

paint();
console.log(color); // "blue"
```

It's allowed, but it can be confusing to read. Linters can warn you about it (`no-shadow`).

### Accidental globals

```js
function oops() {
  total = 100; // no let/const/var
}
oops();
console.log(total); // 100, and you've just created a global by accident
```

That's a quiet bug waiting to happen, which brings us to strict mode.

### Strict mode

```js
"use strict"; // at the top of a file or a function
```

Strict mode makes JavaScript less forgiving, which is exactly what you want. Assigning to an undeclared variable throws a `ReferenceError` instead of creating a global. `this` in a plain function call is `undefined` instead of `window` (section 9). Duplicate parameter names become an error. And things that used to fail silently, like writing to a frozen object (Day 3), throw instead.

The nice part: ES modules and classes (both Day 7) are strict automatically, so most modern code is already in strict mode without anyone writing the line.

---

## 4. Hoisting and the Temporal Dead Zone

Hoisting is what the creation phase looks like from the outside: declarations are known before the code runs. People often say "declarations get moved to the top". That's not literally what happens, but it's a handy way to picture it.

### Function declarations are fully hoisted

```js
sayHi(); // "Hi!" (works)

function sayHi() {
  console.log("Hi!");
}
```

### `var` is hoisted and set to `undefined`

```js
console.log(score); // undefined (no error)
var score = 10;
console.log(score); // 10
```

What JS effectively sees:

```js
var score; // the declaration, hoisted
console.log(score); // undefined
score = 10; // the assignment stays where it was
```

### `let` / `const` are hoisted but not initialized (the TDZ)

```js
// console.log(level); // ReferenceError: Cannot access 'level' before initialization
let level = 5;
```

The stretch between the start of the scope and the `let`/`const` line is called the Temporal Dead Zone. The variable exists, but touching it throws.

How do we know `let` really is hoisted? This:

```js
const x = "outer";

function test() {
  // console.log(x); // ReferenceError, NOT "outer"
  const x = "inner";
}
```

If the inner `x` weren't hoisted, that log would just find the outer `x`. It throws because the inner `x` is already registered (sitting in its TDZ), and it shadows the outer one.

The TDZ is a feature, by the way. It turns a quiet bug (`undefined`) into a loud error.

### Function expressions and arrows follow their variable

```js
// greet();  // ReferenceError (const is in the TDZ)
const greet = () => console.log("hello");

// hello();  // TypeError: hello is not a function (var hello is undefined)
var hello = function () {};
```

### Summary

| Declaration          | Hoisted?   | Starts as     | Using it before the line |
| -------------------- | ---------- | ------------- | ------------------------ |
| `function f() {}`    | yes        | the function  | works                    |
| `var x`              | yes        | `undefined`   | `undefined`              |
| `let x` / `const x`  | yes        | uninitialized | `ReferenceError` (TDZ)   |
| `const f = () => {}` | as `const` | uninitialized | `ReferenceError`         |

(Classes, Day 7, behave like `let` here.)

---

# Part 2: Functions that work with functions

## 5. Higher-order functions and callbacks

A higher-order function is one that takes a function as an argument, returns a function, or both.

You already know several. `map`, `filter`, `reduce`, `find` and `sort` from Day 3 all take a function, and `applyTwice` from Day 2 was one too. The function you pass in is called a callback, because it gets "called back" later.

```js
function repeat(times, action) {
  for (let i = 0; i < times; i++) {
    action(i);
  }
}

repeat(3, (i) => console.log(`Round ${i + 1}`));
```

### Why bother?

Because it lets you separate the "what" from the "how":

```js
const people = [
  { name: "Ali", age: 30, active: true, role: "admin" },
  { name: "Mona", age: 16, active: true, role: "user" },
  { name: "Omar", age: 45, active: false, role: "user" },
];

// without HOFs: the same loop written three times
function getAdults(people) { /* loop + if age >= 18 */ }
function getActive(people) { /* loop + if active */ }
function getAdmins(people) { /* loop + if role === "admin" */ }

// with HOFs: one general function, and the condition gets passed in
const where = (list, condition) => list.filter(condition);

where(people, (p) => p.age >= 18); // Ali, Omar
where(people, (p) => p.active); // Ali, Mona
where(people, (p) => p.role === "admin"); // Ali
```

---

## 6. Running code later: `setTimeout` and `setInterval`

After the array methods, timers are the higher-order functions you'll use most. You give them a callback and a delay, and they call it later. They work both in the browser and in Node.

```js
// run once, after a delay (in milliseconds)
const timeoutId = setTimeout(() => {
  console.log("2 seconds passed");
}, 2000);

clearTimeout(timeoutId); // cancel it before it fires

// run over and over
let ticks = 0;
const intervalId = setInterval(() => {
  ticks++;
  console.log("tick", ticks);
  if (ticks === 5) clearInterval(intervalId); // always give yourself a way to stop
}, 1000);

// extra arguments get passed to the callback
setTimeout((name) => console.log(`Hi ${name}`), 500, "Ali");
```

### The surprising part: your code doesn't wait

```js
console.log("Before");
setTimeout(() => console.log("Inside the timer"), 1000);
console.log("After");

// Before
// After
// Inside the timer   (1 second later)
```

`setTimeout` doesn't pause anything. It schedules the callback and returns straight away, so the next line runs immediately. The callback runs later, once the current code has finished.

Why it works that way (the event loop) is the main subject of Day 6. For today, remember this much: the callback runs later, after everything else in the current script.

---

## 7. Closures

The definition you'll hear in interviews goes something like:

> A closure is a function together with the variables from the scope where it was created. The function "remembers" those variables even after the outer function has finished running.

The way I actually think about it:

> Every function carries a backpack holding all the variables it could see when it was born.

### The classic counter

```js
function createCounter() {
  let count = 0; // this goes in the backpack

  return function () {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3

const counter2 = createCounter(); // a brand new backpack
console.log(counter2()); // 1
console.log(counter()); // 4 (the first one carries on, unaffected)
```

Normally, once `createCounter` finished, `count` would be thrown away by the garbage collector. But the function we returned still refers to it, so it stays alive. And every call to `createCounter` makes a new, separate `count`.

### Why closures matter: private data

Nobody outside can reach `count` except through the functions we chose to hand out:

```js
function createBankAccount(initialBalance) {
  let balance = initialBalance; // private

  return {
    deposit(amount) {
      if (amount <= 0) throw new Error("Deposit must be positive");
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) throw new Error("Insufficient funds");
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(1000);
account.deposit(500); // 1500
account.withdraw(200); // 1300
console.log(account.getBalance()); // 1300
console.log(account.balance); // undefined, you can't touch it directly

try {
  account.withdraw(5000);
} catch (err) {
  console.log(err.message); // "Insufficient funds" (section 2 at work)
}
```

That's encapsulation without any classes. Notice the methods use `balance` directly, not `this.balance`. The closure is doing all the work.

### Function factories

```js
function createMultiplier(factor) {
  return (number) => number * factor;
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

double(5); // 10
triple(5); // 15
```

```js
function createGreeter(greeting) {
  return (name) => `${greeting}, ${name}!`;
}

const sayHello = createGreeter("Hello");
const sayAhlan = createGreeter("Ahlan");

sayHello("Mona"); // "Hello, Mona!"
sayAhlan("Karim"); // "Ahlan, Karim!"
```

### `once`: let a function run only one time

A higher-order function that takes a function and gives back a new one:

```js
function once(fn) {
  let called = false;
  let result;

  return function (...args) {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}

const initApp = once(() => {
  console.log("App initialized!");
  return "ready";
});

initApp(); // logs "App initialized!", returns "ready"
initApp(); // logs nothing, returns "ready"
```

`...args` is yesterday's rest parameter: it collects whatever the caller passes in, and `fn(...args)` spreads it back out.

### Wrapping functions (decorators)

The same trick can add behaviour to any function without touching the function itself:

```js
function withLogging(fn) {
  return function (...args) {
    console.log(`Calling ${fn.name} with`, args);
    const result = fn(...args);
    console.log(`Result:`, result);
    return result;
  };
}

function add(a, b) {
  return a + b;
}

const loggedAdd = withLogging(add);
loggedAdd(2, 3);
// Calling add with [2, 3]
// Result: 5
```

Express middleware, React higher-order components and TypeScript decorators are all built on this same idea.

### The famous loop interview question

Now that you know timers, here's a classic:

```js
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// prints: 4, 4, 4   (!!)
```

Why? `var` is function-scoped, so there's one single `i` shared by all three callbacks. By the time they run, 100ms later, the loop is long finished and `i` is `4`.

The fix is just `let`. `let` makes a new `i` for every round of the loop, so each callback closes over its own:

```js
for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// prints: 1, 2, 3
```

Before ES6, people fixed it by wrapping the loop body in an IIFE to get a fresh scope (section 8). You'll still see that in old code.

### A note on memory

A closure keeps its variables alive for as long as the function exists. Usually that's exactly what you want. But if a closure holds on to a huge object and never goes away (an event listener you never remove, say, Day 5), that memory never gets freed. Just something to keep in the back of your mind.

---

## 8. IIFEs and the module pattern

IIFE stands for Immediately Invoked Function Expression: a function that runs the moment it's defined.

```js
(function () {
  const secret = "only visible in here";
  console.log("IIFE ran!");
})();

// arrow version
(() => {
  console.log("Arrow IIFE ran!");
})();
```

Before ES6 modules and `let`/`const`, this was the standard way to get a private scope and keep things out of the global one.

### The module pattern (closure + IIFE)

```js
const ShoppingCart = (function () {
  const items = []; // private

  function calculateTotal() {
    // private helper
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  return {
    // the public part
    add(name, price, qty = 1) {
      items.push({ name, price, qty });
    },
    getTotal() {
      return calculateTotal();
    },
    count() {
      return items.length;
    },
  };
})();

ShoppingCart.add("Book", 150, 2);
ShoppingCart.add("Pen", 10);
console.log(ShoppingCart.getTotal()); // 310
console.log(ShoppingCart.items); // undefined, private
```

Today we'd use ES modules for this (Day 7). You'll still come across this pattern in older codebases and libraries, so it's worth being able to recognize it.

---

# Part 3: `this` and friends

## 9. `this`

On Day 3 we kept methods simple and I promised `this` would come later. Here it is.

`this` confuses more people than anything else in JavaScript. If you remember one sentence from this section, make it this one: for a regular function, `this` is decided by how the function is called, not where it's written.

(Arrow functions are the exception. They don't have their own `this` at all. More on that below.)

There are four rules altogether. You'll learn three today. The fourth, calling with `new`, arrives on Day 7 along with classes.

### Rule 1: method call (implicit binding)

When you call a function as a method, `object.method()`, `this` is the object to the left of the dot.

```js
const user = {
  name: "Omar",
  greet() {
    return `Hi, I'm ${this.name}`;
  },
};

user.greet(); // "Hi, I'm Omar", this = user
```

That's what lets one method work for whatever object it's called on.

### Rule 2: plain call (default binding)

A plain call, `fn()`, with nothing to the left of a dot. In strict mode (section 3), and in modules and classes, `this` is `undefined`. In sloppy mode it's the global object (`window` in a browser).

```js
"use strict";
function whoAmI() {
  return this;
}
whoAmI(); // undefined
```

### Rule 3: explicit binding with `call`, `apply` and `bind`

All three let you set `this` yourself.

```js
function introduce(greeting, punctuation) {
  return `${greeting}, I'm ${this.name}${punctuation}`;
}

const ali = { name: "Ali" };

// call: arguments one by one
introduce.call(ali, "Hello", "!"); // "Hello, I'm Ali!"

// apply: arguments as an array
introduce.apply(ali, ["Hey", "."]); // "Hey, I'm Ali."

// bind: gives you a NEW function with `this` locked in (it doesn't call it)
const aliIntro = introduce.bind(ali);
aliIntro("Hi", "?"); // "Hi, I'm Ali?"
```

A way to remember them: Call takes Commas, Apply takes an Array, Bind is for later.

#### Borrowing a method

```js
const person1 = {
  name: "Sara",
  describe() {
    return `${this.name} is here`;
  },
};
const person2 = { name: "Nour" };

person1.describe.call(person2); // "Nour is here"
```

#### Partial application with `bind`

`bind` can lock in arguments too:

```js
function multiply(a, b) {
  return a * b;
}

const double = multiply.bind(null, 2); // this = null (not used), a = 2
double(7); // 14
```

Two small things: you can't re-bind a function that's already bound, and `bind`/`call`/`apply` do nothing to an arrow function's `this`. Arrows simply ignore them.

If more than one rule applies, explicit binding (`call`/`apply`/`bind`) beats a method call, and a method call beats a plain call.

### The most common `this` bug: losing it

```js
const user = {
  name: "Omar",
  greet() {
    return `Hi, I'm ${this.name}`;
  },
};

const greetFn = user.greet; // just a reference to the function
greetFn(); // "Hi, I'm undefined" (or a TypeError in strict mode)
```

The function was written inside `user`, but it's called without `user.` in front of it. So rule 1 doesn't apply; rule 2 does.

Exactly the same thing happens when you pass a method as a callback, to a timer for instance:

```js
setTimeout(user.greet, 1000); // `this` is lost: setTimeout calls it as a plain function
```

Two fixes:

```js
setTimeout(() => user.greet(), 1000); // 1. wrap it in an arrow (now it's a method call again)
setTimeout(user.greet.bind(user), 1000); // 2. bind it (rule 3)
```

You'll hit the very same problem with event listeners on Day 5.

### Arrow functions don't have their own `this`

An arrow function uses the `this` of the code around it, the same way it would use any other outer variable.

That makes arrows perfect inside methods:

```js
const timer = {
  seconds: 0,
  start() {
    setInterval(() => {
      this.seconds++; // `this` comes from start(), which is timer
      console.log(this.seconds);
    }, 1000);
  },
};
timer.start(); // 1, 2, 3...
```

With a regular function inside `setInterval`, `this` would be wrong:

```js
start() {
  setInterval(function () {
    this.seconds++; // `this` is NOT timer here, so you get NaN or a TypeError
  }, 1000);
}
```

But the same thing makes arrows a bad choice for the methods themselves:

```js
const counter = {
  count: 0,
  increment: () => {
    this.count++; // `this` is NOT counter. It's whatever `this` was outside.
  },
};
```

So the habit to build: object methods are regular functions (method shorthand, `increment() { ... }`), and callbacks inside those methods are arrows.

### `this` cheat sheet

| How it's called                                      | `this` is                                   |
| ---------------------------------------------------- | ------------------------------------------- |
| `obj.fn()`                                           | `obj`                                       |
| `fn()`                                               | `undefined` (strict) / `window` (sloppy)    |
| `fn.call(obj)` / `fn.apply(obj)` / `fn.bind(obj)()`  | `obj`                                       |
| arrow function                                       | whatever `this` is in the surrounding code  |

Day 5 adds a row for event listeners, and Day 7 adds one for `new`.

---

## 10. Currying and composition

### Currying

Currying turns a function that takes several arguments into a chain of functions that take one argument each.

```js
// normal
const add = (a, b, c) => a + b + c;
add(1, 2, 3); // 6

// curried
const curriedAdd = (a) => (b) => (c) => a + b + c;
curriedAdd(1)(2)(3); // 6

const add10 = curriedAdd(10); // remembers a = 10
const add10and5 = add10(5); // remembers b = 5
add10and5(1); // 16
```

Something more practical:

```js
const formatPrice = (currency) => (amount) => `${amount.toFixed(2)} ${currency}`;

const toEGP = formatPrice("EGP");
const toUSD = formatPrice("USD");

[100, 250.5].map(toEGP); // ["100.00 EGP", "250.50 EGP"]
toUSD(9.9); // "9.90 USD"
```

It's closures all the way down.

### Composition: plugging functions together

```js
const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const slugify = (s) => s.replaceAll(" ", "-");

// pipe: run the functions left to right
const pipe = (...fns) => (value) => fns.reduce((acc, fn) => fn(acc), value);

const toSlug = pipe(trim, lower, slugify);
toSlug("  Hello World From JS  "); // "hello-world-from-js"
```

Small functions that each do one thing, combined into bigger ones. That's the heart of functional programming.

---

## 11. Pure functions and side effects

A pure function always gives the same output for the same input, and it doesn't change anything outside itself (no side effects).

```js
// pure
const add = (a, b) => a + b;
const toUpper = (s) => s.toUpperCase();

// impure: depends on something outside
let taxRate = 0.14;
const withTax = (price) => price * (1 + taxRate);

// impure: changes something outside (a side effect)
const cart = [];
const addToCart = (item) => cart.push(item);

// impure: a different result every time
const roll = () => Math.random();
```

Side effects include changing a global or an argument, writing to the page, `console.log`, network requests, saving data in the browser, and so on.

You can't avoid side effects completely, and you shouldn't try. An app with no side effects does nothing at all. The aim is to keep most of your functions pure and put the side effects in a few obvious places.

Pure functions are easy to test (input in, output out, no setup), easy to reason about (no hidden surprises), and safe to reuse and cache (memoization, Day 8).

```js
// making the impure ones pure: pass in everything they need
const withTaxPure = (price, rate) => price * (1 + rate);

// and return a new array instead of changing the old one
const addToCartPure = (cart, item) => [...cart, item];
```

---

## 12. Recursion

A recursive function is one that calls itself. Every recursive function needs a base case, which says when to stop, and a recursive case, which calls itself again with a smaller version of the problem.

```js
function countdown(n) {
  if (n === 0) {
    // base case
    console.log("Liftoff!");
    return;
  }
  console.log(n);
  countdown(n - 1); // recursive case, a smaller problem
}
countdown(3); // 3, 2, 1, Liftoff!
```

### Factorial

```js
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

factorial(5); // 120
// 5 * factorial(4)
// 5 * 4 * factorial(3)
// 5 * 4 * 3 * factorial(2)
// 5 * 4 * 3 * 2 * factorial(1)
// 5 * 4 * 3 * 2 * 1
```

Every one of those calls is a plate on the call stack from section 1. Forget the base case and you get the stack overflow from section 1, too.

### Where recursion really shines: nested data

```js
const folder = {
  name: "root",
  files: ["a.txt", "b.txt"],
  children: [
    { name: "src", files: ["index.js"], children: [] },
    {
      name: "docs",
      files: ["readme.md"],
      children: [{ name: "img", files: ["logo.png", "bg.png"], children: [] }],
    },
  ],
};

function countFiles(dir) {
  let total = dir.files.length;
  for (const child of dir.children) {
    total += countFiles(child); // the same problem, on a smaller folder
  }
  return total;
}

countFiles(folder); // 6
```

Try writing that with plain loops and you'll see why recursion is popular. Trees are a natural fit: the page structure you'll meet on Day 5, file systems, comment threads, nested JSON.

### Recursion vs loops

Anything you can write recursively you can write with a loop, and the other way round. Recursion is often clearer for tree-shaped data. Loops are usually faster and can't overflow the stack. JavaScript has a stack limit (somewhere around 10,000 calls, depending on the engine), so don't recurse through a list with a million items.

---

## 13. Things worth remembering

1. The call stack explains a lot: recursion, stack traces, and how errors travel.
2. Throw `Error` objects, never strings. Only catch errors where you can do something useful.
3. Lexical scope: where you write a function decides what it can see.
4. Don't rely on `var` hoisting. Declare things before you use them; `let`/`const` help by throwing (TDZ).
5. `setTimeout` doesn't pause your code. The callback runs later.
6. A closure is a function plus its backpack of variables. Use it for private state and factories.
7. `var` in a loop with `setTimeout`? Use `let`.
8. For regular functions, `this` is decided at call time. Look to the left of the dot.
9. Methods are regular functions. Callbacks inside methods are arrows.
10. Passing a method as a callback? Wrap it (`() => obj.method()`) or bind it.
11. Call = commas, Apply = array, Bind = later.
12. Keep most functions pure, and push the side effects to the edges.
13. Recursion needs a base case, and every call has to get closer to it.
14. Use the DevTools debugger. Breakpoints plus the Scope and Call Stack panels show you everything we talked about today.

---

## Quick self-check

```js
// 1
console.log(a);
var a = 1;

// 2
function makeAdder(x) {
  return (y) => x + y;
}
console.log(makeAdder(5)(10));

// 3
const obj = {
  name: "obj",
  regular() { return this.name; },
  arrow: () => typeof this,
};
console.log(obj.regular());
const r = obj.regular;
// what does r() give in strict mode?

// 4
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}

// 5
try {
  console.log("A");
  throw new Error("B");
  console.log("C");
} catch (err) {
  console.log(err.message);
} finally {
  console.log("D");
}
```

<details>
<summary>Answers</summary>

1. `undefined`, because `var` is hoisted with the value `undefined`.
2. `15`: the closure remembers `x = 5`.
3. `"obj"`. Then `r()` throws a TypeError in strict mode (`this` is `undefined`, so reading `this.name` fails). In sloppy mode it returns `window.name`, usually `""`.
4. `3, 3, 3`: there's one shared `var i`.
5. `A`, `B`, `D`. `"C"` never prints: `throw` jumps straight to `catch`, and `finally` always runs.

</details>

---

Tomorrow (Day 5): we finally make web pages do things. The DOM and events.
