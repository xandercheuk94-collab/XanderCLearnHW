import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFounders, cross, breedGeneration } from '../public/static/evo-eco/widgets/beetle-lab/model.js';
import { QUANTITATIVE_TRAITS, QUANTITATIVE_LOCI, measureTrait, summarizeQuantitative } from '../public/static/evo-eco/widgets/beetle-lab/quantitative.js';

function rng(seed = 117) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
const mean = xs => xs.reduce((a,b) => a+b, 0) / xs.length;
const variance = xs => { const m=mean(xs); return mean(xs.map(x => (x-m)**2)); };
function fixture(id, pair, env = 0) {
  const b = createFounders(rng(Number(id.slice(-1))))[0];
  b.id = id;
  b.quantitative = {
    loci: Object.fromEntries(QUANTITATIVE_LOCI.map(l => [l.id, [...pair]])),
    environment: Object.fromEntries(QUANTITATIVE_TRAITS.map(t => [t.key, env])),
  };
  return b;
}

test('founders carry two valid variants at each unique locus, with bounded developmental effects', () => {
  const beetles = createFounders(rng());
  assert.equal(new Set(QUANTITATIVE_LOCI.map(l=>l.id)).size, QUANTITATIVE_LOCI.length);
  for (const b of beetles) {
    assert.equal(Object.keys(b.quantitative.loci).length, 33);
    assert.ok(Object.values(b.quantitative.loci).every(pair => pair.length === 2 && pair.every(a => [0,1].includes(a))));
    for (const t of QUANTITATIVE_TRAITS) {
      assert.ok(Math.abs(b.quantitative.environment[t.key]) <= t.environmentRange);
      const m=measureTrait(b,t);
      assert.equal(m.observed, m.geneticValue + m.environmentalEffect);
      assert.ok(m.observed > 0);
    }
  }
});
test('opposite homozygous genomes produce heterozygotes and exactly intermediate inherited values', () => {
  const low = fixture('0-1', [0,0]);
  const high = fixture('0-2', [1,1]);
  const child = cross(low, high, 1, 1, rng());
  for (const t of QUANTITATIVE_TRAITS) {
    assert.ok(Object.values(child.quantitative.loci).every(pair => pair[0] === 0 && pair[1] === 1));
    assert.ok(Math.abs(measureTrait(child, t).geneticValue - (measureTrait(low, t).geneticValue + measureTrait(high, t).geneticValue)/2) < 1e-10);
  }
});
test('offspring inherit valid variants from each selected parent and retain detached genotype snapshots', () => {
  const parents = createFounders(rng());
  const previous = structuredClone(parents);
  const children = breedGeneration(parents, [parents[0].id, parents[1].id], rng(28));
  assert.deepEqual(parents, previous);
  for (const child of children) for (const l of QUANTITATIVE_LOCI) {
    const pair=child.quantitative.loci[l.id];
    assert.ok(child.parents[0].quantitative.loci[l.id].includes(pair[0]));
    assert.ok(child.parents[1].quantitative.loci[l.id].includes(pair[1]));
  }
  const snapshot = structuredClone(children[0].parents[0].quantitative);
  parents.find(b => b.id === children[0].parents[0].id).quantitative.loci.V1[0] = 9;
  assert.deepEqual(children[0].parents[0].quantitative, snapshot);
});
test('heterozygous loci segregate 1:2:1 while the multilocus trait has many numerical values', () => {
  const a = fixture('0-1', [0,1]), b = fixture('0-2', [0,1]);
  const random = rng(935);
  const brood = Array.from({length:6000}, (_,i) => cross(a,b,1,i+1,random));
  for (const t of QUANTITATIVE_TRAITS) {
    for (const l of QUANTITATIVE_LOCI) {
      const counts = [0,0,0];
      for (const child of brood) counts[child.quantitative.loci[l.id].reduce((a,b)=>a+b)]++;
      for(let i=0;i<3;i++) assert.ok(Math.abs(counts[i]/brood.length - [.25,.5,.25][i]) < .025);
    }
    const inherited = brood.map(b => measureTrait(b,t).geneticValue);
    assert.ok(new Set(inherited.map(v => v.toFixed(3))).size > 30);
    assert.ok(Math.abs(mean(inherited) - measureTrait(a,t).geneticValue) < .07);
  }
});
test('the reference and every variant contribution are additive, with no dominance or phenotype clipping', () => {
  for (const t of QUANTITATIVE_TRAITS) {
    const b = fixture('0-1', [0,0]);
    assert.equal(measureTrait(b,t).geneticValue, t.baseline);
    for(const l of QUANTITATIVE_LOCI) {
      const effect=l.effects[t.key] ?? 0;
      b.quantitative.loci[l.id] = [0,1];
      assert.ok(Math.abs(measureTrait(b,t).geneticValue - t.baseline - effect) < 1e-10);
      b.quantitative.loci[l.id] = [1,1];
      assert.ok(Math.abs(measureTrait(b,t).geneticValue - t.baseline - 2*effect) < 1e-10);
      b.quantitative.loci[l.id] = [0,0];
    }
    b.quantitative.environment[t.key] = -t.environmentRange;
    assert.equal(measureTrait(b,t).observed, t.baseline - t.environmentRange);
  }
});
test('identical inherited genotypes yield continuous, stable phenotypes with stronger size variation', () => {
  const a=fixture('0-1',[1,1]), b=fixture('0-2',[1,1]);
  const random=rng(18);
  const brood=Array.from({length:4000},(_,i)=>cross(a,b,1,i+1,random));
  const variances=[];
  for(const t of QUANTITATIVE_TRAITS) {
    const env=brood.map(b=>measureTrait(b,t).environmentalEffect);
    assert.ok(Math.abs(mean(env)) < t.environmentRange*.02, 'environment has no systematic generational direction');
    assert.ok(env.every(e=>Math.abs(e)<=t.environmentRange));
    assert.ok(new Set(brood.map(b=>measureTrait(b,t).geneticValue)).size===1);
    assert.ok(new Set(brood.map(b=>measureTrait(b,t).observed)).size>3900);
    assert.ok(Math.abs(variance(env) - t.environmentRange**2/9) < t.environmentRange**2*.01);
    variances.push(variance(env));
  }
  assert.ok(variances[1] > variances[0]*8);
});
test('parent environmental effects do not enter inheritance or offspring development', () => {
  const a=fixture('0-1',[0,1],.1), b=fixture('0-2',[0,1],-.1);
  const child = cross(a,b,1,1,rng(84));
  for(const t of QUANTITATIVE_TRAITS) {
    a.quantitative.environment[t.key]=3;
    b.quantitative.environment[t.key]=-3;
  }
  assert.deepEqual(cross(a,b,1,1,rng(84)), child);
});
test('summaries preserve observed = inherited + environment at the population mean', () => {
  const population=createFounders(rng());
  const summary=summarizeQuantitative(population);
  for(const t of summary) {
    const config=QUANTITATIVE_TRAITS.find(q=>q.key===t.key);
    assert.ok(Math.abs(t.meanObserved - t.meanGenetic - t.meanEnvironment) < 1e-10);
    assert.equal(t.meanObserved,mean(population.map(b=>measureTrait(b,config).observed)));
    assert.ok(t.minObserved <= t.meanObserved && t.meanObserved <= t.maxObserved);
  }
});
test('selection on observed traits raises inherited values across replicated breeding experiments', () => {
  for(const trait of QUANTITATIVE_TRAITS) {
    const selectedGains=[], controlGains=[];
    for(let replicate=1;replicate<=35;replicate++) {
      const initial=createFounders(rng(replicate*319));
      let selected=structuredClone(initial), control=structuredClone(initial);
      const selectRandom=rng(replicate*831), controlRandom=rng(replicate*831);
      const start=summarizeQuantitative(initial).find(t=>t.key===trait.key).meanGenetic;
      for(let generation=0;generation<7;generation++) {
        const best=[...selected].sort((a,b)=>trait.direction * (measureTrait(b,trait).observed - measureTrait(a,trait).observed)).slice(0,8);
        selected=breedGeneration(selected,best.map(b=>b.id),selectRandom);
        control=breedGeneration(control,control.map(b=>b.id),controlRandom);
      }
      selectedGains.push((summarizeQuantitative(selected).find(t=>t.key===trait.key).meanGenetic-start) * trait.direction);
      controlGains.push((summarizeQuantitative(control).find(t=>t.key===trait.key).meanGenetic-start) * trait.direction);
    }
    assert.ok(mean(selectedGains)>.8, `${trait.key}: inherited response is allowed`);
    assert.ok(mean(selectedGains)>mean(controlGains)+.7, `${trait.key}: selected populations outpace controls`);
    assert.ok(Math.abs(mean(controlGains))<.4, `${trait.key}: no forced directional change without selection`);
  }
});
test('fixed polygenic variants remain fixed without mutation while environmental variation persists', () => {
  const random=rng(82);
  let population=Array.from({length:24},(_,i)=>fixture(`0-${i+1}`,[1,1]));
  for(let i=0;i<4;i++) population=breedGeneration(population,population.map(b=>b.id),random);
  for(const t of QUANTITATIVE_TRAITS) {
    assert.ok(population.every(b=>Object.values(b.quantitative.loci).every(pair=>pair[0]===1 && pair[1]===1)));
    assert.ok(new Set(population.map(b=>measureTrait(b,t).observed)).size>1);
  }
});
