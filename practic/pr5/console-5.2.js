const response = await fetch("seed.json");
const data = await response.json();

console.log(response.status);
console.log(response.ok);
console.log(data.books.length);
console.log(data.users.map(user => user.login));

const missingResponse = await fetch("nothing.json");
console.log(missingResponse.status);
console.log(missingResponse.ok);

try {
  await fetch("http://localhost:9/x.json");
} catch (error) {
  console.log(error.name);
}
