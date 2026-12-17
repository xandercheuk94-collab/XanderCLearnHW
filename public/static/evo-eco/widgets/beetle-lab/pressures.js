import { QUANTITATIVE_TRAITS, measureTrait } from './quantitative.js';

// Deliberately simplified fictional season, not empirical mortality estimates.
// Thresholds never depend on the player's selection target or generation.
export function resourceBudget(beetle) {
  const values = Object.fromEntries(QUANTITATIVE_TRAITS.map(t => [t.key, measureTrait(beetle, t).observed]));
  // Fictional maintenance + locomotion costs, applied identically to all beetles.
  const demand = 1 + .08 * Math.max(0, values.speed - 8) + .10 * Math.max(0, values.size - 9);
  return { ...values, demand, feedingMargin: values.efficiency / demand };
}
export function assessSeason(population, conditions) {
  const results = population.map(beetle => {
    const values = resourceBudget(beetle);
    const failures = [];
    if (conditions.temperature < values.cold) failures.push(`Too cold: ${conditions.temperature.toFixed(2)} °C is below this beetle’s ${values.cold.toFixed(2)} °C minimum; cannot forage or breed`);
    if (conditions.temperature > values.heat) failures.push(`Too hot: ${conditions.temperature.toFixed(2)} °C is above this beetle’s ${values.heat.toFixed(2)} °C maximum; cannot forage or breed`);
    if (conditions.enabled) {
      if (values.feedingMargin < conditions.food) failures.push(`Food shortage: feeding margin ${values.feedingMargin.toFixed(2)} is below ${conditions.food.toFixed(2)}; speed and body size raise food demand`);
      if (values.resistance < conditions.pathogen) failures.push('Mold outbreak: resistance below seasonal requirement');
      if (values.speed < conditions.predators) failures.push('Predator pressure: speed below seasonal requirement');
    }
    return { id: beetle.id, survives: failures.length === 0, failures, ...values };
  });
  return { results, survivors: results.filter(r => r.survives).map(r => r.id) };
}
