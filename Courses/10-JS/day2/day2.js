// Task 1: FizzBuzz

function fizzBuzz(n) {
    let arr = [];
    for(let i = 1; i <= n; i++){
        if(i % 3 == 0 && i % 5 == 0) arr.push("FizzBuzz");
        else if (i % 3 == 0) arr.push("Fizz");
        else if(i % 5 == 0) arr.push("Buzz");
        else arr.push(`${i}`);
    }
    return arr;
};

console.log(fizzBuzz(15));

// Task 2: Grade calculator
function GradeCalculator(score) {
    let grade = 'f';
    if(score >= 90) grade = 'a';
    else if(score >= 80) grade = 'b';
    else if(score >= 70) grade = 'c';
    else if(score >= 60) grade = 'd';
    return grade;
};

console.log(GradeCalculator(20));

// Task 3: Day name
function getDayName(dayNumber) {
    switch (dayNumber) {
        case 0:
            return "sunday";
            break;
        case 1:
            return "monday";
            break;
        case 2:
            return "tuesday";
            break;
        case 3:
            return "wednesday";
            break;
        case 4:
            return "thursday";
            break;
        case 5:
            return "friday";
            break;
        case 6:
            return "saturday";
            break; 
        default:
            return "invalid day number";
            break;
    }
}
console.log(getDayName(3));


// Task 4: Defaults done right
// Write describeUser(name, age, isAdmin), which returns a string like:
// Ali, 25 years old, admin: false
// Defaults: name is "Anonymous", age is 18, isAdmin is false.
function describeUser(userName = "Anonymous", age=18, isAdmin=false) {
    return `${userName}, ${age} year${age > 1 ? "s" : ""}, admin: ${isAdmin}`;
}
// if we use the Logical or insted of the defult prameters like so:
function describeUser_OR(userName ,age, isAdmin) {
    userName = userName || "Anonymous";
    age = age || 18;
    isAdmin = isAdmin || false;
    return `${userName}, ${age} year${age > 1 ? "s" : ""}, admin: ${isAdmin}`;
}
// it will behafe normely becuze the defult value for any prameter without defult value is undefined and the logical or will count it as falsy value
// but if we pass 0 to the function's age it will retrun 18 becuze 0 is false here
// so it's a bug

// if ??
function describeUser_unll(userName ,age, isAdmin) {
    userName = userName ?? "Anonymous";
    age = age ?? 18;
    isAdmin = isAdmin ?? false;
    return `${userName}, ${age} year${age > 1 ? "s" : ""}, admin: ${isAdmin}`;
}
// this is the same exactly

console.log(describeUser("abdo", 13, true));
console.log(describeUser("abdo", 1, true));
console.log(describeUser());
console.log(describeUser_OR());
console.log(describeUser_unll());
console.log(describeUser_OR("ali", 0));
console.log(describeUser_unll("ali", 0));


// Task 5: Sum and average of a range
function sumRange(from, to) {
    if (from > to) return null;
    let sum = 0;
    for (let i = from; i <= to; i++) sum += i;
    return sum;
}

function averageRange(from, to){
    sum = sumRange(from, to);
    return sum / (to - from + 1);
}

console.log(sumRange(1, 10));     // 55
console.log(sumRange(5, 5));      // 5
console.log(sumRange(10, 1));     // null
console.log(averageRange(1, 10)); // 5.5

// Task 6: Multiplication table
function multiplicationTable(n){
    table = "\n";
    for (let i = 1; i <= 12; i++) table += (`${n} * ${i} = ${n*i}\n`);
    return table;
}

console.log(multiplicationTable(9));