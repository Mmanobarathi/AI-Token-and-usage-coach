// AI Footprint Coach: count tokens, show a footprint badge and a coach tip under each ChatGPT reply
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
function showBadge(msg, textLength, inputTokens, outputTokens, tip) {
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

  // Everyday comparison: appears when the mouse is over the badge
  badge.title = getComparison(result.wh, result.mlWater);

  // Second line: the coach tip, only if there is one
  if (tip) {
    const tipLine = document.createElement("div");
    tipLine.className = "afc-tip";
    tipLine.style.cssText = "margin-top:4px; color:#7a4f01;";
    tipLine.textContent = tip;
    badge.appendChild(tipLine);
  }

  console.log("AI Footprint Coach: reply finished", { inputTokens, outputTokens, result, tip });
}

function checkMessages() {
  const messages = document.querySelectorAll("[data-transcript-key]");
  let conversationSoFar = 0;
  let previousInputTokens = 0; // what the AI read for the previous reply
  let userText = "";           // your latest message
  let userTokens = 0;

  messages.forEach((msg) => {
    const key = msg.getAttribute("data-transcript-key");
    const role = key.startsWith("user") ? "user" : "assistant";
    const text = cleanText(msg.innerText);
    const tokens = countTokensCached(key, text);

    // Remember your message, the coach needs it for the next reply
    if (role === "user") {
      userText = text;
      userTokens = tokens;
    }

    if (role === "assistant") {
      // A reply is "finished" when its length did not change since the last check
      const finished = text.length > 0 && lastLengths[key] === text.length;
      lastLengths[key] = text.length;

      if (finished) {
        const tip = getTip({
          userText: userText,
          userTokens: userTokens,
          inputTokens: conversationSoFar,
          previousInputTokens: previousInputTokens,
          outputTokens: tokens
        });
        showBadge(msg, text.length, conversationSoFar, tokens, tip);
      }
      previousInputTokens = conversationSoFar;
    }

    conversationSoFar += tokens;
  });
}

setInterval(checkMessages, 2000);