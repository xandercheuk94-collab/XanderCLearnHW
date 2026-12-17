// Pure simulation rules. Rendering and experiment state live in separate modules.
import { createQuantitativeTraits, inheritQuantitativeTraits, snapshotQuantitative } from './quantitative.js';

export const POPULATION_SIZE = 24;
export const TRAITS = Object.freeze([
  { key: 'shell', label: 'Shell color', dominant: 'G', recessive: 'g', expressed: 'Moss', hidden: 'Amber' },
  { key: 'pattern', label: 'Markings', dominant: 'S', recessive: 's', expressed: 'Spotted', hidden: 'Plain' },
  { key: 'antennae', label: 'Antennae', dominant: 'L', recessive: 'l', expressed: 'Long', hidden: 'Short' },
]);

export function isDominant(beetle, trait) {
  return beetle.genes[trait.key].includes(trait.dominant);
}
export function phenotype(beetle, trait) {
  return isDominant(beetle, trait) ? trait.expressed : trait.hidden;
}
export function genotype(pair) {
  return [...pair].sort().join('');
}
export function createFounders(rng = Math.random, size = POPULATION_SIZE) {
  return Array.from({ length: size }, (_, i) => ({
    id: `0-${i + 1}`, generation: 0, number: i + 1, parents: [],
    genes: Object.fromEntries(TRAITS.map(t => [t.key,
      Array.from({ length: 2 }, () => rng() < 0.5 ? t.dominant : t.recessive),
    ])),
    quantitative: createQuantitativeTraits(rng),
  }));
}
// Each child gets one independently sampled allele per locus from each parent.
// The array order records parent A's contribution followed by parent B's.
export function cross(a, b, generation, number, rng = Math.random) {
  return {
    id: `${generation}-${number}`, generation, number,
    parents: [a, b].map(p => ({ id: p.id, generation: p.generation, number: p.number,
      genes: Object.fromEntries(TRAITS.map(t => [t.key, [...p.genes[t.key]]])),
      quantitative: snapshotQuantitative(p),
    })),
    genes: Object.fromEntries(TRAITS.map(t => [t.key,
      [a.genes[t.key][rng() < 0.5 ? 0 : 1], b.genes[t.key][rng() < 0.5 ? 0 : 1]],
    ])),
    quantitative: inheritQuantitativeTraits(a, b, rng),
  };
}
export function breedGeneration(population, selectedIds, rng = Math.random) {
  const selected = new Set(selectedIds);
  const pool = population.filter(b => selected.has(b.id));
  if (pool.length < 2) throw new Error('Select at least two different beetles.');
  const generation = population[0].generation + 1;
  return Array.from({ length: population.length }, (_, i) => {
    const a = Math.floor(rng() * pool.length);
    // Draw from the remaining parents without rejection or self-pairing.
    const offset = Math.floor(rng() * (pool.length - 1));
    const b = offset >= a ? offset + 1 : offset;
    return cross(pool[a], pool[b], generation, i + 1, rng);
  });
}
export function summarize(population) {
  return TRAITS.map(t => {
    const dominantCount = population.filter(b => isDominant(b, t)).length;
    const dominantCopies = population.reduce((n, b) => n + b.genes[t.key].filter(a => a === t.dominant).length, 0);
    return { ...t, dominantCount, recessiveCount: population.length - dominantCount,
      dominantCopies, recessiveCopies: population.length * 2 - dominantCopies,
      frequency: population.length ? dominantCopies / (population.length * 2) : 0,
    };
  });
}
export function resurfacedTraits(population) {
  return TRAITS.filter(t => population.some(b => b.parents.length === 2 &&
    !isDominant(b, t) && b.parents.every(p => isDominant(p, t))));
}
