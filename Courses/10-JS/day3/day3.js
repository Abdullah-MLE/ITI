const products = [
  {
    id: 1,
    name: "Laptop",
    category: "electronics",
    price: 25000,
    stock: 5,
    rating: 4.5,
  },
  {
    id: 2,
    name: "Headphones",
    category: "electronics",
    price: 1500,
    stock: 0,
    rating: 4.1,
  },
  {
    id: 3,
    name: "Coffee Mug",
    category: "kitchen",
    price: 120,
    stock: 40,
    rating: 3.9,
  },
  {
    id: 4,
    name: "Desk Chair",
    category: "furniture",
    price: 4200,
    stock: 3,
    rating: 4.7,
  },
  {
    id: 5,
    name: "Blender",
    category: "kitchen",
    price: 1800,
    stock: 7,
    rating: 4.0,
  },
  {
    id: 6,
    name: "Monitor",
    category: "electronics",
    price: 7000,
    stock: 2,
    rating: 4.6,
  },
  {
    id: 7,
    name: "Bookshelf",
    category: "furniture",
    price: 2500,
    stock: 0,
    rating: 3.5,
  },
];
// Part A: Array methods (everyone)
// Task 1: Names only
/*
Return an array of all the product names:
["Laptop", "Headphones", "Coffee Mug", ...]
*/
console.log(
  products.map((product) => {
    return product.name;
  }),
);

// Task 2: In stock
// Return only the products that are in stock (stock > 0).
console.log(
  products.filter((product) => {
    return product.stock > 0;
  }),
);

// Task 3: Find by id
/*
Write getProductById(id). It returns the product, or
null if there isn't one with that id.
*/
function getProductById(products, id) {
  return products.find((pro) => pro.id === id);
}
console.log(getProductById(products, 1));

// Task 4: Inventory value
/*Return the total value of the inventory,
meaning the sum of price * stock over every product. You should get 169000. */
function sum(accumlator, cur_pro) {
  return accumlator + cur_pro.price * cur_pro.stock;
}

console.log(products.reduce(sum, 0));

// Task 5: Yes or no
/*
1. Is any product cheaper than 100?
2. Do all products have a rating of at least 3.5?
3. Is there an electronics product that's out of stock?
*/
console.log(
  `1. Is any product cheaper than 100?                      ${products.some((pro) => pro.price < 100)}`,
);
console.log(
  `2. Do all products have a rating of at least 3.5?        ${products.every((pro) => pro.rating >= 3.5)}`,
);
console.log(
  `3. Is there an electronics product that's out of stock?  ${products
    .filter((pro) => pro.category == "electronics")
    .some((pro) => pro.stock == 0)}`,
);

// Task 6: Sorting
/*
1. The products sorted by price, cheapest first. Without changing `products`.
2. The names of the 3 best-rated products.
*/
console.log(products.toSorted((a, b) => a.price - b.price));
console.log(products);

console.log(products.toSorted((a, b) => b.rating - a.rating).slice(0, 3));

// Task 7: Labels
/*
Return an array of strings like these:

"Laptop - 25,000 EGP (in stock)"
"Headphones - 1,500 EGP (sold out)"

Hint: `price.toLocaleString()` puts the commas in for you.
*/
new_arr = [];
for (const pro of products) {
  new_arr.push(
    `${pro.name} - ${pro.price.toLocaleString()} (${pro.stock > 0 ? "in stock" : "sold out"})`,
  );
}
console.log(new_arr.join("\n"));

// --- OR ---
console.log(
  products.map(
    (pro) =>
      `${pro.name} - ${pro.price.toLocaleString()} (${pro.stock > 0 ? "in stock" : "sold out"})`,
  ),
);

// Task 8: Count per category
/*
Use `reduce` to get:

{ electronics: 3, kitchen: 2, furniture: 2 }
*/

// thinking...
// i cant solve it using many ways:
// 1. i can make a sprated object for each cat and run reduse in it to count
//    the number of elements
// if i need to solve it using the orignal array i sholud pass the cat to the
//    retuce function whice will not be avlible
//    what shluld i do??
// after asking ai he told me that i can make it using empty obj as starting point
function count_old(acc, pro) {
  acc[pro.category] += 1;
  return acc;
}

// --- AI FIX ---
function count(acc, pro) {
  acc[pro.category] = (acc[pro.category] || 0) + 1;
  return acc;
}

console.log(products.reduce(count, {}));

// Part B
// Task 9: Discount without mutation
/*
Write `applyDiscount(product, percent)`.
It returns a new product object with the lower price,
rounded to a whole number. Then show that the original
product didn't change.
*/
function applyDiscount(pro, percent) {
  return { ...pro, price: pro.price * (1 - percent / 100) };
}
console.log(applyDiscount(products[0], 50));
console.log(products[0]);

// Task 10: Destructuring
/*
From the first product, using destructuring, one line each:

1. `name` and `price`
2. `category`, renamed to `type`
3. a `discount` variable that defaults to `0`
4. `id` on its own, and everything else as `details`
*/
let pro1 = products[0];
let { name, price, category: type, discount = 0, id, ...details } = pro1;
console.log(
  `name : ${name} \nprice: ${price} \ntype: ${type} \ndiscount: ${discount} \nid: ${id} \ndetails: ${details}`,
);

console.log(
  "------------------ Task 11: Destructured parameter ----------------------",
);
/*
Write formatProduct({ name, price, rating = 0 }).
It returns "Laptop | 25000 EGP | ★ 4.5".
*/
function formatProduct({ name, price, rating = 0 }) {
  return `${name} | ${price} EGP | * ${rating}`;
}
console.log(formatProduct(products[0]));

// thats it??????????????????????

console.log(
  "------------------ Task 12: Merge settings ----------------------",
);
/*
Merge them so the user's settings win. Then add `fontSize: 16`,
without changing either of the original objects.
*/
const defaultSettings = {
  theme: "light-obj1",
  language: "en",
  notifications: true,
};
const userSettings = { theme: "dark-obj2", notifications: false };

// method 1. Spread Operator
console.log("method 1:        ", {
  ...defaultSettings,
  ...userSettings,
  fontSize: 16,
});
console.log(`defaultSettings: ${JSON.stringify(defaultSettings)}`);
console.log(`userSettings:    ${JSON.stringify(userSettings)}`);

console.log("----------- method 2. Object.assign() ---------------");
// method 2. Object.assign()
// we will use {} to prevent mutating the first object
console.log(
  "method 2:        ",
  Object.assign({}, defaultSettings, userSettings, { fontSize: 16 }),
);
console.log(`defaultSettings: ${JSON.stringify(defaultSettings)}`);
console.log(`userSettings:    ${JSON.stringify(userSettings)}`);

console.log(
  "------------------ Task 13: Lookupfunction stats2(...numbers) ----------------------",
);
/*
1. Yesterday you wrote `getDayName(n)` with a `switch`.
   Rewrite it as a one-line arrow function with an array lookup and `??`.
2. Write `getStatusText(code)` with an object lookup for `200` (OK), `201` (Created),
   `404` (Not Found) and `500` (Server Error). Anything else returns `"Unknown"`.
*/
let getDayName = (n) =>
  [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][n] ?? "Invalid day";
console.log(getDayName(6));

let getStatusText = (code) => {
  return (
    { 200: "ok", 201: "Created", 404: "not found", 500: "error" }[code] ??
    "nuknown"
  );
};
console.log(getStatusText(200));

console.log(getDayName(5)); // "Friday"
console.log(getDayName(9)); // "Invalid day"
console.log(getStatusText(404)); // "Not Found"
console.log(getStatusText(418)); // "Unknown";

//
console.log("------------------ Task 14: Stats Task ----------------------");
/*
Write `stats(...numbers)` with a rest parameter. It returns `{ sum, average, min, max }`, or `null` if no numbers were passed.

stats(4, 8, 15, 16, 23, 42); //{ sum: 108, average: 18, min: 4, max: 42 }
stats(); ------------------> // null

1. First version: a `for...of` loop, like yesterday's `sumRange`.
2. Second version: `reduce` for the sum, and `Math.min(...numbers)` / `Math.max(...numbers)` with spread.

*/
// v1
function stats_1(...numbers) {
  if (numbers.length == 0) return null;

  let min = numbers[0],
    max = numbers[0],
    sum = 0;
  for (const n of numbers) {
    if (n < min) min = n;
    if (n > max) max = n;
    sum += n;
  }
  return { sum: sum, average: sum / numbers.length, min: min, max: max };
}
console.log(stats_1());
console.log(stats_1(4, 8, 15, 16, 23, 42));

// v2
function stats_2(...numbers) {
  if (numbers.length == 0) return null;

  let sum = numbers.reduce((acc, cur) => acc + cur, 0),
    min = Math.min(...numbers),
    max = Math.max(...numbers);
  return { sum: sum, average: sum / numbers.length, min: min, max: max };
}
console.log(stats_2());
console.log(stats_2(4, 8, 15, 16, 23, 42));
