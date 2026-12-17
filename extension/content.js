// AI Footprint Coach: read ChatGPT messages
console.log("AI Footprint Coach: running on", location.hostname);

let lastCount = 0;

function readMessages() {
  // ChatGPT marks each message with data-transcript-key,
  // e.g. "user-message-4x0ra0-0" or "assistant-message-0"
  const messages = document.querySelectorAll("[data-transcript-key]");

  if (messages.length === lastCount) {
    return;
  }
  lastCount = messages.length;

  console.log("AI Footprint Coach: found " + messages.length + " messages");

  messages.forEach((msg, index) => {
    const key = msg.getAttribute("data-transcript-key");
    const role = key.startsWith("user") ? "user" : "assistant";
    const text = msg.innerText.trim();
    const words = text === "" ? 0 : text.split(/\s+/).length;

    console.log(
      (index + 1) + ". " + role + " | " + words + " words | " + text.slice(0, 60)
    );
  });
}

setInterval(readMessages, 2000);