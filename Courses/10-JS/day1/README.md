# Day 1: Foundations

> "Any application that can be written in JavaScript, will eventually be written in JavaScript."
> (Jeff Atwood, half joking, but he was right)

Today we build the ground floor. Nothing fancy, but **everything** later depends on it. If types and coercion feel shaky, Day 3 and Day 4 will feel like magic, and not the good kind.

## Today's plan

1. What JavaScript is (and isn't)
2. Where JavaScript runs
3. Running your first code (3 different ways)
4. Statements, comments and semicolons
5. Variables: `let`, `const` (and a quick look at `var`)
6. Data types
7. Strings
8. Numbers (and why `0.1 + 0.2` is not `0.3`)
9. Operators
10. Type conversion and coercion
11. Talking to the user: `console`, `alert`, `prompt`
12. Tips & tricks

---

## 1. What is JavaScript?

JavaScript is a **high-level, dynamically typed, interpreted (well, JIT-compiled) programming language**. That's the textbook sentence. Here's what it actually means:

- **High-level**: you don't manage memory by hand. There's a garbage collector that cleans up after you.
- **Dynamically typed**: a variable doesn't have a fixed type. It can hold a number now and a string later. (Whether that's a feature or a bug depends on who you ask.)
- **JIT-compiled**: modern engines (like Google's V8) don't just read your code line by line. They compile hot paths to machine code while the program runs. That's why JS is fast today.
- **Single-threaded with an event loop**: it does one thing at a time but can _wait_ for many things at once. We'll spend all of Day 6 on this.

### A tiny bit of history (it explains a lot of the weirdness)

- **1995**: Brendan Eich wrote the first version at Netscape in about **10 days**. Yes, ten. A lot of the quirks we'll meet come from that rush.
- It was named "JavaScript" mostly for marketing, because Java was hot back then. **Java and JavaScript are not related.** Like "car" and "carpet".
- **ECMAScript** is the official standard. JavaScript is an implementation of it.
- **2015, ES6 (ES2015)**: the big upgrade. `let`, `const`, arrow functions, classes, promises, modules, template literals...
- Since then there's a **new version every year** (ES2016, ES2017, ...). Small, steady improvements.

> **Interview tip:** If someone asks "what's the difference between JavaScript and ECMAScript?", say: ECMAScript is the specification, JavaScript is the language that implements it (along with browser/Node APIs that aren't part of the spec).

---

## 2. Where does JavaScript run?

JavaScript needs a **host environment**, and every host has an **engine** inside it.

| Host          | Engine         | What it gives you extra                               |
| ------------- | -------------- | ----------------------------------------------------- |
| Chrome / Edge | V8             | `document`, `window`, DOM, `fetch`, `localStorage`... |
| Firefox       | SpiderMonkey   | Same browser APIs                                     |
| Safari        | JavaScriptCore | Same browser APIs                                     |
| Node.js       | V8             | File system (`fs`), `process`, servers, no DOM        |

The **language** is the same everywhere: variables, functions, loops. What changes are the **APIs** around it. That's why `document.querySelector` works in Chrome but crashes in Node, and `require('fs')` works in Node but not in the browser.

---

## 3. Running your first code

### Option A: The browser console (fastest)

Open any page, press `F12` (or `Ctrl+Shift+J` / `Cmd+Option+J`), go to the **Console** tab, and type:

```js
console.log("Hello, world!");
2 + 2;
```

Great for experiments. Terrible for anything longer than three lines.

### Option B: An HTML file + a JS file

`index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Day 1</title>
    <script src="app.js"></script>
  </head>
  <body>
    <h1>Open the console (F12)</h1>
  </body>
</html>
```

`app.js`

```js
console.log("Hello from app.js");
```

Open it with Live Server, or just double-click the HTML file.

## 4. Statements, comments and semicolons

```js
// This is a single-line comment

/*
  This is a multi-line comment.
  Use it for longer explanations.
*/

let age = 25; // a statement usually ends with a semicolon
```

### Do I need semicolons?

## JavaScript has **ASI (Automatic Semicolon Insertion)**: it adds semicolons for you in most places. Most of the time that works fine.

## 5. Variables

A variable is a **named box** where you keep a value.

```js
let userName = "Omar";
const birthYear = 1999;

userName = "Mona"; // fine, let can be reassigned
// birthYear = 2000; // TypeError: Assignment to constant variable.
```

### `let` vs `const` vs `var`

|               | `const`               | `let`                      | `var`                           |
| ------------- | --------------------- | -------------------------- | ------------------------------- |
| Can reassign? | No                    | Yes                        | Yes                             |
| Scope         | Block `{ }`           | Block `{ }`                | Function                        |
| Hoisted?      | Yes, but in the "TDZ" | Yes, but in the "TDZ"      | Yes, initialized as `undefined` |
| Use it?       | **Default choice**    | When the value must change | Avoid in new code               |

We'll explain hoisting and the TDZ properly on Day 4. For now:

> **My rule:** Use `const` by default. Switch to `let` only when you _actually_ need to reassign. Never use `var` in new code. You'll still see it in old code, so you need to recognize it.

### `const` does NOT mean "the value can't change"

It means **the variable can't be pointed at something else**. If the value is an object or array, you can still change what's _inside_ it:

```js
const scores = [10, 20];
scores.push(30); // totally fine
console.log(scores); // [10, 20, 30]

// scores = [1, 2];  // TypeError, can't reassign the variable itself
```

This confuses everyone the first time. It'll make complete sense on Day 3 when we talk about references.

### Naming rules and conventions

```js
// Valid
let firstName;
let _private;
let $element;
let user2;

// Invalid
// let 2user;      // can't start with a digit
// let first-name; // hyphen = minus operator
// let let;        // reserved word

// Conventions (not enforced, but everyone follows them)
let isLoggedIn = true; // camelCase for variables
const MAX_LOGIN_ATTEMPTS = 5; // UPPER_SNAKE_CASE for "real" constants
const hasPermission = false; // booleans read like questions: is/has/can
```

> **Tip:** Name things by **what they hold**, not their type. `users` beats `arr`. `totalPrice` beats `num`. You'll read code 10× more than you write it.

---

## 6. Data types

JavaScript has **8 data types**: 7 **primitives** and 1 **object** type.

| Type        | Example                               | Notes                             |
| ----------- | ------------------------------------- | --------------------------------- |
| `string`    | `"hello"`, `'hi'`, `` `yo` ``         | Text                              |
| `number`    | `42`, `3.14`, `-7`, `NaN`, `Infinity` | One type for ints and floats      |
| `bigint`    | `9007199254740993n`                   | Huge integers                     |
| `boolean`   | `true`, `false`                       |                                   |
| `undefined` | `undefined`                           | "No value was assigned yet"       |
| `null`      | `null`                                | "Intentionally empty"             |
| `symbol`    | `Symbol("id")`                        | Unique identifiers (Day 8)        |
| `object`    | `{}`, `[]`, functions, dates...       | Everything that isn't a primitive |

### `typeof`

```js
typeof "hello"; // "string"
typeof 42; // "number"
typeof 10n; // "bigint"
typeof true; // "boolean"
typeof undefined; // "undefined"
typeof Symbol(); // "symbol"
typeof {}; // "object"
typeof []; // "object"   <- arrays are objects
typeof function () {}; // "function" <- special case, still an object underneath
typeof null; // "object"   <- a bug from 1995 that can never be fixed
```

> **Why is `typeof null === "object"`?** In the very first implementation, values were stored with a type tag, and the tag for objects was `0`. `null` was represented as the NULL pointer (all zeros), so it got the object tag. Fixing it now would break half the internet.

How to check properly:

```js
const value = null;
value === null; // true, the correct way to check for null
Array.isArray([1, 2]); // true, the correct way to check for an array
```

### `undefined` vs `null`

```js
let a; // declared, never assigned
console.log(a); // undefined, JS put that there

let selectedUser = null; // I'm saying on purpose: "nothing selected yet"
```

Think of it like this: **`undefined` is JavaScript saying "nothing here"**. **`null` is _you_ saying "nothing here"**.

### Primitives are immutable and copied by value

```js
let x = 10;
let y = x; // y gets a COPY of 10
y = 20;
console.log(x); // 10, untouched
```

Objects behave differently (they're copied by _reference_). That's a Day 3 story, but keep this example in mind.

---

## 7. Strings

```js
const single = "Hello";
const double = "Hello";
const backtick = `Hello`; // template literal
```

### Template literals: use them

```js
const name = "Ali";
const items = 3;

// The old way
const msg1 = "Hi " + name + ", you have " + items + " items in your cart.";

// The modern way
const msg2 = `Hi ${name}, you have ${items} items in your cart.`;

// Any expression works inside ${}
const msg3 = `Total: ${items * 50} EGP`;

// Multi-line strings for free
const html = `
  <div class="card">
    <h2>${name}</h2>
  </div>
`;
```

### Useful string methods

```js
const text = "  JavaScript is Fun  ";

text.length; // 21 (a property, not a method, so no parentheses)
text.trim(); // "JavaScript is Fun"
text.toUpperCase(); // "  JAVASCRIPT IS FUN  "
text.toLowerCase(); // "  javascript is fun  "
text.includes("Fun"); // true
text.trim().startsWith("J"); // true
text.trim().endsWith("n"); // true
text.indexOf("is"); // 13 (-1 if not found)
text.trim().slice(0, 4); // "Java"
text.trim().slice(-3); // "Fun" (negative = count from the end)
text.replace("Fun", "Awesome"); // replaces the FIRST match
"a-b-c".replaceAll("-", "+"); // "a+b+c"
"a,b,c".split(","); // ["a", "b", "c"]
"ha".repeat(3); // "hahaha"
"5".padStart(3, "0"); // "005", great for formatting IDs/time
"Hello".at(-1); // "o"  (newer, supports negative index)
"Hello"[0]; // "H"
```

### Strings are immutable

```js
let word = "cat";
word[0] = "b"; // silently does nothing
console.log(word); // "cat"

word = "b" + word.slice(1); // create a NEW string instead
console.log(word); // "bat"
```

Every string method returns a **new** string. None of them change the original. Students forget this constantly:

```js
let city = "cairo";
city.toUpperCase(); // the result is thrown away!
console.log(city); // "cairo"

city = city.toUpperCase(); // assign the result
console.log(city); // "CAIRO"
```

---

## 8. Numbers

JavaScript has **one** number type for both integers and decimals: a 64-bit floating point (IEEE 754).

```js
const age = 30;
const price = 19.99;
const big = 1_000_000; // numeric separators, much easier to read
const hex = 0xff; // 255
const sci = 2.5e6; // 2500000
```

### The famous one

```js
0.1 + 0.2; // 0.30000000000000004
0.1 + 0.2 === 0.3; // false
```

This is **not** a JavaScript bug. It happens in Python, Java, C, every language that uses IEEE 754 floats. `0.1` can't be represented exactly in binary, the same way `1/3` can't be written exactly in decimal.

How to deal with it:

```js
// 1. Round for display
(0.1 + 0.2).toFixed(2); // "0.30" (returns a STRING)

// 2. Compare with a tolerance
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON; // true

// 3. For money, work in the smallest unit (piasters / cents) as integers
const priceInCents = 1999; // 19.99
```

### Special values

```js
10 / 0; // Infinity
-10 / 0; // -Infinity
"abc" * 2; // NaN (Not a Number)
typeof NaN; // "number"   (ironic, I know)
NaN === NaN; // false      (the only value not equal to itself)

Number.isNaN(NaN); // true, use this
Number.isNaN("hello"); // false
isNaN("hello"); // true   <- old global version, converts first. Avoid.
```

### Converting strings to numbers

```js
Number("42"); // 42
Number("42px"); // NaN, strict: the whole string must be a number
Number(""); // 0     <- careful!
Number(" 12 "); // 12 (whitespace is ignored)

parseInt("42px"); // 42, reads until it hits a non-digit
parseInt("3.99"); // 3
parseFloat("3.99kg"); // 3.99
parseInt("101", 2); // 5, second argument is the base (radix)

+"42"; // 42, the unary plus shortcut
```

> **Tip:** Use `Number()` when the input must be a clean number (like form fields). Use `parseInt`/`parseFloat` when you're pulling a number out of text like `"16px"`. And always pass the radix to `parseInt` (`parseInt(x, 10)`). Linters will remind you.

### `Math`: your toolbox

```js
Math.round(4.5); // 5
Math.floor(4.9); // 4
Math.ceil(4.1); // 5
Math.trunc(-4.9); // -4 (just chops off the decimal)
Math.max(3, 9, 1); // 9
Math.min(3, 9, 1); // 1
Math.abs(-7); // 7
Math.pow(2, 10); // 1024 (or 2 ** 10)
Math.sqrt(81); // 9
Math.random(); // 0 <= x < 1

// Random integer between min and max (inclusive). You'll use this forever.
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
randomInt(1, 6); // a dice roll
```

### Safe integers and BigInt

```js
Number.MAX_SAFE_INTEGER; // 9007199254740991
9007199254740991 + 2; // 9007199254740992  <- wrong!
9007199254740991n + 2n; // 9007199254740993n <- correct with BigInt
// 10n + 5;                     // TypeError, can't mix BigInt and Number
```

You'll rarely need BigInt. Database IDs from some APIs and cryptography are the usual cases.

---

## 9. Operators

### Arithmetic

```js
10 + 3; // 13
10 - 3; // 7
10 * 3; // 30
10 / 3; // 3.3333333333333335
10 % 3; // 1  (remainder, super useful: even/odd, cycling through lists)
2 ** 3; // 8  (exponent)
```

```js
// % in real life
const n = 7;
n % 2 === 0 ? "even" : "odd"; // "odd"
```

### Increment / decrement: prefix vs postfix

```js
let count = 5;
console.log(count++); // 5, returns the OLD value, then increments
console.log(count); // 6

let other = 5;
console.log(++other); // 6, increments first, then returns the NEW value
```

> **Tip:** If you have to think about whether it's prefix or postfix, the code is too clever. Write `count += 1` on its own line and move on.

### Assignment operators

```js
let x = 10;
x += 5; // x = x + 5  -> 15
x -= 3; // 12
x *= 2; // 24
x /= 4; // 6
x %= 4; // 2
x **= 3; // 8

// Logical assignment (ES2021), explained properly on Day 2
let user = null;
user ??= "Guest"; // assign only if user is null/undefined
```

### Comparison: `==` vs `===`

This is the big one.

```js
5 === 5; // true
5 === "5"; // false, different types, so not equal. End of story.

5 == "5"; // true, converts "5" to 5 first
0 == false; // true
"" == 0; // true
null == undefined; // true
null == 0; // false (yes, really)
```

`===` (strict equality) checks **value and type**, no conversion.
`==` (loose equality) **converts types first**, using rules almost nobody remembers.

> **Rule:** Always use `===` and `!==`.
>
> The only exception some teams allow is `value == null`, which is true for both `null` and `undefined`. It's a known idiom, but it's fine to avoid that too.

Other comparisons:

```js
10 > 5; // true
10 >= 10; // true
"apple" < "banana"; // true, strings compare letter by letter (by Unicode code)
"Zebra" < "apple"; // true, uppercase letters come before lowercase!
"10" < "9"; // true, both strings, so "1" < "9"
10 < 9; // false
```

### Logical operators (preview)

```js
true && false; // false (AND)
true || false; // true  (OR)
!true; // false (NOT)
```

Tomorrow we'll see that `&&` and `||` don't actually return `true`/`false`. They return one of the _operands_. That's where it gets interesting.

### Operator precedence

```js
2 + 3 * 4; // 14, not 20
(2 + 3) * 4; // 20
```

When in doubt, **add parentheses**. They cost nothing and make the code clearer for the next person (who is usually you, three months later).

---

## 10. Type conversion and coercion

- **Conversion (explicit)**: _you_ convert on purpose: `Number("5")`, `String(5)`, `Boolean(1)`.
- **Coercion (implicit)**: _JavaScript_ converts behind your back because an operator needs a certain type.

### Explicit conversion

```js
String(123); // "123"
(123).toString(); // "123"
Number("123"); // 123
Boolean(1); // true
Boolean(0); // false
Boolean("hi"); // true
Boolean(""); // false
```

### Implicit coercion: the rules worth memorizing

**Rule 1: `+` with a string → string concatenation wins.**

```js
"5" + 3; // "53"
3 + "5"; // "35"
1 + 2 + "3"; // "33"   (left to right: 1+2 = 3, then 3+"3" = "33")
"1" + 2 + 3; // "123"
```

**Rule 2: `-`, `*`, `/`, `%` → always convert to numbers.**

```js
"10" - 2; // 8
"10" * "2"; // 20
"10" / 2; // 5
"abc" - 1; // NaN
```

**Rule 3: in a condition (if, while, &&, ||, !), values become booleans.**

The **falsy** values. Memorize these, there are only a few:

```js
false;
0 - 0;
0n;
(""); // empty string
null;
undefined;
NaN;
```

**Everything else is truthy.** Including these, which surprise people:

```js
Boolean("0"); // true, non-empty string
Boolean("false"); // true, non-empty string
Boolean([]); // true, empty array is still an object
Boolean({}); // true
Boolean(" "); // true, a space is a character
```

### The "WAT" wall (just for fun, but you should understand _why_)

```js
[] + []; // ""          (both become empty strings)
true + true; // 2           (true -> 1)
"b" + "a" + +"a" + "a"; // "baNaNa"   (+"a" is NaN)
```

You'll never write code like this. But if you understand **why** each one happens, you understand coercion.

> **Takeaway:** Be **explicit**. If you want a number, use `Number()`. If you want a string, use a template literal or `String()`. Don't make the next reader solve a puzzle.

---

## 11. Talking to the user

### The console: more than `log`

```js
console.log("Normal message");
console.info("Info");
console.warn("Something looks off"); // yellow
console.error("Something broke"); // red, with a stack trace

const user = { name: "Nour", age: 22 };
console.log("user:", user); // label your logs!
console.log({ user }); // trick: prints { user: {...} } with the name

console.table([
  { name: "Ali", score: 90 },
  { name: "Mai", score: 85 },
]); // pretty table

console.time("loop");
for (let i = 0; i < 1_000_000; i++) {}
console.timeEnd("loop"); // loop: 2.1ms

console.group("Details");
console.log("inside the group");
console.groupEnd();

console.clear();
```

### Browser-only dialogs

```js
alert("Welcome!"); // just a message
const ok = confirm("Delete this item?"); // true / false
const answer = prompt("What's your name?"); // string, or null if cancelled
```

> **Careful:** `prompt` **always returns a string** (or `null`). So:
>
> ```js
> const a = prompt("First number"); // "5"
> const b = prompt("Second number"); // "3"
> console.log(a + b); // "53"  <- the classic Day 1 bug
> console.log(Number(a) + Number(b)); // 8
> ```

These dialogs block the whole page and look dated. Fine for learning, never in real products. On Day 5 we'll use real form inputs instead.

---

## 12. Tips & tricks from today

1. **`const` first, `let` when needed, `var` never.**
2. **`===` always.** Pretend `==` doesn't exist.
3. **Template literals** instead of `+` concatenation.
4. `console.log({ variable })` prints the variable _with its name_. Tiny trick, huge time-saver.
5. **Strings are immutable.** String methods return new strings, so assign the result.
6. Need a number from user input? `Number(input)` then check with `Number.isNaN()`.
7. Never compare floats with `===`. Round them or use a tolerance.
8. `typeof null === "object"`. Check null with `=== null`.
9. Memorize the **8 falsy values**. Everything else is truthy.
10. Use **numeric separators** for big numbers: `1_000_000` instead of `1000000`.
11. Put returned values on the **same line** as `return`.

---

## Quick self-check

Can you answer these without running the code? Then run them to check.

```js
console.log(typeof NaN);
console.log("3" * "4");
console.log("3" + 4 + 5);
console.log(3 + 4 + "5");
console.log(Boolean("0"));
console.log(null === undefined);
console.log(null == undefined);
console.log(0.1 * 3);
```

<details>
<summary>Answers</summary>

```
number
12
"345"
"75"
true
false
true
0.30000000000000004
```

</details>

---

**Next up (Day 2):** making decisions with `if`/`switch`, repeating with loops, and writing our first real functions.
