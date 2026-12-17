# Day 3: Arrays & Objects

If you made me pick the most important day of the course, I'd probably pick this one. Most real-world JavaScript comes down to three steps: get some data (usually an array of objects), transform it, show it.
API responses, database rows, shopping carts, users, products: all arrays of objects.

Yesterday you learned loops, conditions and functions on plain values.
Today the same tools meet real data.
By the end of the day `map`, `filter` and `reduce` should feel natural, and you'll understand a bug that has bitten every JavaScript developer at least once.
It's about references, and it gets its own part at the end.

## Plan for today

Part 1, the two data structures
1. Arrays: creating, reading, changing, looping
2. Array methods that don't need a function: mutating vs non-mutating, searching by value
3. Objects: creating, reading, changing (plus optional chaining `?.`)
4. Lookup objects, a cleaner alternative to `switch`
5. Destructuring
6. Spread and rest
7. Looping over objects: `for...in`, `Object.keys / values / entries`

Part 2, array methods with callbacks
8. The big ones: `forEach`, `map`, `filter`, `find`, `some`, `every`, `reduce`
9. `sort`, and the trap inside it
10. Chaining methods on a real dataset

Part 3, how data actually lives in memory
11. Values vs references (the most important section today)
12. Copying: shallow vs deep
13. JSON
14. Things worth remembering

---

# Part 1: The two data structures

## 1. Array basics

An array is an ordered list of values.

```js
const empty = [];
const nums = [10, 20, 30];
const mixed = [1, "two", true, null, [5, 6]]; // allowed, but usually a bad idea

nums[0]; // 10 (indexes start at 0)
nums[nums.length - 1]; // 30, the old way to get the last item
nums.at(-1); // 30, the modern way
nums[99]; // undefined (and no error)
nums.length; // 3

nums[1] = 25; // change an item
console.log(nums); // [10, 25, 30]

Array.isArray(nums); // true (remember, typeof [] is "object")
```

Indexes work exactly like the characters of a string (`"Hello"[0]` from Day 1). The difference is that you can't change a string in place, and you can change an array.

### Looping over arrays

Yesterday's loops work here too:

```js
const fruits = ["apple", "banana", "mango"];

// classic for, when you need the index
for (let i = 0; i < fruits.length; i++) {
  console.log(i, fruits[i]);
}

// for...of, when you only need the values (which is most of the time)
for (const fruit of fruits) {
  console.log(fruit);
}
```

And the same "build up a result" pattern from Day 2:

```js
const prices = [100, 250, 80];

let total = 0;
for (const price of prices) {
  total += price;
}
console.log(total); // 430
```

### Other ways to make arrays

```js
Array.from("hello"); // ["h", "e", "l", "l", "o"]
"a,b,c".split(","); // ["a", "b", "c"] (Day 1)
Array(3).fill(0); // [0, 0, 0]
Array.of(7); // [7]
// Array(7) gives you 7 EMPTY slots, not [7]. A classic gotcha.
```

---

## 2. Array methods that don't need a function

This is where most array bugs come from: some methods change the original array, and others give you back a new one and leave the original alone. You have to know which is which.

### Mutating (they change the original)

```js
const arr = [1, 2, 3];

arr.push(4); // add to the end, returns the new length (4)
arr.pop(); // remove from the end, returns the removed item (4)
arr.unshift(0); // add to the start, returns the new length
arr.shift(); // remove from the start, returns the removed item

// splice(start, deleteCount, ...itemsToAdd) does a bit of everything
const letters = ["a", "b", "c", "d", "e"];
letters.splice(1, 2); // removes "b" and "c", returns ["b", "c"]
console.log(letters); // ["a", "d", "e"]
letters.splice(1, 0, "X", "Y"); // inserts at index 1, deletes nothing
console.log(letters); // ["a", "X", "Y", "d", "e"]

arr.reverse(); // reverses IN PLACE
arr.sort(); // sorts IN PLACE (careful with numbers, see section 9)
arr.fill(0); // fills IN PLACE
```

### Non-mutating (they return something new)

```js
const nums = [1, 2, 3, 4, 5];

nums.slice(1, 3); // [2, 3], from index 1 up to (not including) 3
nums.slice(-2); // [4, 5]
nums.concat([6, 7]); // [1, 2, 3, 4, 5, 6, 7]
nums.join(" - "); // "1 - 2 - 3 - 4 - 5"

// ES2023 added non-mutating versions of the old mutating methods
nums.toReversed(); // [5, 4, 3, 2, 1], nums is unchanged
nums.toSpliced(1, 2); // [1, 4, 5]
nums.with(0, 99); // [99, 2, 3, 4, 5]

console.log(nums); // still [1, 2, 3, 4, 5]
```

The really useful non-mutating methods (`map`, `filter`, `toSorted` and friends) take a function as an argument, so they get their own part later today.

`slice` and `splice` are one letter apart and do completely different things. The way I remember it: s**p**lice has a "p", for permanent damage.

### Flattening

```js
[1, [2, 3], [4, [5, 6]]].flat(); // [1, 2, 3, 4, [5, 6]]
[1, [2, 3], [4, [5, 6]]].flat(Infinity); // [1, 2, 3, 4, 5, 6]
```

### Searching by value

```js
const nums = [5, 12, 8, 130, 44, 12];

nums.includes(8); // true
nums.indexOf(12); // 1 (the first match), -1 if it's not there
nums.lastIndexOf(12); // 5
```

These compare with `===`, so they're for simple values: numbers, strings, booleans. If you want to search by a condition ("the first number over 100", "the user with id 7"), you need to pass a function. That's `find`, in section 8.

---

## 3. Objects

You get things out of an array by position. An object is a collection of key-value pairs (called properties), and you get things out by name.

```js
const user = {
  firstName: "Nour",
  age: 22,
  isAdmin: false,
  "favorite color": "green", // a key with a space needs quotes
  address: {
    // a nested object
    city: "Cairo",
    zip: "11511",
  },
  sayHello() {
    // a method (a function that lives inside an object)
    return "Hello!";
  },
};
```

A method that wants to read data from its own object (like `firstName`) needs a special keyword called `this`. It's a big enough topic that it gets its own section on Day 4, so today our methods stay simple.

### Reading properties

```js
user.firstName; // "Nour" (dot notation, use it whenever you can)
user["favorite color"]; // "green" (bracket notation, needed for odd keys)
user.address.city; // "Cairo"
user.sayHello(); // "Hello!"
user.phone; // undefined (no error)
// user.phone.number;  // TypeError: Cannot read properties of undefined
```

You also need brackets when the key is stored in a variable:

```js
const field = "age";
user.field; // undefined: looks for a key literally called "field"
user[field]; // 22
```

### Optional chaining `?.`

That `TypeError` above is one of the most common errors in JavaScript, because data from APIs is often missing pieces. `?.` stops and gives you `undefined` instead of crashing:

```js
user.phone?.number; // undefined, no crash
user.address?.city; // "Cairo", works normally when the data is there

// the older way, which you'll still see around:
user.phone && user.phone.number; // undefined (short-circuiting, Day 2)

// combine it with ?? (Day 2) for a fallback
const phone = user.phone?.number ?? "no phone";
console.log(phone); // "no phone"
```

Don't sprinkle `?.` everywhere "just in case", though. Use it where the data really is optional. If `user` must always exist, a crash is actually helpful, because it tells you something upstream is broken.

### Adding, changing, removing

```js
user.email = "nour@example.com"; // add
user.age = 23; // change
delete user.isAdmin; // remove

"email" in user; // true
Object.hasOwn(user, "email"); // true (the modern, safer check)
```

Notice `user` is a `const`, and we changed it anyway. We saw the same thing on Day 1 with `scores.push(30)`. Section 11 explains it.

### Logical assignment on objects

Yesterday's `??=` is at its best with objects:

```js
function createConfig(options) {
  options.retries ??= 3;
  options.timeout ??= 5000;
  return options;
}

console.log(createConfig({ retries: 0 })); // { retries: 0, timeout: 5000 }
```

This function changes the object you pass in. Hold on to that thought, because section 11 explains why it can surprise you.

### Shorthand syntax

You'll see these everywhere:

```js
const name = "Karim";
const age = 30;

// property shorthand
const person = { name, age }; // same as { name: name, age: age }

// computed property names
const key = "score";
const result = { [key]: 95, [`${key}Max`]: 100 }; // { score: 95, scoreMax: 100 }

// method shorthand
const calculator = {
  add(a, b) { return a + b; }, // instead of add: function (a, b) {...}
};
calculator.add(2, 3); // 5
```

### Returning an object from an arrow function

Remember from yesterday: an arrow with `{ }` has a body and needs a `return`. So how do you return an object in one line? Wrap it in parentheses:

```js
const makeUser = (name) => ({ name, createdAt: Date.now() });
makeUser("Ali"); // { name: "Ali", createdAt: 1764... }

// without the ( ), JS reads the { } as the function body, not an object:
const broken = (name) => { name };
broken("Ali"); // undefined
```

### Arrays of objects: what real data looks like

```js
const users = [
  { id: 1, name: "Ali", age: 30 },
  { id: 2, name: "Mona", age: 17 },
];

users[0].name; // "Ali"
users.length; // 2

for (const user of users) {
  console.log(`${user.name} is ${user.age >= 18 ? "an adult" : "a minor"}`);
}
```

Nearly every API you'll ever call sends back something shaped like this.

### Freezing

```js
const config = Object.freeze({ apiUrl: "https://api.example.com" });
config.apiUrl = "hacked"; // silently ignored (in strict mode, Day 4, it throws)
console.log(config.apiUrl); // "https://api.example.com"
```

`Object.freeze` only goes one level deep. Nested objects can still be changed.

---

## 4. Lookup objects

Yesterday we wrote `switch` statements that did nothing except map one value to another. Now that we have objects, there's a better tool for that:

```js
// a switch that just maps a value to another value...
function getStatusText(code) {
  switch (code) {
    case 200: return "OK";
    case 404: return "Not Found";
    case 500: return "Server Error";
    default:  return "Unknown";
  }
}

// ...is really just data. So put it in an object:
const STATUS_TEXT = {
  200: "OK",
  404: "Not Found",
  500: "Server Error",
};

function getStatusTextBetter(code) {
  return STATUS_TEXT[code] ?? "Unknown";
}
```

It's shorter, it's easier to add to, and the data sits apart from the logic.

When the keys are `0, 1, 2...`, an array works as the lookup:

```js
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const getDayName = (n) => DAYS[n] ?? "Invalid day";

getDayName(5); // "Friday"
getDayName(9); // "Invalid day"
```

So when do you still use `switch`? When each case does something different. If each case just returns a different value, use a lookup.

---

## 5. Destructuring

Destructuring lets you unpack values from an array or object straight into variables.

### Objects

```js
const user = { name: "Hana", age: 24, city: "Giza", role: "dev" };

// the old way
const name1 = user.name;
const age1 = user.age;

// destructuring
const { name, age } = user;

// rename
const { name: userName } = user; // userName = "Hana"

// default value (only used if the property is undefined)
const { country = "Egypt" } = user; // "Egypt"

// rename and default together
const { phone: phoneNumber = "N/A" } = user;

// rest: collect whatever is left
const { role, ...profile } = user;
// role = "dev", profile = { name, age, city }
```

### Nested

```js
const response = {
  data: {
    user: { id: 7, email: "a@b.com" },
  },
  status: 200,
};

const {
  status,
  data: {
    user: { email },
  },
} = response;

console.log(status, email); // 200 "a@b.com"
```

Don't go too deep with this. Past two levels it gets hard to read.

### Arrays

```js
const rgb = [255, 128, 0];
const [red, green, blue] = rgb;

const [first, , third] = ["a", "b", "c"]; // skip one with an empty slot
const [head, ...tail] = [1, 2, 3, 4]; // head = 1, tail = [2, 3, 4]
const [x = 0, y = 0] = [5]; // x = 5, y = 0

// swapping variables (the Day 1 bonus task)
let a = 1, b = 2;
[a, b] = [b, a];
```

### Index and value together in `for...of`

`entries()` gives you `[index, value]` pairs, and destructuring unpacks each one:

```js
const fruits = ["apple", "banana", "mango"];

for (const [index, fruit] of fruits.entries()) {
  console.log(index, fruit); // 0 "apple", 1 "banana", 2 "mango"
}
```

### Destructuring in function parameters

This one is everywhere in real code:

```js
// instead of this:
function createCard(options) {
  return `${options.title} by ${options.author}`;
}

// write this:
function createCard({ title, author = "Unknown", year }) {
  return `${title} by ${author}${year ? ` (${year})` : ""}`;
}

createCard({ title: "Clean Code", author: "Robert Martin", year: 2008 });
createCard({ title: "Mystery Book" });
```

Why I like it: the order of the arguments stops mattering, the first line of the function tells you exactly what it expects, and defaults are easy.

One gotcha. If someone calls `createCard()` with nothing at all, destructuring `undefined` throws an error. The fix is to give the whole parameter a default: `function createCard({ title, author } = {})`.

---

## 6. Spread and rest

The same three dots, `...`, doing two opposite jobs. Spread expands a collection into separate items. Rest collects separate items into a collection.

### Spread with arrays

```js
const a = [1, 2];
const b = [3, 4];

const combined = [...a, ...b]; // [1, 2, 3, 4]
const withExtra = [0, ...a, 2.5, ...b]; // [0, 1, 2, 2.5, 3, 4]
const copy = [...a]; // a shallow copy

Math.max(...[4, 9, 2]); // 9, spread into function arguments
[..."hello"]; // ["h", "e", "l", "l", "o"]
```

### Spread with objects

```js
const defaults = { theme: "light", fontSize: 14, lang: "en" };
const userPrefs = { theme: "dark" };

const settings = { ...defaults, ...userPrefs };
// { theme: "dark", fontSize: 14, lang: "en" }
// later properties win, so the order matters

// "update" an object without changing it (React code is full of this)
const user = { name: "Ali", age: 30 };
const olderUser = { ...user, age: 31 };
```

### Rest parameters

A function that takes any number of arguments:

```js
function sum(...numbers) {
  let total = 0;
  for (const n of numbers) total += n;
  return total;
}

sum(1, 2); // 3
sum(1, 2, 3, 4, 5); // 15
```

`...numbers` gathers all the arguments into a real array. In older code you might see something called `arguments` doing a similar job; don't use it in new code.

You can mix normal parameters with a rest parameter, as long as the rest one comes last:

```js
function logAll(first, ...others) {
  console.log(first); // 1
  console.log(others); // [2, 3, 4]
}
logAll(1, 2, 3, 4);
```

### Rest in destructuring

You saw this above:

```js
const [winner, ...runnersUp] = ["Ali", "Mona", "Omar"];
const { password, ...safeUser } = { name: "Ali", password: "123" };
// safeUser = { name: "Ali" }, a neat way to drop a sensitive field
```

How to tell them apart: on the left of `=` (or in a parameter list), `...` is rest. On the right, it's spread.

---

## 7. Looping over objects

### `for...in` goes over the keys

```js
const user = { name: "Hana", age: 24, city: "Giza" };

for (const key in user) {
  console.log(key, "=>", user[key]); // brackets, because key is a variable
}
```

Don't use `for...in` on arrays. It hands you the indexes as strings, it can pick up inherited properties, and you shouldn't rely on its order. Arrays get `for...of` or array methods.

If you mix them up (everyone does at first): `for...in` gives you what's *in* the object, the keys. `for...of` gives you the values. Or simply: arrays use `of`, objects use `in`.

### `Object.keys / values / entries`

These turn an object into an array, and once it's an array you can use everything from today on it:

```js
const scores = { ali: 85, mona: 92, omar: 78 };

Object.keys(scores); // ["ali", "mona", "omar"]
Object.values(scores); // [85, 92, 78]
Object.entries(scores); // [["ali", 85], ["mona", 92], ["omar", 78]]

for (const [name, score] of Object.entries(scores)) {
  console.log(`${name}: ${score}`);
}

// average score
const values = Object.values(scores);
let sum = 0;
for (const value of values) sum += value;
console.log(sum / values.length); // 85
```

In the next section you'll write that average in one line with `reduce`.

---

# Part 2: Array methods with callbacks

## 8. The big ones

Yesterday you saw that functions are values, and you can pass one into another function (`applyTwice(addThree, 10)`). Array methods are built on exactly that.

Each of these methods takes a function, called a callback, and calls it once for every item. The callback gets `(item, index, array)`, though most of the time you only need `item`.

```js
const nums = [1, 2, 3];

// you write the "what", the method takes care of the loop
nums.forEach((n) => console.log(n));

// the same thing with a named function, so you can see what's going on:
function show(n) {
  console.log(n);
}
nums.forEach(show); // no parentheses: we hand the function over, forEach calls it
```

### `forEach`: do something with each item

```js
const names = ["Ali", "Mona", "Omar"];
names.forEach((name, i) => {
  console.log(`${i + 1}. ${name}`);
});
```

`forEach` returns `undefined`, so it's only for side effects: logging, updating the page, that kind of thing. You also can't `break` out of it. If you need to stop early, use `for...of`, `some` or `find`.

### `map`: transform each item, get a new array of the same length

```js
const prices = [100, 250, 80];
const doubled = prices.map((p) => p * 2);
// [200, 500, 160]

// (try prices.map((p) => p * 1.14) and you'll meet our float friend from
// Day 1 again: 113.99999999999999. Round with toFixed when you display it.)

const users = [
  { first: "Ali", last: "Hassan" },
  { first: "Mona", last: "Adel" },
];
const fullNames = users.map((u) => `${u.first} ${u.last}`);
// ["Ali Hassan", "Mona Adel"]
```

### `filter`: keep the items that pass a test

You get a new array, either the same length or shorter.

```js
const nums = [1, 2, 3, 4, 5, 6];
const evens = nums.filter((n) => n % 2 === 0); // [2, 4, 6]

// a popular trick: remove the falsy values
const messy = [0, "hi", "", null, 42, undefined, "ok"];
const clean = messy.filter(Boolean); // ["hi", 42, "ok"]
```

How does `filter(Boolean)` work? `Boolean` is just a built-in function (`Boolean(0)` is `false`, from Day 1), so we can pass it straight in as the callback. It returns `false` for every falsy value, and those get dropped.

### `find` and friends: search by a condition

```js
const nums = [5, 12, 8, 130, 44, 12];

nums.find((n) => n > 10); // 12, the first ITEM that matches (or undefined)
nums.findIndex((n) => n > 10); // 1, its INDEX (or -1)
nums.findLast((n) => n > 10); // 12, searching from the end
nums.findLastIndex((n) => n > 10); // 5
```

This is what you need for arrays of objects:

```js
const users = [
  { id: 1, name: "Ali" },
  { id: 2, name: "Mona" },
];

users.includes({ id: 1, name: "Ali" }); // false (a different object, see section 11)
users.find((u) => u.id === 1); // { id: 1, name: "Ali" }
```

### `reduce`: boil an array down to one value

```js
const nums = [1, 2, 3, 4];

const total = nums.reduce((accumulator, current) => accumulator + current, 0);
//                         running result  this item              starting value
// round 1: acc = 0, cur = 1 -> 1
// round 2: acc = 1, cur = 2 -> 3
// round 3: acc = 3, cur = 3 -> 6
// round 4: acc = 6, cur = 4 -> 10
console.log(total); // 10
```

It's the "build up a result" loop from Day 2, wrapped up as a method. Here's the average from section 7 in one line:

```js
const scores = { ali: 85, mona: 92, omar: 78 };
const values = Object.values(scores);
const avg = values.reduce((a, b) => a + b, 0) / values.length; // 85
```

The "one value" doesn't have to be a number. It can be an object, or an array:

```js
// counting occurrences
const votes = ["yes", "no", "yes", "yes", "no"];
const tally = votes.reduce((acc, vote) => {
  acc[vote] = (acc[vote] ?? 0) + 1;
  return acc;
}, {});
// { yes: 3, no: 2 }
```

Always pass the starting value, the second argument. Without it, `reduce` uses the first item as the start, and on an empty array it throws a `TypeError`.

And some honest advice: `reduce` can do a lot, but it can also be hard to read. If a `for...of` loop is clearer, write the loop. Nobody gives out prizes for clever code.

### `some` and `every`: yes/no questions

```js
const ages = [16, 21, 34, 15];

ages.some((age) => age >= 18); // true: is at least one an adult?
ages.every((age) => age >= 18); // false: are they all adults?

[].every((x) => x > 100); // true (!) every item of an empty list passes
```

Both stop as soon as they know the answer, so they don't waste time on the rest of the array.

### Two more you'll run into

```js
// flatMap is map followed by flat(1)
const sentences = ["hello world", "good morning"];
sentences.flatMap((s) => s.split(" ")); // ["hello", "world", "good", "morning"]

// Array.from with a function: the cleanest way to generate a list
Array.from({ length: 5 }, (_, i) => i * 2); // [0, 2, 4, 6, 8]
// the _ means "I'm not using this parameter" (it's the item, which is empty here)
```

### Cheat sheet

| Method      | Returns                       | Use it to...                       |
| ----------- | ----------------------------- | ---------------------------------- |
| `forEach`   | `undefined`                   | do something for each item         |
| `map`       | new array, same length        | transform every item               |
| `filter`    | new array, same or shorter    | keep some of the items             |
| `find`      | one item or `undefined`       | get the first match                |
| `findIndex` | index or `-1`                 | find out where the first match is  |
| `some`      | boolean                       | check whether any item matches     |
| `every`     | boolean                       | check whether all items match      |
| `reduce`    | anything                      | combine everything into one value  |

---

## 9. `sort` and its trap

```js
const nums = [10, 1, 5, 100, 25];
nums.sort();
console.log(nums); // [1, 10, 100, 25, 5] <- what?
```

By default `sort` turns everything into strings and sorts them alphabetically. `"100"` comes before `"25"` because `"1"` comes before `"2"`. It's the same string comparison from Day 1, where `"10" < "9"` was `true`.

The fix is to pass a compare function:

```js
nums.sort((a, b) => a - b); // ascending:  [1, 5, 10, 25, 100]
nums.sort((a, b) => b - a); // descending: [100, 25, 10, 5, 1]
```

How the compare function works: return a negative number to put `a` first, a positive one to put `b` first, and `0` to leave them as they are.

### Sorting objects and strings

```js
const products = [
  { name: "Laptop", price: 25000 },
  { name: "mouse", price: 300 },
  { name: "Keyboard", price: 900 },
];

// by number (toSorted is the non-mutating version, ES2023)
products.toSorted((a, b) => a.price - b.price);

// by string (deals with upper/lowercase and accents properly)
products.toSorted((a, b) => a.name.localeCompare(b.name));
```

Keep in mind that `sort` changes the original array. If you still need the original order afterwards, use `toSorted()`, or copy first: `[...arr].sort(...)`.

---

## 10. Chaining on a real dataset

Here's something realistic. You'll read code like this every day at work, so get comfortable with it:

```js
const orders = [
  { id: 1, customer: "Ali",  total: 450,  status: "delivered", items: 3 },
  { id: 2, customer: "Mona", total: 1200, status: "pending",   items: 5 },
  { id: 3, customer: "Omar", total: 80,   status: "delivered", items: 1 },
  { id: 4, customer: "Sara", total: 2300, status: "delivered", items: 7 },
  { id: 5, customer: "Ali",  total: 610,  status: "cancelled", items: 2 },
];

// total revenue from delivered orders
const revenue = orders
  .filter((o) => o.status === "delivered")
  .reduce((sum, o) => sum + o.total, 0);
console.log(revenue); // 2830

// customers with an order over 500, sorted, no duplicates
const bigSpenders = orders
  .filter((o) => o.total > 500)
  .map((o) => o.customer)
  .filter((name, index, names) => names.indexOf(name) === index) // keep only the first occurrence
  .sort(); // safe here: filter/map already gave us a new array
console.log(bigSpenders); // ["Ali", "Mona", "Sara"]

// any pending orders?
console.log(orders.some((o) => o.status === "pending")); // true

// group by status (ES2024)
const byStatus = Object.groupBy(orders, (o) => o.status);
// { delivered: [...], pending: [...], cancelled: [...] }
```

When you chain, put each method on its own line. It reads like a recipe: filter this, then map that, then add it up.

`Object.groupBy` is quite new (2024). It works in modern browsers and Node 21+. If yours doesn't have it, use `reduce`, like the vote tally above.

On Day 8 you'll meet `Set`, which removes duplicates in one step. The `filter` + `indexOf` trick works everywhere, though, and it's worth understanding first.

### Transforming objects with `Object.fromEntries`

A handy combination: object, to entries, through array methods, and back to an object.

```js
const prices = { apple: 10, banana: 5, mango: 30 };

// double every price
const doubled = Object.fromEntries(
  Object.entries(prices).map(([fruit, price]) => [fruit, price * 2])
);
// { apple: 20, banana: 10, mango: 60 }

// keep only items under 20
const cheap = Object.fromEntries(
  Object.entries(prices).filter(([, price]) => price < 20)
);
// { apple: 10, banana: 5 }
```

Notice the destructuring right there in the callback's parameters: `([fruit, price]) => ...`. Each entry is a `[key, value]` array, so we unpack it on the spot.

---

# Part 3: How data actually lives in memory

## 11. Values vs references

Read this section twice. I mean it.

From Day 1:

```js
let x = 10;
let y = x;
y = 20;
console.log(x); // 10, primitives are copied
```

Now the same thing with an object:

```js
const original = { score: 10 };
const other = original;
other.score = 99;
console.log(original.score); // 99 (!!!)
```

What happened? A variable that "holds" an object doesn't actually hold the object. It holds a reference, basically an address pointing to where the object lives in memory. `other = original` copies the address, not the object, so both variables point at the very same object.

```
original --+
           +--> { score: 99 }
other -----+
```

### What follows from that

First, comparing objects compares references, not contents.

```js
{ a: 1 } === { a: 1 }; // false, two different objects
[1, 2] === [1, 2]; // false

const p = { a: 1 };
const q = p;
p === q; // true, same reference
```

Second, a function can change an object you pass in.

```js
function addBonus(employee) {
  employee.salary += 1000; // changes the caller's object
}

const emp = { name: "Ali", salary: 5000 };
addBonus(emp);
console.log(emp.salary); // 6000
```

Usually it's better to return a new object and leave the input alone:

```js
function withBonus(employee) {
  return { ...employee, salary: employee.salary + 1000 };
}

const emp2 = { name: "Mona", salary: 5000 };
const updated = withBonus(emp2);
console.log(emp2.salary, updated.salary); // 5000 6000
```

And third, this is why you can `push` to a `const` array. `const` locks the reference, not the contents. That's the Day 1 mystery solved.

---

## 12. Copying: shallow vs deep

### A shallow copy only copies the first level

```js
const original = {
  name: "Ali",
  skills: ["js", "css"],
};

const shallow = { ...original }; // or Object.assign({}, original)
shallow.name = "Omar"; // fine, original.name is still "Ali"
shallow.skills.push("react"); // uh-oh

console.log(original.skills); // ["js", "css", "react"] <- changed
```

The spread copied the reference to the `skills` array, not the array itself.

### A deep copy with `structuredClone`

It's built in, and it's what you should reach for:

```js
const deep = structuredClone(original);
deep.skills.push("node");
console.log(original.skills); // unchanged
```

### The old JSON trick

You'll see this in older code:

```js
const copy = JSON.parse(JSON.stringify(original));
```

It works for plain data, but it loses things along the way: functions, `undefined` values, `Date` objects (they turn into strings), `Infinity` and `NaN` (they turn into `null`), plus a few special objects you'll meet later. Use `structuredClone`. (JSON itself is the next section.)

| Method                            | Depth   | Notes                                   |
| --------------------------------- | ------- | --------------------------------------- |
| `{ ...obj }` / `[...arr]`         | shallow | fast, the most common                   |
| `Object.assign({}, obj)`          | shallow | older style                             |
| `structuredClone(obj)`            | deep    | can't clone functions or DOM nodes      |
| `JSON.parse(JSON.stringify(obj))` | deep    | loses dates, functions, undefined...    |

---

## 13. JSON

JSON (JavaScript Object Notation) is a text format for sending data around. Every API you'll use speaks it.

```js
const user = { name: "Ali", age: 30, skills: ["js"], active: true };

const json = JSON.stringify(user);
// '{"name":"Ali","age":30,"skills":["js"],"active":true}' <- a STRING

const back = JSON.parse(json); // an object again

// pretty-printing, great for debugging
console.log(JSON.stringify(user, null, 2));
```

JSON is stricter than a JavaScript object. Keys must be in double quotes, strings must use double quotes, and there are no functions, no `undefined`, no comments and no trailing commas.

```js
// JSON.parse("{bad json}"); // SyntaxError, and the program stops right here
```

`JSON.parse` throws an error when the text isn't valid, and an error stops your program. Tomorrow you'll learn `try/catch`, which lets you deal with that safely instead of crashing.

---

## 14. Things worth remembering

1. Know which methods mutate: `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse` all change the original.
2. Prefer code that doesn't mutate: `map`, `filter`, spread, `toSorted`. Fewer surprises.
3. Never `sort()` numbers without a compare function. `(a, b) => a - b`.
4. `arr.filter(Boolean)` drops every falsy value.
5. `arr.filter((x, i, all) => all.indexOf(x) === i)` removes duplicates (Day 8 has a shorter way).
6. `arr.at(-1)` gets the last item.
7. Always give `reduce` a starting value.
8. Use `?.` where data really is optional, and pair it with `??` for a fallback.
9. A `switch` that only maps values to values? Make it a lookup object.
10. Returning an object from an arrow function? Wrap it in `( )`.
11. Once a function has three or more parameters, think about destructuring one object instead.
12. `{ ...obj, key: newValue }` "updates" an object without changing it.
13. `structuredClone` for deep copies. Spread is only shallow.
14. Objects and arrays compare by reference. `[] === []` is `false`.
15. `Object.entries`, then `map`/`filter`, then `Object.fromEntries`: that transforms any object.
16. Arrays get `for...of`. Objects get `for...in` or `Object.entries`.

---

## Quick self-check

```js
const a = [3, 1, 2];
const b = a;
b.push(4);
console.log(a);

console.log([1, 10, 2].sort());
console.log([1, 2, 3].map((n) => n * 2).filter((n) => n > 2));
console.log([].reduce((acc, n) => acc + n, 0));

const { x = 1, y = 2 } = { x: undefined, y: null };
console.log(x, y);

const o1 = { list: [1] };
const o2 = { ...o1 };
o2.list.push(2);
console.log(o1.list);

const user = { profile: null };
console.log(user.profile?.email ?? "none");
```

<details>
<summary>Answers</summary>

```
[3, 1, 2, 4]   (same array, b is just another reference to it)
[1, 10, 2]     (sorted as strings: "1" < "10" < "2")
[4, 6]
0
1 null         (defaults only kick in for undefined, not null)
[1, 2]         (spread is shallow)
none           (?. stops at null, then ?? gives the fallback)
```

</details>

---

Tomorrow (Day 4) is the "what's really going on in there" day: the call stack, handling errors with `try/catch`, scope, hoisting, closures and `this`.
