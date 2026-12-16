// Find the button and the text on the page
const button = document.getElementById("testButton");
const message = document.getElementById("message");

// Count how many times the button is clicked
let clicks = 0;

// When the button is clicked, run this code
button.addEventListener("click", () => {
  clicks = clicks + 1;
  message.textContent = "You clicked " + clicks + " times.";
});