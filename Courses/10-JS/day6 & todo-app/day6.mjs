// **************** Task 1: Predict the order ****************
// ********* Puzzle A *********
// console.log("start");                                   // 1
// setTimeout(() => console.log("timeout 1"), 0);          // 5
// setTimeout(() => console.log("timeout 2"), 10);         // 7
// Promise.resolve().then(() => console.log("promise 1")); // 3
// Promise.resolve().then(() => {
//   console.log("promise 2");                             // 4
//   setTimeout(() => console.log("timeout 3"), 0);        // 6
// });
// console.log("end");                                     // 2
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

// ********* Puzzle B *********
// async function first() {            //? async means: it returns a promis and
//                                     //?   stopes the function and returns a pending
//                                     //?   promis whith the first awite

//   console.log("first start");       //? 2: this is a normal line of code it will run normily

//   await second();                   //? await means: puse the async function
//                                     //?   the exact moment JavaScript hits the first await,
//                                     //?   it runs the code after awite first and then
//                                     //?   immediately pauses the function and returns
//                                     //?   a pending Promise to the caller

//   console.log("first end");         //? 6
// }

// async function second() {
//   console.log("second");            //? 3
// }

// console.log("script start");        //? 1

// first();                            //? <--
//                                     //? now we have a pending promis
//                                     //? contins the second() and the log(first end)
//                                     //? and any .then for these promises

// new Promise((resolve) => {          //? <-- this is a promis: it will run NOW synchronously
//                                     //? -it's 'then' will go to microtask qeueu-
//   console.log("promise executor");  //? 4
//   resolve();
// }).then(() => console.log("then")); //? 7: the then will go to microtask qeueu and will
//                                     //? run at the end

// console.log("script end");          //? 5
/*
? --> JS asunc functions returns a promis <--
? --> but what inside it is normal code   <--

? script start
? first start
? second
? promise executor
? script end
? first end
? then
*/

/*
testing
* look this is the same function
* How you write it with async/await:

async function getUserData() {
  const user = await fetchUser();      // 1. Pauses here until fetchUser() finishes
  console.log("Got user:", user.name); // 2. Runs only AFTER fetchUser() resolves
  return user.name;                    // 3. Fulfills getUserData()'s return promise
}

//* What JavaScript is essentially doing behind the scenes:
function getUserDataBehindTheScenes() {
  return fetchUser().then((user) => {
    console.log("Got user:", user.name);
    return user.name;
  });
}


function wait() {
  let i = 2e9;
  while (--i > 0);
}

wait();

async function sayHello() {
  return "Hi";
}
console.log(sayHello()); // Promise {<fulfilled>: 'Hi'}

async function doWork() {
  console.log("Working...");
  //* No return statement here!
}
console.log("before");
console.log(doWork()); // Promise {<fulfilled>: undefined}
console.log("after");

async function main() {
  await wait(); // Waits for wait() to finish, even though it returns nothing
  console.log("Done!");
}
main()
*/

// **************** Task 2: Sleep and countdown ****************
function sleep(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve("ok");
    }, ms);
  });
}

async function countdown(n) {
  while (n) {
    await sleep(1000); //.then((massage) => {})
    console.log(n);
    n = n - 1;
  }
}

// console.log("start");
// countdown(9);
// console.log("end");

// **************** Task 3: Make your own promise ****************
function delayedGreeting(name, ms) {
  return new Promise((res, rej) => {
    if (name === undefined) {
      rej("Name is required");
    }
    setTimeout(() => {
      res(`Hello, ${name}!`);
    }, ms);
  });
}

// way 1 using then & catch methods
// const res1 = delayedGreeting("Abdullah", 2000);
// res1
//   .then((massage) => {
//     console.log(massage);
//   })
//   .catch((err) => {
//     console.log(err);
//   });

// way 2: using async/await and try/catch
async function main() {
  try {
    const res2 = await delayedGreeting(undefined, 2000);
    console.log(res2);
  } catch (err) {
    console.log(err);
  }
}

// main();

// ************** Task 4: Escape callback hell **************
// Use them with callbacks to print the items in the user's first order. (Feel the pain.)
// Wrap each one in a function that returns a promise: getUserP, getOrdersP, getOrderItemsP.
// Do step 1 again with a promise chain.
// And once more with async/await.

function getUser(id, callback) {
  setTimeout(() => {
    let output = { id, name: "Ali" };
    console.log(`in getUser it takes id: ${id}`);

    callback(null, output);
  }, 1000);
}

function getOrders(userId, callback) {
  setTimeout(() => {
    let output = [
      { id: 101, total: 250 },
      { id: 102, total: 90 },
    ];
    console.log(`in getOrders it takes userId: ${userId}`);

    callback(null, output);
  }, 1000);
}

function getOrderItems(orderId, callback) {
  setTimeout(() => {
    console.log(`in getOrders it takes orderId: ${orderId}`);

    if (orderId === 999) return callback(new Error("Order not found"));

    let output = ["Book", "Pen"];
    callback(null, output);
  }, 1000);
}
/*
? Goal: Get a user, then get the user's orders,
? then print the items in the first order.

? hit from AI: The first value you give to callback
? is for the error, and the second is for the result:
*/

function main() {
  getUser(20, (err, user) => {
    if (err) console.error(err);
    getOrders(user.id, (err, orders) => {
      if (err) console.error(err);
      getOrderItems(999, (err, items) => {
        // for no erro make the 999 -> orders[0].id
        if (err) console.error(err);

        console.log(items);
      });
    });
  });
}
// main();

//? its very pain

// Wrap each one in a function that returns a
// promise: getUserP, getOrdersP, getOrderItemsP.

function getUserP(id) {
  return new Promise((res, rej) => {
    setTimeout(() => {
      let output = { id, name: "Ali" };
      console.log(`in getUser it takes id: ${id}`);
      res(output);
    }, 1000);
  });
}

function getOrdersP(userId) {
  return new Promise((res, rej) => {
    setTimeout(() => {
      let output = [
        { id: 101, total: 250 },
        { id: 102, total: 90 },
      ];
      console.log(`in getOrders it takes userId: ${userId}`);
      res(output);
    }, 1000);
  });
}

function getOrderItemsP(orderId) {
  return new Promise((res, rej) => {
    setTimeout(() => {
      if (orderId === 999) rej("Order not found");
      let output = ["Book", "Pen"];
      console.log(`in getOrders it takes orderId: ${orderId}`);
      res(output);
    }, 1000);
  });
}

// Do step 1 again with a promise chain.
function main2() {
  getUserP(20)
    .then((user) => getOrdersP(user.id))
    .then((orders) => getOrderItemsP(orders[0].id))
    .then((items) => console.log(items))
    .catch((err) => {
      console.log(err);
    });
}

// main2();

// And once more with async/await.
async function main3() {
  try {
    let user = await getUserP(20);
    let orders = await getOrdersP(user.id);
    let items = await getOrderItemsP(orders[0].id);
    console.log(items);
  } catch (err) {
    console.log(err);
  }
}

// main3();

// ************* Task 5: Your first real fetch *************
async function fetchJSON(url) {
  let response = await fetch(`${url}/posts?userId=1`);

  if (!response.ok) {
    throw new Error("NOOOOOOOOOO");
  }

  // print their name and their company's name.
  let data = await response.json();
  // console.log(data);
  data.forEach((post) => {
    console.log(`Name: ${post.title}, \n\nCompany: ${post.body}`);
  });
}
// fetchJSON("https://jsonplaceholder.typicode.com");

// ************* Task 6: Sequential vs parallel *************

async function Sequential(url, ids) {
  for (const id of ids) {
    await fetch(`${url}/posts?userId=${id}`);
  }
}

async function parallel(url, ids) {
  promises = [];
  for (const id of ids) {
    promises[id] = fetch(`${url}/posts?userId=${id}`);
  }
  await Promise.all(promises);
}

async function main4() {
  let ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  let url = "https://jsonplaceholder.typicode.com";

  console.time("Sequential");
  await Sequential(url, ids);
  console.timeEnd("Sequential");

  console.time("parallel");
  await parallel(url, ids);
  console.timeEnd("parallel");
}

// main4();
/*
? Resluts:
? Sequential: 1289.18212890625 ms
? parallel: 95.657958984375 ms
*/

// ************* Task 7: Handle errors gracefully *************
// Write getUserSafe(id):
// returns the user object if it's found
// returns null and logs "User <id> not found" if the API answers with a 404
// returns null and logs "Network problem" if fetch itself fails
// Try it with ids 1 and 9999.

async function getUserSafe(id) {
  try {
    let response = await fetch(
      `https://jsonplaceholder.typicode.com/users/${id}`,
    );

    console.log(response.status);

    if (response.status == 200) return id + "ok";
    else if (response.status == 404) {
      console.log(`User ${id} not found`);
      return null;
    }
  } catch (err) {
    console.log(err);
  }
}
async function main5() {
  console.log(await getUserSafe(1));
  console.log(await getUserSafe(9999));
}

main5();





// thats is
