document.body.addEventListener("click", () => console.log("BODY"));
document.querySelector("#books tbody").addEventListener("click", event => {
  event.stopPropagation();
});
