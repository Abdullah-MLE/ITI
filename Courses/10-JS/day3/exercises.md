# Day 3: Exercises

Most of today's tasks use one dataset. Copy it into `day3.js`:

```js
const products = [
  { id: 1, name: "Laptop",     category: "electronics", price: 25000, stock: 5,  rating: 4.5 },
  { id: 2, name: "Headphones", category: "electronics", price: 1500,  stock: 0,  rating: 4.1 },
  { id: 3, name: "Coffee Mug", category: "kitchen",     price: 120,   stock: 40, rating: 3.9 },
  { id: 4, name: "Desk Chair", category: "furniture",   price: 4200,  stock: 3,  rating: 4.7 },
  { id: 5, name: "Blender",    category: "kitchen",     price: 1800,  stock: 7,  rating: 4.0 },
  { id: 6, name: "Monitor",    category: "electronics", price: 7000,  stock: 2,  rating: 4.6 },
  { id: 7, name: "Bookshelf",  category: "furniture",   price: 2500,  stock: 0,  rating: 3.5 },
];
```

Two rules: use the array methods (`map`, `filter`, `reduce`, `find`, `some`, `every`, `sort`), and don't change `products` itself.

---

## Part A: Array methods (everyone)

### Task 1: Names only

Return an array of all the product names: `["Laptop", "Headphones", "Coffee Mug", ...]`

### Task 2: In stock

Return only the products that are in stock (`stock > 0`).

### Task 3: Find by id

Write `getProductById(id)`. It returns the product, or `null` if there isn't one with that id.

### Task 4: Inventory value

Return the total value of the inventory, meaning the sum of `price * stock` over every product. You should get `169000`.

### Task 5: Yes or no

1. Is any product cheaper than 100?
2. Do all products have a rating of at least 3.5?
3. Is there an electronics product that's out of stock?

### Task 6: Sorting

1. The products sorted by price, cheapest first. Without changing `products`.
2. The names of the 3 best-rated products.

### Task 7: Labels

Return an array of strings like these:

```
"Laptop - 25,000 EGP (in stock)"
"Headphones - 1,500 EGP (sold out)"
```

Hint: `price.toLocaleString()` puts the commas in for you.

### Task 8: Count per category

Use `reduce` to get:

```js
{ electronics: 3, kitchen: 2, furniture: 2 }
```

---

## Part B: Objects, destructuring, spread (everyone)

### Task 9: Discount without mutation

Write `applyDiscount(product, percent)`. It returns a new product object with the lower price, rounded to a whole number. Then show that the original product didn't change.

### Task 10: Destructuring practice

From the first product, using destructuring, one line each:

1. `name` and `price`
2. `category`, renamed to `type`
3. a `discount` variable that defaults to `0`
4. `id` on its own, and everything else as `details`

### Task 11: Destructured parameter

Write `formatProduct({ name, price, rating = 0 })`. It returns `"Laptop | 25000 EGP | ★ 4.5"`.

### Task 12: Merge settings

```js
const defaultSettings = { theme: "light", language: "en", notifications: true };
const userSettings = { theme: "dark", notifications: false };
```

Merge them so the user's settings win. Then add `fontSize: 16`, without changing either of the original objects.

### Task 13: Lookup instead of switch

1. Yesterday you wrote `getDayName(n)` with a `switch`. Rewrite it as a one-line arrow function with an array lookup and `??`.
2. Write `getStatusText(code)` with an object lookup for `200` (OK), `201` (Created), `404` (Not Found) and `500` (Server Error). Anything else returns `"Unknown"`.

```js
getDayName(5);       // "Friday"
getDayName(9);       // "Invalid day"
getStatusText(404);  // "Not Found"
getStatusText(418);  // "Unknown"
```

### Task 14: Stats for any list of numbers

Write `stats(...numbers)` with a rest parameter. It returns `{ sum, average, min, max }`, or `null` if no numbers were passed.

```js
stats(4, 8, 15, 16, 23, 42);
// { sum: 108, average: 18, min: 4, max: 42 }
stats(); // null
```

1. First version: a `for...of` loop, like yesterday's `sumRange`.
2. Second version: `reduce` for the sum, and `Math.min(...numbers)` / `Math.max(...numbers)` with spread.

---

## Part C: Bonus

### Task 15: Group by category

Get this:

```js
{
  electronics: ["Laptop", "Headphones", "Monitor"],
  kitchen: ["Coffee Mug", "Blender"],
  furniture: ["Desk Chair", "Bookshelf"],
}
```

Do it with `reduce` first. Then do it again with `Object.groupBy` and `Object.fromEntries`.

### Task 16: Category report

For each category, work out the average price and how many items are in stock:

```js
[
  { category: "electronics", avgPrice: 11166.67, inStock: 7 },
  ...
]
```

### Task 17: The shallow copy bug

Explain in a comment why this changes `original`, then fix it:

```js
const original = { name: "Team A", members: ["Ali", "Mona"] };
const copy = { ...original };
copy.members.push("Omar");
console.log(original.members); // ["Ali", "Mona", "Omar"] ...why?
```

### Task 18: Build your own

Write `myMap(arr, fn)`, `myFilter(arr, fn)` and `myReduce(arr, fn, initial)` using nothing but `for` loops. They should behave like the real ones, including passing `item, index, array` to the callback.

### Task 19: Remove duplicates by key

```js
const users = [
  { id: 1, name: "Ali" },
  { id: 2, name: "Mona" },
  { id: 1, name: "Ali (duplicate)" },
  { id: 3, name: "Omar" },
];
```

Return a list where every `id` appears once, keeping the first one you see.
