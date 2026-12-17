// **************** Task 1: Predict the order ****************
// Puzzle A
// console.log("start");
// setTimeout(() => console.log("timeout 1, 0ms"), 0);
// setTimeout(() => console.log("timeout 2"), 0);
// Promise.resolve().then(() => console.log("promise 1"));
// Promise.resolve().then(() => {
//   console.log("promise 2");
//   setTimeout(() => console.log("timeout 3"), 0);
// });
// console.log("end");
/* 
OutPut:
start
end
promise 1
promise 2
timeout 3 <-
timeout 1 <-
timeout 2
*/
/*
the correct is:
start
end
promise 1
promise 2
timeout 1 <-
timeout 3 <-
timeout 2
*/
// Not correct becuse timeout 1 will come before timeout 3
// the timeout 3 will go for macro not micro even if it comes from promes
// ***********************
// Puzzle B
async function first() {
  console.log("first start");
  await second();
  console.log("first end");
}
async function second() {
  console.log("second");
}
console.log("script start");
first();
new Promise((resolve) => {
  console.log("promise executor");
  resolve();
}).then(() => console.log("then"));
console.log("script end");
/*
script start
first start
script end
second
promise executor
then
*/
