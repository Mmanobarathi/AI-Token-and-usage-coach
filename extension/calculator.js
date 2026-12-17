// AI Footprint Coach: turn tokens into energy, CO2 and water
// Middle estimate. Sources are listed in the project plan.
const FACTORS = {
  whPer1000OutputTokens: 0.96, // energy to WRITE 1,000 tokens
  whPer1000InputTokens: 0.32,  // energy to READ 1,000 tokens
  overhead: 0.10,              // +10% for cooling and other data-centre needs
  gramsCo2PerKwh: 344,         // German electricity mix 2025 (Umweltbundesamt), example value
  mlWaterPerWh: 1.08           // Google: 0.26 mL of water per 0.24 Wh
};

function estimateFootprint(inputTokens, outputTokens) {
  const wh =
    (inputTokens / 1000 * FACTORS.whPer1000InputTokens +
     outputTokens / 1000 * FACTORS.whPer1000OutputTokens) *
    (1 + FACTORS.overhead);

  const gramsCo2 = wh / 1000 * FACTORS.gramsCo2PerKwh; // Wh -> kWh, then x grams per kWh
  const mlWater = wh * FACTORS.mlWaterPerWh;

  return { wh: wh, gramsCo2: gramsCo2, mlWater: mlWater };
}