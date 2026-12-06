// task 1: ✘ ✔
console.log(typeof "42");       // string    ✔
console.log(typeof 42);         // number    ✔
console.log(typeof null);       // null      ✘ [object]
console.log(typeof undefined);  // undefined ✔
console.log(typeof []);         // array     ✘ [object]
console.log("7" + 3);           // 73        ✔
console.log("7" - 3);           // 4         ✔
console.log("7" * "3");         // 21        ✔
console.log(true + 1);          // 2         ✔
console.log(10 / "2");          // 5         ✔
console.log("hello" * 2);       // NaN       ✔
console.log(5 == "5");          // true      ✔
console.log(5 === "5");         // false     ✔

// task 2:
let full_name = "abdullah saeed";
let age = 23;
let city = "cairo";
let isstudent = true;

console.log(`My name is ${full_name}, I'm ${age} years old, I live in ${city}, and student status: ${isstudent}.`);

// task 3:
const raw = "   javaSCRIPT is AWESOME   ";
console.log(raw.trim().toLowerCase());
console.log(raw.trim().toUpperCase());
console.log(raw.trim().length);
console.log(raw.trim().includes("is"));
console.log(raw.trim().charAt(0).toUpperCase() + raw.trim().slice(1).toLowerCase());


// Task 4: Temperature converter
let Celsius = 123;
console.log(`Fahrenheit: ${Math.round((Celsius * 9/5 + 32) * 10) / 10}`);
console.log(`Kelvin: ${Math.round((Celsius + 273.15) * 10) / 10}`);


// Task 5: Fix the bug
const price_1 = 10;
const quantity_1 = 20;
const total_1 = price_1 + quantity_1;
console.log(`Total: ${total_1}`);

const price = "10";
const quantity = "20";
const total = Number(price) + Number(quantity);
console.log(`Total: ${total}`);

// Task 6: Truthy or falsy?
// 0         falsy ✔
// "0"       falsy ✘
// ""        falsy ✔
// " "       falsy ✘
// []        falsy ✘
// {}        falsy ✘
// null      falsy ✔
// undefined falsy ✔
// NaN       falsy ✔
// -1        falsy ✘
// "false"   falsy ✘
// 0n        falsy ✔

console.log('0:', Boolean(0));                 // false
console.log('"0":', Boolean("0"));             // true
console.log('"":', Boolean(""));               // false
console.log('" ":', Boolean(" "));             // true
console.log('[]:', Boolean([]));               // true
console.log('{}:', Boolean({}));               // true
console.log('null:', Boolean(null));           // false
console.log('undefined:', Boolean(undefined)); // false
console.log('NaN:', Boolean(NaN));             // false
console.log('"-1":', Boolean("-1"));           // true
console.log('"false":', Boolean("false"));     // true
console.log('0n:', Boolean(0n));               // false


// Task 7 (bonus): Seconds formatter
let totalSeconds = 3725;

let hours = Math.floor(totalSeconds / 3600);
let minutes = Math.floor((totalSeconds % 3600) / 60);
let seconds = totalSeconds % 60;

let formattedTime = 
  String(hours).padStart(2, '0') + ':' + 
  String(minutes).padStart(2, '0') + ':' + 
  String(seconds).padStart(2, '0');

console.log(formattedTime); // Output: "01:02:05"


// Task 8 (bonus): Swap two variables
// 1. Using a temporary variable
let a = 5;
let b = 10;

let temp = a; 
a = b;        
b = temp;     

// 2.Without a temporary variable, using arithmetic
a = a + b; 
b = a - b; 
a = a - b; 

// 3.In one line 
[a, b] = [b, a];