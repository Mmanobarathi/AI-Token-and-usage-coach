// AI Footprint Coach: count tokens in ChatGPT messages
console.log("AI Footprint Coach: running on", location.hostname);

// The tokenizer library gives us this object
const tokenizer = GPTTokenizer_o200k_base;

let lastSignature = "";

// Remove hidden screen-reader labels like "You said:" and "ChatGPT said:"
function cleanText(text) {
  return text
    .replace(/^\s*(You said:|ChatGPT said:)\s*/i, "")
    .trim();
}

function readMessages() {
  const messages = document.querySelectorAll("[data-transcript-key]");
  if (messages.length === 0) return;

  // Only re-count when the number of messages OR the last message's length changes
  const lastText = messages[messages.length - 1].innerText;
  const signature = messages.length + ":" + lastText.length;
  if (signature === lastSignature) return;
  lastSignature = signature;

  const rows = [];
  let conversationSoFar = 0; // tokens of everything before the current message

  messages.forEach((msg, index) => {
    const key = msg.getAttribute("data-transcript-key");
    const role = key.startsWith("user") ? "user" : "assistant";
    const text = cleanText(msg.innerText);
    const tokens = tokenizer.countTokens(text);

    // For a reply, the model READ everything before it (input)
    // and WROTE the reply itself (output)
    const inputTokens = role === "assistant" ? conversationSoFar : 0;
    const outputTokens = role === "assistant" ? tokens : 0;

    rows.push({
      nr: index + 1,
      role: role,
      words: text === "" ? 0 : text.split(/\s+/).length,
      tokens: tokens,
      inputTokens: inputTokens,
      outputTokens: outputTokens,
      preview: text.slice(0, 40)
    });

    conversationSoFar += tokens;
  });

  console.log("AI Footprint Coach: " + messages.length + " messages, " + conversationSoFar + " tokens in this chat");
  console.table(rows);
}

setInterval(readMessages, 2000);