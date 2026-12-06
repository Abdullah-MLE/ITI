# Day 2: Exercises

Write each solution as a function that returns a value, rather than logging inside it. Then call the function and log the result outside.

Tasks 1 to 6 are for everyone. 7 to 10 are bonus.

---

### Task 1: FizzBuzz

The classic. Print the numbers from 1 to 100, except:

- multiples of 3 print `"Fizz"`
- multiples of 5 print `"Buzz"`
- multiples of both print `"FizzBuzz"`

Once that works, turn it into a function `fizzBuzz(n)` that returns the right string for one number.

---

### Task 2: Grade calculator

Write `getGrade(score)`:

| Score                                         | Grade             |
| --------------------------------------------- | ----------------- |
| 90-100                                        | A                 |
| 80-89                                         | B                 |
| 70-79                                         | C                 |
| 60-69                                         | D                 |
| 0-59                                          | F                 |
| anything else (negative, over 100, not a number) | `"Invalid score"` |

Handle the invalid cases with guard clauses at the top.

---

### Task 3: Day name

1. Write `getDayName(n)`. It takes 0 to 6 and returns `"Sunday"` through `"Saturday"`, using a `switch`. Anything else gives `"Invalid day"`.
2. Write `isWeekend(n)`. In Egypt the weekend is Friday (`5`) and Saturday (`6`). Use a `switch` where two cases share one `return`, so the fall-through is on purpose this time.
3. Now write `isWeekend` again as a one-line arrow function with `||`. Which version do you like better, and why?

(Tomorrow, once you know arrays and objects, `getDayName` shrinks to one short line.)

---

### Task 4: Defaults done right

Write `describeUser(name, age, isAdmin)`, which returns a string like:

```
Ali, 25 years old, admin: false
```

Defaults: `name` is `"Anonymous"`, `age` is `18`, `isAdmin` is `false`.

Then think about this: if you'd used `||` for the defaults instead of default parameters (or `??`), what would `describeUser("Ali", 0)` give you? Why is that a bug?

---

### Task 5: Sum and average of a range

1. Write `sumRange(from, to)`. It returns the sum of every whole number from `from` to `to`, both included. Use a loop.
2. Add a guard clause: if `from > to`, return `null`.
3. Write `averageRange(from, to)`, which calls `sumRange` instead of repeating the loop.

```js
sumRange(1, 10);     // 55
sumRange(5, 5);      // 5
sumRange(10, 1);     // null
averageRange(1, 10); // 5.5
```

(On Day 3 you'll write `stats(...numbers)`, which works for any list of numbers.)

---

### Task 6: Multiplication table

Write `multiplicationTable(n)`. It returns a string with the table for `n`, from 1 to 10:

```
7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70
```

If you have time, print the whole 1-10 table as a grid with nested loops.

---

### Task 7 (bonus): Prime checker

`isPrime(n)` returns `true` if `n` is prime, meaning it's greater than 1 and only divisible by 1 and itself.

Hint: you only need to try divisors up to `Math.sqrt(n)`. Can you work out why?

Then write `primesUpTo(n)`, which returns a string of all the primes up to `n`, separated by commas:

```js
primesUpTo(20); // "2, 3, 5, 7, 11, 13, 17, 19"
```

Hint: only add `", "` in front of a number if the string already has something in it.

---

### Task 8 (bonus): Reverse a string, check palindromes

1. `reverse(str)` with a loop. No `split`/`reverse`/`join`; the point is the loop practice.
2. `isPalindrome(str)`, ignoring case and spaces:

```js
isPalindrome("Racecar");                     // true
isPalindrome("A man a plan a canal Panama"); // true
isPalindrome("hello");                       // false
```

---

### Task 9 (bonus): Count vowels

`countVowels(str)` returns how many vowels (a, e, i, o, u) are in a string, ignoring case.

---

### Task 10 (bonus): Password strength

`checkPassword(pw)` returns `"weak"`, `"medium"` or `"strong"`:

- weak: shorter than 8 characters
- medium: 8 or more characters, but missing either a digit or an uppercase letter
- strong: 8 or more characters, with at least one digit and at least one uppercase letter

Hint: loop over the characters. `char >= "0" && char <= "9"` tells you whether a character is a digit.

---

## Homework: Guess the Number

Build it in the browser with `prompt` and `alert`:

1. The computer picks a random whole number from 1 to 100.
2. Keep asking the user to guess until they get it.
3. After each guess, tell them "Too high" or "Too low".
4. If they press Cancel, end the game politely.
5. If they type something that isn't a number, ignore it and don't count it as an attempt.
6. When they win: `"Correct! You got it in 7 attempts."`
7. Extra: limit them to 10 attempts, then reveal the number.
