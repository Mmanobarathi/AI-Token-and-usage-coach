// AI Footprint Coach: count tokens and show a footprint badge under each ChatGPT reply
console.log("AI Footprint Coach: running on", location.hostname);

const tokenizer = GPTTokenizer_o200k_base;

// Memory between checks
const tokenCache = {};   // message key -> { length, tokens }
const lastLengths = {};  // message key -> text length at the last check

// Remove hidden screen-reader labels like "You said:" and "ChatGPT said:"
function cleanText(text) {
  return text.replace(/^\s*(You said:|ChatGPT said:)\s*/i, "").trim();
}

// Count tokens, but only again if the text has changed (saves work in long chats)
function countTokensCached(key, text) {
  const cached = tokenCache[key];
  if (cached && cached.length === text.length) {
    return cached.tokens;
  }
  const tokens = tokenizer.countTokens(text);
  tokenCache[key] = { length: text.length, tokens: tokens };
  return tokens;
}

// Create the badge, or update it if the reply has changed
function showBadge(msg, textLength, inputTokens, outputTokens) {
  let badge = msg.nextElementSibling;
  if (!badge || !badge.classList.contains("afc-badge")) {
    badge = document.createElement("div");
    badge.className = "afc-badge";
    badge.style.cssText =
      "margin:6px 0 12px; padding:4px 10px; border-radius:10px; display:inline-block;" +
      "font-size:12px; font-family:Arial, sans-serif; background:#e8f5e9; color:#1b5e20;";
    msg.insertAdjacentElement("afterend", badge);
  }

  // Already up to date? Then do nothing
  if (badge.dataset.length === String(textLength)) return;
  badge.dataset.length = String(textLength);

  const result = estimateFootprint(inputTokens, outputTokens);
  badge.textContent =
    "⚡ " + result.wh.toFixed(2) + " Wh  ·  " +
    "🌍 " + result.gramsCo2.toFixed(2) + " g CO₂  ·  " +
    "💧 " + result.mlWater.toFixed(2) + " mL  ·  " +
    inputTokens + " read / " + outputTokens + " written tokens";

  console.log("AI Footprint Coach: reply finished", { inputTokens, outputTokens, result });
}

function checkMessages() {
  const messages = document.querySelectorAll("[data-transcript-key]");
  let conversationSoFar = 0;

  messages.forEach((msg) => {
    const key = msg.getAttribute("data-transcript-key");
    const role = key.startsWith("user") ? "user" : "assistant";
    const text = cleanText(msg.innerText);
    const tokens = countTokensCached(key, text);

    if (role === "assistant") {
      // A reply is "finished" when its length did not change since the last check
      const finished = text.length > 0 && lastLengths[key] === text.length;
      lastLengths[key] = text.length;

      if (finished) {
        showBadge(msg, text.length, conversationSoFar, tokens);
      }
    }

    conversationSoFar += tokens;
  });
}

setInterval(checkMessages, 2000);