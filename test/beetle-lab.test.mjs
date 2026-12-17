import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAITS, createFounders, cross, breedGeneration, summarize, genotype, resurfacedTraits } from '../public/static/evo-eco/widgets/beetle-lab/model.js';
import { createQuantitativeTraits } from '../public/static/evo-eco/widgets/beetle-lab/quantitative.js';

function rng(seed = 2718) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function parent(id, type) {
  return { id, number: Number(id.slice(-1)), generation: 0, parents: [],
    genes: Object.fromEntries(TRAITS.map(t => [t.key, type === 'carrier' ? [t.dominant, t.recessive] : Array(2).fill(type === 'dominant' ? t.dominant : t.recessive)])),
    quantitative: createQuantitativeTraits(rng(1)),
  };
}
test('founders have unique identities, valid diploid genes, and varied appearances', () => {
  const population = createFounders(rng());
  assert.equal(population.length, 24);
  assert.equal(new Set(population.map(b => b.id)).size, 24);
  for (const b of population) for (const t of TRAITS) {
    assert.equal(b.genes[t.key].length, 2);
    assert.ok(b.genes[t.key].every(a => [t.dominant, t.recessive].includes(a)));
  }
  for (const t of summarize(population)) {
    assert.ok(t.dominantCount > 0 && t.recessiveCount > 0);
    assert.equal(t.dominantCopies + t.recessiveCopies, 48);
  }
});
test('homozygous opposite parents produce carriers at every locus', () => {
  const child = cross(parent('0-1', 'dominant'), parent('0-2', 'recessive'), 1, 1, rng());
  assert.deepEqual(TRAITS.map(t => genotype(child.genes[t.key])), ['Gg', 'Ss', 'Ll']);
  assert.equal(resurfacedTraits([child]).length, 0);
});
test('carrier crosses approximate 1:2:1 genotypes and 3:1 phenotypes without forced ratios', () => {
  const random = rng();
  const a = parent('0-1', 'carrier'), b = parent('0-2', 'carrier');
  const brood = Array.from({ length: 20000 }, (_, i) => cross(a, b, 1, i + 1, random));
  for (const t of TRAITS) {
    const counts = [t.dominant.repeat(2), t.dominant + t.recessive, t.recessive.repeat(2)].map(g => brood.filter(b => genotype(b.genes[t.key]) === g).length / brood.length);
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(counts[i] - [0.25, 0.5, 0.25][i]) < .015);
  }
  assert.equal(resurfacedTraits(brood).length, 3);
  const jointRecessive = brood.filter(b => b.genes.shell.every(a => a === 'g') && b.genes.pattern.every(a => a === 's')).length / brood.length;
  assert.ok(Math.abs(jointRecessive - 1 / 16) < .01, 'independent loci');
});
test('offspring inherit only selected parents, with distinct pairings and accurate copy origins', () => {
  const population = createFounders(rng());
  const before = structuredClone(population);
  const pool = [population[2].id, population[7].id, population[12].id];
  const offspring = breedGeneration(population, pool, rng(42));
  assert.equal(offspring.length, 24);
  assert.equal(new Set(offspring.map(b => b.id)).size, 24);
  for (const child of offspring) {
    assert.equal(child.generation, 1);
    assert.notEqual(child.parents[0].id, child.parents[1].id);
    for (let i = 0; i < 2; i++) {
      assert.ok(pool.includes(child.parents[i].id));
      for (const t of TRAITS) assert.ok(child.parents[i].genes[t.key].includes(child.genes[t.key][i]));
    }
  }
  assert.deepEqual(population, before, 'breeding does not mutate the previous population');
});
test('distinct parents are sampled equally from the breeding pool', () => {
  const pool = [1,2,3,4].map(i => parent(`0-${i}`, 'carrier'));
  const random = rng(63);
  const counts = Object.fromEntries(pool.map(p => [p.id, 0]));
  for (let i = 0; i < 1000; i++) for (const b of breedGeneration(pool, pool.map(p => p.id), random)) {
    for (const p of b.parents) counts[p.id]++;
  }
  for (const count of Object.values(counts)) assert.ok(Math.abs(count / 8000 - .25) < .02);
});
test('selection can fix traits: absent alleles never spontaneously reappear', () => {
  let population = Array.from({ length: 24 }, (_, i) => parent(`0-${i+1}`, 'dominant'));
  const random = rng();
  for (let generation = 1; generation <= 10; generation++) {
    population = breedGeneration(population, population.map(b => b.id), random);
    assert.equal(population[0].generation, generation);
    for (const t of summarize(population)) {
      assert.equal(t.frequency, 1);
      assert.equal(t.dominantCount, 24);
      assert.equal(t.recessiveCopies, 0);
    }
  }
});
test('one parent or duplicate IDs cannot enable self-pairing', () => {
  const population = createFounders(rng());
  assert.throws(() => breedGeneration(population, []));
  assert.throws(() => breedGeneration(population, [population[0].id]));
  assert.throws(() => breedGeneration(population, [population[0].id, population[0].id]));
});
test('allele frequencies count copies, not dominant-looking individuals', () => {
  const summary = summarize([parent('0-1', 'dominant'), parent('0-2', 'carrier'), parent('0-3', 'recessive')]);
  for (const t of summary) {
    assert.equal(t.dominantCount, 2);
    assert.equal(t.recessiveCount, 1);
    assert.equal(t.frequency, .5);
    assert.equal(t.dominantCopies, 3);
  }
});
