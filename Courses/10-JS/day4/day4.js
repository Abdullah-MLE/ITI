// * Day 4: Exercises
// * Tasks 1 to 9 are for everyone. 10 to 14 are bonus.
// * Part A: Errors, hoisting and scope

// * Task 1: Predict the output ✘ ✔
// * Write your answer down before running each snippet,
// * then explain each one in a comment.

// * a
console.log(typeof myFunc);
function myFunc() {}
/* 
? function ✔
*/

// * b
console.log(typeof myVar);
var myVar = () => {};
/*
? function ✘ --> undefined cuz the var 
*/

// * c
let value = "global";
function show() {
  console.log(value);
  let value = "local";
}
// show();
/*
? error cuz the value in the show function shadows the global value and got
? hoistied as let, and when tring to access it befor giveing it a value it will
? throw: Cannot access 'value' before initialization
? it's in the TDZ
*/

// * d
var count = 1;
function increment() {
  count = count + 1;
  var count;
  return count;
}
console.log(increment(), count);
/*
? NaN, 1
? why: becuse in the fucntion the count will shadow the globle count
? and as var it will be nudefined
*/

// *  Task 2: Fix the scope bug
/*
 * This should print the user's full name. Instead it crashes.
 * Fix it without `var`, and without making anything global.
 */
function getFullName(user) {
  let fullName = "";
  if (user.first && user.last) {
    fullName = `${user.first} ${user.last}`;
  }
  return fullName;
}
console.log(getFullName({ first: "Ali", last: "Hassan" }));

// ? --- OR ---
function getFullName(user) {
  if (user.first && user.last) {
    return `${user.first} ${user.last}`;
  }
  return "";
}
console.log(getFullName({ first: "Ali", last: "Hassan" }));

// *  Task 3: Throw and catch
/*
 * 1. Write `parsePositiveNumber(text)`. It turns `text` into a number and returns it, but it throws:
 *    - a `TypeError` with the message `"abc" is not a number` if the result is `NaN`
 *    - a `RangeError` with the message `-5 is not positive` if the number is zero or less
 * 2. Call it with `"42"`, `"abc"` and `"-5"`, each in its own `try/catch`. Print the result, or print the error using `err.name` and `err.message`:
 *    42
 *    TypeError: "abc" is not a number
 *    RangeError: -5 is not positive
 * 3. Add a `finally` that prints `checked "<text>"`. Before you run it: what order will the lines come out in?
 * 4. Write `safeParse(text)`. It returns the parsed JSON, or `null` if the text isn't valid JSON.
 */

function parsePositiveNumber(txt) {
  let num = Number(txt);
  if (Number.isNaN(num)) throw new TypeError(`"${txt}" is not number`);
  if (num <= 0) throw new RangeError(`${num} is not positive`);
  return num;
}
try {
  console.log(parsePositiveNumber("abc"));
} catch (err) {
  console.log(err.name, err.message);
} finally {
  console.log(`checked < text >`);
}

try {
  console.log(parsePositiveNumber("-5"));
} catch (err) {
  console.log(err.name, err.message);
} finally {
  console.log(`checked < text >`);
}

try {
  console.log(parsePositiveNumber("5"));
} catch (err) {
  console.log(err.name, err.message);
} finally {
  console.log(`checked < text >`);
}
/*
? the order is:
? TypeError: "abc" is not a number
? checked < text >
? 
? RangeError: -5 is not positive
? checked < text >
? 
? 5
? checked < text >
? ✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔✔
*/

// *  Part B: Closures
// *  Task 4: Counter with options
/*
 * Write `createCounter({ start = 0, step = 1 } = {})`. It returns an object with:
 * - `increment()`: adds `step` and returns the new value
 * - `decrement()`: subtracts `step` and returns the new value
 * - `reset()`: goes back to `start`
 * - `value()`: returns the current value
 * The count has to be private. Nothing outside should be able to change it.
 */

function createCounter({ start = 0, step = 1 } = {}) {
  let count = start;
  return {
    increment() {
      count += step;
      return count;
    },
    decrement() {
      count -= step;
      return count;
    },
    reset() {
      count = start;
      return count;
    },
    value() {
      return count;
    },
  };
}

const c = createCounter({ start: 10, step: 5 });
console.log(c.increment()); // 15
console.log(c.increment()); // 20
console.log(c.decrement()); // 15
console.log(c.reset()); // 10

// *  Task 5: Function factory

// Write `createValidator(min, max)`. It returns a function that checks whether a number is in that range.

function createValidator(min, max) {
  return function (x) {
    if (x < max && x > min) return true;
    return false;
  };
}

const isValidAge = createValidator(18, 65);
console.log(isValidAge(30)); // true
console.log(isValidAge(70)); // false

// *  Task 6: Limit calls
// * Write limit(fn, n). It returns a function that can only be called n times.
// * After that it does nothing and returns `undefined`.

function limit(fn, n) {
  let count = 1;
  return function (...args) {
    if (count <= n) {
      count++;
      return fn(...args);
    } else {
      return fn(undefined);
    }
  };
}

const log3 = limit(console.log, 3);
log3("a");
log3("b");
log3("c");
log3("d"); // only a, b and c get printed

// *  Task 7: The loop question
// * 1. Explain why this prints `5 5 5 5 5`.
// * 2. Fix it in two different ways.

for (var i = 0; i < 5; i++) {
  setTimeout(() => console.log(i), 0);
}
/*
? becuse the var is function scope not block scope
? so in every itration when the engnie passes the setTimeout to the wepapi 
? and after the loop finish all the 5 setTimeout conxext will refere to the same
? varible

? to fix it we will use let so in each loop new i will be inizilised
? and when the loop done each setTimeout will refer to diffrent varible
*/
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}

// *  Part C: `this`
// *  Task 8: What's `this`?
// * For each call, write down what gets logged and why. The code is in strict mode.

// "use strict";
console.log("--------------------car----------");

const car = {
  brand: "Toyota",
  getBrand() {
    return this.brand;
  },
  getBrandArrow: () => this?.brand,
  getBrandLater() {
    return () => this.brand;
  },
};

console.log(car.getBrand()); // 1
const fn = car.getBrand;
// console.log(fn());              // 2 (what happens if you uncomment this?)
console.log(car.getBrandArrow()); // 3
console.log(car.getBrandLater()()); // 4
console.log(car.getBrand.call({ brand: "BMW" })); // 5
/* ✘ ✔
? ✔ 1- Toyota: cuz the caller is the object "Rule 1 method call (implicit binding)"
? ✔ 2- undefine: cuz the caller is function <-- if not in strict mode; in this senario it will thorw an error this is not definet
?    and we are tring to acess undefind.brand
? ✘ 3- Toyota: cuz the arrow function uses the code around it to define 'this'
? ✔ 4- Toyota: cuz the arrow gets form the getBrandLater and the getBrandLater gets from the car obj
? ✔ 5- BMW: we make explicit binding with call
*/

// *  Task 9: Fix the timer
// * This is meant to print 1, 2, 3... once a second.
// * It prints `NaN`. Fix it two ways: with an arrow function, and with `bind`.

// ? V1
const stopwatch1 = {
  seconds: 0,
  start() {
    setInterval(() => {
      this.seconds++;
      console.log(this.seconds);
    }, 1000);
  },
};
// stopwatch1.start();

// ? V2
const stopwatch2 = {
  seconds: 0,
  start() {
    setInterval(
      function () {
        this.seconds++;
        console.log(this.seconds);
      }.bind(stopwatch2),
      1000,
    );
  },
};
// stopwatch2.start();

//  Part D: Bonus
//  Task 10: `call`, `apply`, `bind`

// function describe(city, country) {
//   return `${this.name} lives in ${city}, ${country}`;
// }
// const person = { name: "Lina" };

// Get `"Lina lives in Alexandria, Egypt"` three times: once with `call`, once with `apply`, once with `bind`.

//  Task 11: Curry it

// 1. Write `curry3(fn)`, which turns a 3-argument function into a curried one: `curry3(add)(1)(2)(3)`.
// 2. Use currying to build `discount(percent)(price)`. Make a `tenPercentOff` from it and apply it to `[100, 250, 80]` with `map`.

//  Task 12: Pipe

// Write `pipe(...fns)` and use it t
// function pipe(...fns) {
//   function executePipeline(value) {
//     function applyFunction(acc, fn) {
//       return fn(acc);
//     }

//     return fns.reduce(applyFunction, value);
//   }

//   return executePipeline;
// }

// const pipe =
//   (...fns) =>
//   (value) =>
//     fns.reduce((acc, fn) => fn(acc), value);o build `formatUsername`, which:

// 1. trims the spaces
// 2. lowercases
// 3. replaces spaces with underscores
// 4. puts an `@` at the front

// formatUsername("  Ahmed Ali  "); // "@ahmed_ali"

//  Task 13: Recursion

// 1. `sumTo(n)`: the sum of 1..n, recursively.
// 2. `power(base, exp)`: recursively, without `**` or `Math.pow`.
// 3. `flatten(arr)`: flattens nested arrays of any depth, recursively (no `.flat()`).
//    ```js
//    flatten([1, [2, [3, [4]], 5]]); // [1, 2, 3, 4, 5]
//    ```
// 4. `fibonacci(n)`: the n-th Fibonacci number. Now try `fibonacci(40)`. Why is it so slow? (We fix it on Day 8.)

//  Task 14: Deep count

// Write `countKeys(obj)`, which counts every key in a nested object, at every level.

// countKeys({ a: 1, b: { c: 2, d: { e: 3 } } }); // 5

// function pipe(...fns) {
//   function executePipeline(value) {
//     function applyFunction(acc, fn) {
//       return fn(acc);
//     }

//     return fns.reduce(applyFunction, value);
//   }

//   return executePipeline;
// }

// const pipe =
//   (...fns) =>
//   (value) =>
//     fns.reduce((acc, fn) => fn(acc), value);
