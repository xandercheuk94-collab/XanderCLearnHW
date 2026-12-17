// Fictional quantitative parameters, not estimates for a real beetle species.
export const QUANTITATIVE_TRAITS = Object.freeze([
  { key: 'speed', label: 'Speed', unit: 'mm/s', baseline: 5, environmentRange: .9, direction: 1,
    description: 'Movement speed in a standard assay.' },
  { key: 'size', label: 'Body size', unit: 'mm', baseline: 8, environmentRange: 3, direction: 1,
    description: 'Adult body length. The inherited component represents growth potential in average developmental conditions, not growth rate or fitness.' },
  { key: 'efficiency', label: 'Energy efficiency', unit: 'index', baseline: 8, environmentRange: .6, direction: 1,
    description: 'Relative movement per unit of energy in a standard assay; higher means more efficient. Not an energy reserve or an overall score.' },
  { key: 'resistance', label: 'Disease resistance', unit: 'index', baseline: 5, environmentRange: .7, direction: 1,
    description: 'Relative resistance to one fictional mold pathogen; higher means more resistant. Not a survival probability or immunity to all disease.' },
  { key: 'heat', label: 'Heat tolerance', unit: '°C', baseline: 34, environmentRange: .6, direction: 1,
    description: 'Upper temperature threshold for standard activity; higher means more heat tolerant. Not a lethal temperature.' },
  { key: 'cold', label: 'Cold tolerance', unit: '°C', baseline: 14, environmentRange: .6, direction: -1,
    description: 'Lower temperature threshold for standard activity; lower means more cold tolerant. Not a lethal temperature.' },
].map(t => Object.freeze(t)));

// One physical locus is stored and inherited ONCE, even when its effect vector
// influences several traits. 0/1 identify variants with no dominance. Effects
// are relative to variant 0, per copy of variant 1. Signs are numerical changes,
// not universal benefits/costs (a lower cold threshold extends cold tolerance).
const locus = (id, label, effects) => Object.freeze({ id, label, effects: Object.freeze(effects) });
export const QUANTITATIVE_LOCI = Object.freeze([
  locus('V1', 'Activity allocation I', { speed: .9, efficiency: -.65 }),
  locus('V2', 'Activity allocation II', { speed: .7, efficiency: -.5 }),
  ...[.6,.5,.4,.35,.3,.25].map((effect,i) => locus(`V${i+3}`, 'Locomotion-specific effect', { speed: effect })),
  ...[.7,.6,.5,.45,.4,.35,.3,.2].map((effect,i) => locus(`B${i+1}`, 'Growth-specific effect', { size: effect })),
  locus('E1', 'Movement economy', { efficiency: .65, speed: .15 }),
  ...[.55,.4,.3].map((effect,i) => locus(`E${i+2}`, 'Efficiency-specific effect', { efficiency: effect })),
  locus('I1', 'Defense allocation I', { resistance: .9, size: -.55 }),
  locus('I2', 'Defense allocation II', { resistance: .75, size: -.45 }),
  locus('I3', 'Protective maintenance', { resistance: .55, heat: .2 }),
  locus('I4', 'Pathogen-specific effect', { resistance: .4 }),
  locus('H1', 'Thermal specialization I', { heat: 1.1, cold: .7 }),
  locus('H2', 'Thermal specialization II', { heat: .8, cold: .45 }),
  locus('H3', 'Heat-specific effect', { heat: .65 }),
  locus('H4', 'Heat-specific effect', { heat: .45 }),
  locus('C1', 'Cold specialization', { cold: -.9, heat: -.55 }),
  ...[-.7,-.6,-.45].map((effect,i) => locus(`C${i+2}`, 'Cold-specific effect', { cold: effect })),
  locus('R1', 'General protective maintenance', { heat: .35, cold: -.3, resistance: .2 }),
]);
export function lociForTrait(trait) {
  return QUANTITATIVE_LOCI.filter(l => Object.hasOwn(l.effects, trait.key));
}
export function isSharedLocus(locus) {
  return Object.keys(locus.effects).length > 1;
}

// Fixed individual developmental effects, not inherited. Symmetric bounded
// draws: E has mean 0, SD R/3, support [-R,R]. No clipping or selection feedback.
function sampleEnvironment(trait, rng) {
  return ((rng() + rng() + rng()) / 1.5 - 1) * trait.environmentRange;
}
function createEnvironment(rng) {
  return Object.fromEntries(QUANTITATIVE_TRAITS.map(t => [t.key, sampleEnvironment(t,rng)]));
}
export function createQuantitativeTraits(rng = Math.random) {
  return {
    loci: Object.fromEntries(QUANTITATIVE_LOCI.map(l => [l.id, [rng() < .5 ? 0 : 1, rng() < .5 ? 0 : 1]])),
    environment: createEnvironment(rng),
  };
}
export function inheritQuantitativeTraits(a, b, rng = Math.random) {
  return {
    loci: Object.fromEntries(QUANTITATIVE_LOCI.map(l => [l.id, [
      a.quantitative.loci[l.id][rng() < .5 ? 0 : 1],
      b.quantitative.loci[l.id][rng() < .5 ? 0 : 1],
    ]])),
    environment: createEnvironment(rng),
  };
}
export function snapshotQuantitative(beetle) {
  return { loci: Object.fromEntries(QUANTITATIVE_LOCI.map(l => [l.id, [...beetle.quantitative.loci[l.id]]])) };
}
export function measureTrait(beetle, trait) {
  const inheritedEffect = lociForTrait(trait).reduce((sum,l) => {
    const [a,b] = beetle.quantitative.loci[l.id];
    return sum + (a+b) * l.effects[trait.key];
  },0);
  const geneticValue = trait.baseline + inheritedEffect;
  const environmentalEffect = beetle.quantitative.environment[trait.key];
  return { inheritedEffect, geneticValue, environmentalEffect, observed: geneticValue + environmentalEffect };
}
export function summarizeQuantitative(population) {
  return QUANTITATIVE_TRAITS.map(t => {
    const values = population.map(b => measureTrait(b,t));
    const mean = key => values.length ? values.reduce((sum,v) => sum + v[key],0) / values.length : 0;
    return { ...t, meanObserved: mean('observed'), meanGenetic: mean('geneticValue'), meanEnvironment: mean('environmentalEffect'),
      minObserved: values.length ? Math.min(...values.map(v=>v.observed)) : 0,
      maxObserved: values.length ? Math.max(...values.map(v=>v.observed)) : 0,
    };
  });
}
