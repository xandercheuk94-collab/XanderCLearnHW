import test from 'node:test';
import assert from 'node:assert/strict';
import { createFounders, breedGeneration } from '../public/static/evo-eco/widgets/beetle-lab/model.js';
import { QUANTITATIVE_TRAITS, measureTrait } from '../public/static/evo-eco/widgets/beetle-lab/quantitative.js';
import { assessSeason, resourceBudget } from '../public/static/evo-eco/widgets/beetle-lab/pressures.js';

const mild = { enabled: true, temperature: 24, food: 0, pathogen: 0, predators: 0 };
test('extra pressures can be disabled but temperature always applies', () => {
  const p = createFounders();
  assert.equal(assessSeason(p, mild).survivors.length, 24);
  assert.equal(assessSeason(p, { ...mild, enabled: false, food: 100 }).survivors.length, 24);
  assert.equal(assessSeason(p, { ...mild, enabled: false, temperature: 0 }).survivors.length, 0);
  assert.equal(assessSeason(p, { ...mild, enabled: false, temperature: 45 }).survivors.length, 0);
});
test('each independent external pressure can prevent seasonal survival', () => {
  const p = createFounders();
  for (const patch of [{ temperature: 0 }, { temperature: 45 }, { food: 100 }, { pathogen: 100 }, { predators: 100 }]) {
    const result = assessSeason(p, { ...mild, ...patch });
    assert.equal(result.survivors.length, 0);
    assert.ok(result.results.every(r => r.failures.length === 1));
  }
});
test('threshold boundaries are inclusive and multiple failed requirements are explained', () => {
  const [b] = createFounders();
  const v = Object.fromEntries(QUANTITATIVE_TRAITS.map(t => [t.key, measureTrait(b,t).observed]));
  const boundary = { enabled: true, temperature: v.cold, food: resourceBudget(b).feedingMargin, pathogen: v.resistance, predators: v.speed };
  assert.equal(assessSeason([b], boundary).survivors.length, 1);
  assert.equal(assessSeason([b], { ...boundary, temperature: v.heat }).survivors.length, 1);
  const result = assessSeason([b], { ...boundary, food: boundary.food + .01, predators: v.speed + .01 });
  assert.equal(result.results[0].failures.length, 2);
});
test('assessment is repeatable, does not mutate beetles, and exposes the speed-efficiency trade-off', () => {
  const p = createFounders();
  const a = structuredClone(p[0]);
  const b = structuredClone(a);
  a.id = 'slow'; b.id = 'fast';
  for (const key of ['V1', 'V2']) { a.quantitative.loci[key] = [0,0]; b.quantitative.loci[key] = [1,1]; }
  const speed = QUANTITATIVE_TRAITS.find(t => t.key === 'speed');
  assert.ok(measureTrait(b,speed).observed > measureTrait(a,speed).observed);
  const food = (resourceBudget(a).feedingMargin + resourceBudget(b).feedingMargin) / 2;
  const before = JSON.stringify([a,b]);
  const result = assessSeason([a,b], { ...mild, food });
  assert.deepEqual(result.survivors, ['slow']);
  assert.deepEqual(result, assessSeason([a,b], { ...mild, food }));
  assert.equal(JSON.stringify([a,b]), before);
});
test('repeated speed and size selection raises food demand and vulnerability without target-triggered penalties', () => {
  const rng = initial => { let seed = initial; return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296); };
  const mean = values => values.reduce((sum,value) => sum + value,0) / values.length;
  for (const target of ['speed', 'size']) {
    const demandChanges = [], marginChanges = [], survivalChanges = [];
    for (let replicate=1; replicate<=24; replicate++) {
      const random = rng(replicate * 731);
      let population = createFounders(random);
      const before = population.map(resourceBudget);
      const food = [...before].sort((a,b) => a.feedingMargin - b.feedingMargin)[3].feedingMargin;
      const initialSurvivors = assessSeason(population, { ...mild, food }).survivors.length;
      for (let generation=0; generation<8; generation++) {
        const best = [...population].sort((a,b) => resourceBudget(b)[target] - resourceBudget(a)[target]).slice(0,6);
        population = breedGeneration(population, best.map(b => b.id), random);
      }
      const after = population.map(resourceBudget);
      demandChanges.push(mean(after.map(b => b.demand)) - mean(before.map(b => b.demand)));
      marginChanges.push(mean(after.map(b => b.feedingMargin)) - mean(before.map(b => b.feedingMargin)));
      survivalChanges.push(assessSeason(population, { ...mild, food }).survivors.length - initialSurvivors);
    }
    assert.ok(mean(demandChanges) > .15, `${target}: food demand increases`);
    assert.ok(mean(marginChanges) < -.4, `${target}: feeding margin declines`);
    assert.ok(mean(survivalChanges) < -3, `${target}: fewer survive the same food scarcity`);
  }
});
test('size and speed impose resource costs even with unchanged efficiency', () => {
  const [a] = createFounders();
  const b = structuredClone(a);
  for (const key of ['V3', 'V4', 'B1', 'B2']) { a.quantitative.loci[key] = [0,0]; b.quantitative.loci[key] = [1,1]; }
  const low = resourceBudget(a), high = resourceBudget(b);
  assert.equal(low.efficiency, high.efficiency);
  assert.ok(high.speed > low.speed && high.size > low.size);
  assert.ok(high.demand > low.demand && high.feedingMargin < low.feedingMargin);
  const food = (high.feedingMargin + low.feedingMargin) / 2;
  a.id = 'affordable'; b.id = 'costly';
  assert.deepEqual(assessSeason([a,b], { ...mild, food }).survivors, ['affordable']);
});
test('individual cold and hot boundaries reject values just outside the interval', () => {
  const [b] = createFounders();
  const values = resourceBudget(b);
  for (const enabled of [true,false]) {
    for (const temperature of [values.cold - .0001, values.heat + .0001]) {
      const result = assessSeason([b], { ...mild, enabled, temperature });
      assert.equal(result.survivors.length, 0);
      assert.match(result.results[0].failures[0], /Too cold|Too hot/);
    }
  }
});
