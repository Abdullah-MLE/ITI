# Day 1: Exercises

Work in a file called `day1.js` and run it using an HTML page.

Tasks 1–6 are for everyone. Tasks 7–8 are for when you finish early.

---

### Task 1: Predict, then run

Write down what you _think_ each line prints. Then run it. For every one you got wrong, write a one-line comment explaining why.

```js
console.log(typeof "42");
console.log(typeof 42);
console.log(typeof null);
console.log(typeof undefined);
console.log(typeof []);
console.log("7" + 3);
console.log("7" - 3);
console.log("7" * "3");
console.log(true + 1);
console.log(10 / "2");
console.log("hello" * 2);
console.log(5 == "5");
console.log(5 === "5");
```

---

### Task 2: About me

Create variables for your first name, last name, age, city, and whether you're a student (boolean). Use `const` or `let`, whichever is appropriate. Print one sentence using a **template literal**:

```
My name is Sara Ahmed, I'm 23 years old, I live in Alexandria, and student status: true.
```

---

### Task 3: String surgery

Given:

```js
const raw = "   javaSCRIPT is AWESOME   ";
```

Produce and print each of these (each one starting from `raw`):

1. `"javascript is awesome"`: trimmed and lowercase
2. `"JAVASCRIPT IS AWESOME"`: trimmed and uppercase
3. The number of characters **after** trimming
4. `true`/`false`: does it contain the word `"is"`? (case-insensitive)
5. `"Javascript is awesome"`: only the first letter capitalized

---

### Task 4: Temperature converter

Convert a Celsius temperature to Fahrenheit and Kelvin.

- `F = C × 9/5 + 32`
- `K = C + 273.15`

Print the result with **one decimal place**:

```
25°C = 77.0°F = 298.1K
```

---

### Task 5: Fix the bug

This code should print `Total: 30`, but it prints something else. Find **two** different ways to fix it.

```js
const price = "10";
const quantity = "20";
const total = price + quantity;
console.log(`Total: ${total}`);
```

---

### Task 6: Truthy or falsy?

Without running anything, write `truthy` or `falsy` next to each value. Then check with `Boolean(value)`.

```js
0
"0"
""
" "
[]
{}
null
undefined
NaN
-1
"false"
0n
```

---

### Task 7 (bonus): Seconds formatter

Given a number of seconds, print it as `HH:MM:SS`, always with 2 digits per part.

```
3725  ->  "01:02:05"
59    ->  "00:00:59"
86399 ->  "23:59:59"
```

Hint: `Math.floor`, `%`, and `padStart`.

---

### Task 8 (bonus): Swap two variables

```js
let a = 5;
let b = 10;
```

Swap them so `a` is `10` and `b` is `5`.

1. Using a temporary variable
2. **Without** a temporary variable, using arithmetic
3. In one line (hint: destructuring, which you'll learn on Day 3, but try to look it up)
