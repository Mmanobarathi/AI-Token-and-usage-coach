// AI Footprint Coach: choose one short tip, or no tip at all

// The limits. Change these numbers to make the coach stricter or more relaxed.
const LIMITS = {
  longChatStep: 3000,     // tip each time the chat grows by another 3,000 tokens
  longPromptTokens: 2000, // a very long message, for example a pasted document
  simpleMaxWords: 12,     // a simple question is short...
  simpleMinOutput: 150,   // ...so more than 150 tokens is a long answer for it
  shortMaxWords: 15,
  longOutput: 600
};

// Does the message start like a simple question? (English and German)
const SIMPLE_START =
  /^(what is|what's|who|when|where|which|capital of|define|was ist|wer|wann|wo|welche[rs]?)\s/i;

function countWords(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

// Checks the rules from top to bottom and returns the first tip that fits
function getTip(info) {
  const words = countWords(info.userText);

  // Rule 1: the user pasted a very long text
  if (info.userTokens > LIMITS.longPromptTokens) {
    return "📄 Your long text is read again with every new message. Start a new chat when this task is done.";
  }

  // Rule 2: the chat has just passed 3,000, 6,000, 9,000 ... tokens
  const stepNow = Math.floor(info.inputTokens / LIMITS.longChatStep);
  const stepBefore = Math.floor(info.previousInputTokens / LIMITS.longChatStep);
  if (stepNow > stepBefore) {
    return "💡 This chat is long: the AI read " + info.inputTokens +
      " tokens before this reply. Start a new chat for a new topic.";
  }

  // Rule 3: simple question, but a long answer
  if (words > 0 && words <= LIMITS.simpleMaxWords &&
      SIMPLE_START.test(info.userText.trim()) &&
      info.outputTokens > LIMITS.simpleMinOutput) {
    return "🔎 Simple question? Add \"answer in one sentence\" to get a shorter reply.";
  }

  // Rule 4: short message, very long answer
  if (words > 0 && words < LIMITS.shortMaxWords && info.outputTokens > LIMITS.longOutput) {
    return "✂️ Need less? Say how long the answer should be, for example \"in 5 bullet points\".";
  }

  // Nothing to improve: no tip
  return "";
}

// Everyday comparison, shown when the mouse is over the badge
function getComparison(wh, mlWater) {
  const ledSeconds = Math.round(wh / 10 * 3600); // a 10 watt LED bulb
  const drops = Math.round(mlWater / 0.05);      // one drop is about 0.05 mL
  return "About the same as a 10 W LED bulb for " + ledSeconds +
    " seconds, and " + drops + " drops of water";
}
