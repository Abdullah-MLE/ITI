# Day 2: Control Flow & Functions

Until now our programs ran top to bottom, every line, every time. Today they learn to make decisions (conditions), to repeat things (loops), and we start packing logic into reusable pieces (functions).

I'll be honest: with what you learn today you can already write most programs. Everything after this is about writing them better.

A note on today's examples: they only use what you saw on Day 1 (variables, strings, numbers, operators, `console.log`) plus what we build today. Arrays and objects come tomorrow, so everything here works with plain values.

## Plan for today

Part 1, making decisions
1. `if` / `else if` / `else`
2. The ternary operator
3. Logical operators, properly this time: short-circuiting, `||`, `&&`, `??`
4. Logical assignment: `||=`, `&&=`, `??=`
5. `switch`

Part 2, repeating
6. Loops: `for`, `while`, `do...while`, `for...of`
7. `break`, `continue` and labeled loops

Part 3, functions
8. Writing and calling your own functions
9. Parameters, arguments and `return`
10. Default parameters
11. Function expressions and arrow functions
12. Guard clauses
13. Functions are values
14. A first look at scope
15. Things worth remembering

---

# Part 1: Making decisions

## 1. `if` / `else if` / `else`

```js
const hour = 14;

if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
```

Two things to notice. The condition inside the `( )` gets turned into a boolean, so the falsy list from yesterday applies here. And only the first branch that matches runs, which means the order of your conditions matters:

```js
// bug: wrong order
const score = 95;
if (score >= 50) {
  console.log("Pass"); // this runs, and we never get to "Excellent"
} else if (score >= 90) {
  console.log("Excellent");
}
```

Put the most specific condition first.

### Combining conditions

You met `&&`, `||` and `!` yesterday. This is what they're for:

```js
const age = 20;
const hasTicket = true;

if (age >= 18 && hasTicket) {
  console.log("Welcome in");
}

if (age < 12 || age > 65) {
  console.log("Discount price");
}

if (!hasTicket) {
  console.log("Please buy a ticket first");
}
```

### Always use braces

```js
const isAdmin = false;

// works... until someone adds a second line
if (isAdmin) console.log("Opening the dashboard");

// six months later:
if (isAdmin)
  console.log("Opening the dashboard");
  console.log("Deleting all users..."); // <- this ALWAYS runs. The indentation is lying to you.
```

Braces cost you two characters. Leaving them out can cost you a very awkward meeting.

---

## 2. The ternary operator

`condition ? valueIfTrue : valueIfFalse`

```js
const age = 20;
const status = age >= 18 ? "adult" : "minor";
console.log(status); // "adult"

const n = 7;
console.log(n % 2 === 0 ? "even" : "odd"); // "odd"

// really handy inside template literals
const count = 3;
console.log(`You have ${count} item${count === 1 ? "" : "s"}`); // "You have 3 items"
```

The difference from `if` is worth understanding. A ternary is an expression: it produces a value. An `if` is a statement: it does something. That's why a ternary fits inside `${}` and an `if` doesn't.

Please don't nest them, though:

```js
// please don't
const label = score > 90 ? "A" : score > 80 ? "B" : score > 70 ? "C" : "F";
```

Once there are more than two outcomes, use `if/else`. Later today you'll see something even cleaner: a small function with early `return`s.

---

## 3. Logical operators, the full story

Yesterday I said `&&` and `||` don't really return `true` or `false`. Here's what they actually do:

- `a || b` gives you the first truthy value (or the last value, if none of them are truthy).
- `a && b` gives you the first falsy value (or the last value, if all of them are truthy).

```js
console.log("hello" || "world"); // "hello"
console.log("" || "world");      // "world"
console.log(0 || null || "x");   // "x"
console.log(0 || null);          // null (nothing truthy, so the last one)

console.log("hello" && "world"); // "world"
console.log("" && "world");      // ""
console.log(1 && 2 && 3);        // 3
```

### Short-circuiting

JavaScript stops evaluating as soon as it knows the answer:

```js
false && console.log("never runs"); // && stops at the first falsy value
true || console.log("never runs");  // || stops at the first truthy value
```

You'll see two patterns built on this everywhere:

```js
// 1. a default value with ||
const inputName = ""; // say the user left the field empty
const username = inputName || "Guest";
console.log(username); // "Guest"

// 2. do something only if a condition holds, with &&
const isLoggedIn = true;
isLoggedIn && console.log("Welcome back!");
```

### Where `||` goes wrong, and why `??` exists

```js
const volume = 0;
const finalVolume = volume || 50;
console.log(finalVolume); // 50 <- but the user picked 0 on purpose (mute)
```

`||` treats every falsy value as "missing", including `0`, `""` and `false`. A lot of the time that's not what you want.

The nullish coalescing operator, `??`, only falls back when the value is `null` or `undefined`:

```js
const volume = 0;
console.log(volume ?? 50); // 0, correct

console.log(null ?? "default");      // "default"
console.log(undefined ?? "default"); // "default"
console.log("" ?? "default");        // ""
console.log(false ?? "default");     // false
```

How I choose: if `0`, `""` or `false` could be a real answer (a setting, a count, a score, a price), use `??`. If any falsy value should mean "use the default", use `||`. In modern code I end up writing `??` much more often.

---

## 4. Logical assignment (ES2021)

These three are shortcuts for the operators above:

```js
let a = null;
a ??= 10; // a = a ?? 10, assign only if a is null/undefined
console.log(a); // 10

let b = "";
b ||= "empty"; // b = b || "empty", assign only if b is falsy
console.log(b); // "empty"

let c = 5;
c &&= c * 2; // c = c && c * 2, assign only if c is truthy
console.log(c); // 10
```

A realistic use: fill in a setting only if nobody has set it yet.

```js
let retries = 0; // the user explicitly chose 0 retries
let timeout; // the user didn't choose anything (undefined)

retries ??= 3; // stays 0, because 0 isn't null or undefined
timeout ??= 5000; // becomes 5000

console.log(retries, timeout); // 0 5000

// with ||= the user's choice gets thrown away:
let retries2 = 0;
retries2 ||= 3;
console.log(retries2); // 3 <- bug, they said 0
```

---

## 5. `switch`

```js
const day = "sat";

switch (day) {
  case "fri":
  case "sat":
    console.log("Weekend!"); // both cases share this code
    break;
  case "sun":
    console.log("Back to work");
    break;
  default:
    console.log("Regular day");
}
```

`switch` compares with `===`. And don't forget the `break`. Without it, the code "falls through" into the next case:

```js
const level = 1;
switch (level) {
  case 1:
    console.log("one");
  case 2:
    console.log("two"); // runs too, there's no break above
  case 3:
    console.log("three"); // and this one
}
```

### The `switch (true)` trick

You'll sometimes see this for ranges:

```js
const score = 76;

switch (true) {
  case score >= 90:
    console.log("A");
    break;
  case score >= 75:
    console.log("B"); // <- this one
    break;
  default:
    console.log("C or below");
}
```

It works. For ranges, though, an `if/else if` chain is usually easier to read.

When a `switch` does nothing but map one value to another (`200` to `"OK"`, `404` to `"Not Found"`), there's a shorter tool called a lookup object. It needs objects, so you'll meet it tomorrow.

---

# Part 2: Repeating

## 6. Loops

### The classic `for`

```js
for (let i = 0; i < 5; i++) {
  console.log(i); // 0 1 2 3 4
}
//   start      condition   after each round
```

```js
// counting down
for (let i = 10; i > 0; i--) {
  console.log(i);
}
console.log("Liftoff!");

// going up in twos
for (let i = 0; i <= 10; i += 2) {
  console.log(i); // 0 2 4 6 8 10
}
```

Loops and strings work nicely together. A string has a `length`, and you can read each character with `[i]`, both from yesterday:

```js
const word = "hello";

for (let i = 0; i < word.length; i++) {
  console.log(i, word[i]); // 0 "h", 1 "e", 2 "l", ...
}
```

### Building up a result

This shape shows up constantly: start with an "empty" value, then add to it every round.

```js
// sum of 1..100
let sum = 0;
for (let i = 1; i <= 100; i++) {
  sum += i;
}
console.log(sum); // 5050

// build a string
let stars = "";
for (let i = 0; i < 5; i++) {
  stars += "*";
}
console.log(stars); // "*****"
```

### `while`: when you don't know how many rounds you need

```js
let balance = 1000;
let years = 0;

while (balance < 2000) {
  balance *= 1.1; // 10% interest
  years++;
}

console.log(`It takes ${years} years to double your money.`); // 8
```

### `do...while`: the body runs at least once

```js
let input;
do {
  input = prompt("Enter a number greater than 10");
} while (input !== null && Number(input) <= 10);
```

You won't use it often, but it's exactly right for "keep asking until the answer is valid".

### `for...of`: go through the values one by one

```js
for (const char of "hi!") {
  console.log(char); // h, i, !
}

// count the letter "a"
const fruit = "banana";
let countA = 0;
for (const char of fruit) {
  if (char === "a") countA++;
}
console.log(countA); // 3
```

Notice the `const` there. Every round gets a brand new variable, so `const` is fine. In a classic `for` you need `let`, because `i++` changes it.

Today `for...of` works on strings. Tomorrow it gets much more useful with arrays, and you'll also meet its cousin `for...in` for objects.

Picking a loop:

| Situation                                      | Loop         |
| ---------------------------------------------- | ------------ |
| I know how many rounds, or I need the index    | `for`        |
| I want each character/value, no index needed   | `for...of`   |
| Repeat until something happens                 | `while`      |
| Same, but the body has to run at least once    | `do...while` |

### Infinite loops

```js
// while (true) { }          // freezes the tab
// for (let i = 0; i < 10; ) // forgot i++, runs forever
```

If your browser tab freezes, that's probably what happened. Close the tab and fix the condition.

---

## 7. `break`, `continue` and labels

```js
// break: leave the loop completely
for (let i = 1; i <= 10; i++) {
  if (i === 5) break;
  console.log(i); // 1 2 3 4
}

// continue: skip to the next round
for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) continue;
  console.log(i); // 1 3 5 7 9
}
```

### Nested loops

A loop inside a loop. The inner one runs all the way through for every single round of the outer one.

```js
// a small multiplication grid
for (let row = 1; row <= 3; row++) {
  let line = "";
  for (let col = 1; col <= 3; col++) {
    line += `${row * col} `;
  }
  console.log(line);
}
// 1 2 3
// 2 4 6
// 3 6 9
```

### Labeled loops

Rare, but you should recognize them. `break` only leaves the innermost loop. A label lets you jump out of an outer one:

```js
// find the first pair (a, b), both 1 to 9, where a * b === 42
outer: for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    if (a * b === 42) {
      console.log(`Found it: ${a} x ${b}`); // "Found it: 6 x 7"
      break outer; // leaves BOTH loops
    }
  }
}
```

If you find yourself needing this a lot, the code probably wants to be a function with a `return`. Which happens to be the next topic.

---

# Part 3: Functions

## 8. Writing and calling your own functions

You've been calling functions since Day 1: `console.log(...)`, `Math.round(4.5)`, `Number("42")`. Somebody else wrote those. Today you write your own.

A function is a named block of code you can reuse. Define it once, call it as often as you like.

### Function declaration

```js
function sayHello() {
  console.log("Hello!");
}

sayHello(); // "Hello!"
sayHello(); // "Hello!" again. Same code, no copy-paste.
```

The pieces:

```
function   greet   (name)   {  ...body...  }
keyword    name    parameter   the code that runs when it's called
```

Defining a function doesn't run it; it only stores the recipe. Calling it, `greet(...)` with parentheses, is what runs the code. And `sayHello` without the `()` is the function itself, not a call: `console.log(sayHello)` prints the recipe, not the cake.

---

## 9. Parameters, arguments and `return`

### Parameters vs arguments

People mix these two words up all the time, so here they are side by side. Parameters are the names in the definition: `function add(a, b)`. Arguments are the actual values you pass in: `add(2, 3)`.

```js
function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet("Youssef")); // "Hello, Youssef!"
console.log(greet("Mona"));    // "Hello, Mona!"
```

```js
function add(a, b) {
  return a + b;
}

add(2, 3); // 5
add(2); // NaN: b is undefined, and 2 + undefined is NaN
add(2, 3, 4); // 5, the extra argument is ignored
```

JavaScript won't complain if you pass the wrong number of arguments. Missing ones just become `undefined`. That's why default values (next section) are useful.

### `return`

`return` stops the function right there and hands a value back. A function with no `return`, or an empty `return;`, gives back `undefined`.

```js
function noReturn() {
  const x = 5;
}
console.log(noReturn()); // undefined

function getGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  return "F";
} // no else needed, return already left the function

console.log(getGrade(85)); // "B"
```

### Functions calling functions

A few small functions calling each other are easier to read and test than one huge one:

```js
function square(n) {
  return n * n;
}

function sumOfSquares(a, b) {
  return square(a) + square(b);
}

console.log(sumOfSquares(3, 4)); // 25
```

### `console.log` vs `return`

This is the number one beginner confusion, so let's slow down:

```js
function addLog(a, b) {
  console.log(a + b); // shows it on the screen, gives nothing back
}

function addReturn(a, b) {
  return a + b; // hands the value back to whoever called the function
}

const x = addLog(2, 3); // prints 5, but x is undefined
const y = addReturn(2, 3); // prints nothing, y is 5

console.log(addReturn(2, 3) * 10); // 50
// console.log(addLog(2, 3) * 10); // prints 5, then NaN
```

`console.log` is for you, the human looking at the screen. `return` is for the program.

---

## 10. Default parameters

```js
function greet(name = "friend", greeting = "Hello") {
  return `${greeting}, ${name}!`;
}

greet(); // "Hello, friend!"
greet("Lina"); // "Hello, Lina!"
greet("Lina", "Hey"); // "Hey, Lina!"
greet(undefined, "Yo"); // "Yo, friend!" (undefined triggers the default)
greet(null, "Yo"); // "Yo, null!"   (null doesn't)
```

Defaults behave like `??`, not like `||`. If you pass `0` or `""`, it's kept:

```js
function setVolume(level = 50) {
  return `Volume: ${level}`;
}

setVolume(); // "Volume: 50"
setVolume(0); // "Volume: 0", so the mute bug from section 3 can't happen here
```

---

## 11. Function expressions and arrow functions

There are three ways to write a function, and real code uses all three.

### Function expression

A function stored in a variable:

```js
const greet = function (name) {
  return `Hello, ${name}!`;
};

greet("Ali"); // "Hello, Ali!"
```

### Arrow function (ES6)

```js
const greet = (name) => {
  return `Hello, ${name}!`;
};

// just one expression? drop the braces AND the return (implicit return)
const greetShort = (name) => `Hello, ${name}!`;

// one parameter: the parentheses are optional (Prettier adds them anyway)
const double = x => x * 2;

// several parameters: parentheses required
const add = (a, b) => a + b;

// no parameters: empty parentheses required
const sayHi = () => console.log("Hi!");
```

Here's the same function getting shorter step by step:

```js
function double1(x) { return x * 2; }
const double2 = function (x) { return x * 2; };
const double3 = (x) => { return x * 2; };
const double4 = (x) => x * 2;
```

One trap: as soon as you put braces `{ }` on an arrow function, you need an explicit `return`. `(x) => { x * 2 }` returns `undefined`.

### Which one should I use?

|                                        | Declaration              | Expression      | Arrow                                          |
| -------------------------------------- | ------------------------ | --------------- | ---------------------------------------------- |
| Hoisted (callable before it's defined) | Yes                      | No              | No                                             |
| Short syntax                           | No                       | No              | Yes                                            |
| Good for                               | top-level, named helpers | rare these days | small helpers, passing functions around (Day 3) |

```js
// declarations are hoisted, so this works:
sayHello();
function sayHello() {
  console.log("hello");
}

// expressions and arrows are not:
// sayBye(); // ReferenceError: Cannot access 'sayBye' before initialization
const sayBye = () => console.log("bye");
```

Arrows and regular functions also differ in how they treat the keyword `this`. That one waits until Day 4.

What I do myself: declarations for the main, named functions in a file, arrows for small helpers and callbacks. Whatever you pick, be consistent inside a project.

---

## 12. Guard clauses

Now that we have functions, here's a habit that makes code a lot cleaner. These two functions do exactly the same thing:

```js
// nested "arrow code" (it drifts right, like an arrowhead)
function checkout(isLoggedIn, isVerified, cartCount) {
  if (isLoggedIn) {
    if (isVerified) {
      if (cartCount > 0) {
        return "Processing order...";
      } else {
        return "Cart is empty";
      }
    } else {
      return "Please verify your email";
    }
  } else {
    return "Please log in";
  }
}
```

```js
// guard clauses: deal with the bad cases first and leave early
function checkout(isLoggedIn, isVerified, cartCount) {
  if (!isLoggedIn) return "Please log in";
  if (!isVerified) return "Please verify your email";
  if (cartCount === 0) return "Cart is empty";

  return "Processing order...";
}

console.log(checkout(true, true, 3)); // "Processing order..."
console.log(checkout(true, false, 3)); // "Please verify your email"
console.log(checkout(false, true, 0)); // "Please log in"
```

The second version reads like a checklist, and the normal case sits at the bottom with no indentation at all. Code reviewers notice this kind of thing.

It only works because `return` leaves the function immediately (section 9).

---

## 13. Functions are values

In JavaScript a function is a value, just like a number or a string. People say functions are "first-class". You can store one in a variable (you just did that with arrows), and you can pass one to another function:

```js
function applyTwice(fn, value) {
  return fn(fn(value));
}

const addThree = (x) => x + 3;
console.log(applyTwice(addThree, 10)); // 16 (10 + 3 + 3)

const shout = (text) => `${text}!`;
console.log(applyTwice(shout, "Hey")); // "Hey!!"
```

Look closely: we pass `addThree` with no parentheses. We're handing over the function itself, and `applyTwice` decides when to call it.

This one idea is behind a huge part of JavaScript. Tomorrow, array methods like `map` and `filter` take a function in exactly this way, and Day 4 is built around it.

---

## 14. A first look at scope

Scope just means: where can this variable be seen?

```js
const globalVar = "I'm everywhere";

function demo() {
  const functionVar = "I'm only inside demo()";

  if (true) {
    const blockVar = "I'm only inside this if block";
    console.log(globalVar, functionVar, blockVar); // all visible
  }

  // console.log(blockVar); // ReferenceError
}

demo();
// console.log(functionVar); // ReferenceError
```

`let` and `const` are block-scoped, so they live inside the nearest `{ }`. Parameters behave like variables that live inside the function. Inner code can see outer variables, but not the other way round. I think of it as one-way glass: you can look out, nobody can look in.

### Why `var` causes trouble

```js
for (var i = 0; i < 3; i++) {}
console.log(i); // 3, var leaked out of the loop

for (let j = 0; j < 3; j++) {}
// console.log(j); // ReferenceError, let stays inside the block
```

The full story (hoisting, the TDZ, closures) is on Day 4.

---

## 15. Things worth remembering

1. In an `if/else if` chain, the most specific condition goes first.
2. Use braces with `if`, even for one line.
3. Reach for `??` when `0`, `""` or `false` are real values.
4. Choose the loop by the question you're asking. How many times? `for`. Each value? `for...of`. Until something happens? `while`.
5. Guard clauses beat deep nesting. Handle the bad cases, return early.
6. Name functions with verbs: `getUser`, `calculateTotal`, `isValidEmail`. Booleans start with `is`, `has` or `can`.
7. One function, one job. If describing it needs the word "and", split it.
8. Let functions return values, and leave the `console.log` to whoever calls them.
9. Arrow function with `{ }`? Then you need a `return`.
10. Skip nested ternaries.

---

## Quick self-check

```js
console.log(0 || "a");
console.log(0 ?? "a");
console.log("" && "b");
console.log(null ?? false ?? "c");

let x;
x ||= 5;
x &&= x + 1;
console.log(x);

const double = (n) => n * 2;
console.log(double(double(3)));

function noReturn() {
  const y = 1;
}
console.log(noReturn());

for (let i = 0; i < 5; i++) {
  if (i === 3) break;
  console.log(i);
}
```

<details>
<summary>Answers</summary>

```
a
0
""        (an empty string, so you'll see a blank line)
false     (?? only skips null/undefined, and false is neither)
6
12
undefined
0
1
2
```

</details>

---

Tomorrow (Day 3): arrays and objects, the two data structures you'll use every day as a JavaScript developer. Everything from today (loops, conditions, functions) finally gets used on real data.
