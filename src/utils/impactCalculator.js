export const IMPACT_FACTORS = {
  co2PerKg: 2.5,
  mealsPerKg: 2.8,
  waterPerKg: 4600,
  moneyPerKg: 85,
  treesPerKgCo2: 0.045,
};

export function calculateImpact(kg) {
  if (typeof kg !== "number" || isNaN(kg) || kg < 0) {
    return {
      co2Saved: 0,
      mealsProvided: 0,
      waterSaved: 0,
      moneySaved: 0,
      treesEquivalent: 0,
    };
  }

  const co2Saved = parseFloat(
    (kg * IMPACT_FACTORS.co2PerKg).toFixed(1)
  );
  const mealsProvided = Math.round(kg * IMPACT_FACTORS.mealsPerKg);
  const waterSaved = Math.round(kg * IMPACT_FACTORS.waterPerKg);
  const moneySaved = Math.round(kg * IMPACT_FACTORS.moneyPerKg);
  const treesEquivalent = parseFloat(
    (kg * IMPACT_FACTORS.co2PerKg * IMPACT_FACTORS.treesPerKgCo2).toFixed(2)
  );

  return {
    co2Saved,
    mealsProvided,
    waterSaved,
    moneySaved,
    treesEquivalent,
  };
}
