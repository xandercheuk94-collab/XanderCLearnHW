import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFounders, cross, breedGeneration } from '../public/static/evo-eco/widgets/beetle-lab/model.js';
import { QUANTITATIVE_LOCI, QUANTITATIVE_TRAITS, measureTrait, lociForTrait, isSharedLocus } from '../public/static/evo-eco/widgets/beetle-lab/quantitative.js';
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
function rng(seed=314) { return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
const trait=key=>QUANTITATIVE_TRAITS.find(t=>t.key===key);
const genetic=(b,key)=>measureTrait(b,trait(key)).geneticValue;
function blank() {
  const b=createFounders(rng())[0];
  for(const pair of Object.values(b.quantitative.loci)) pair.fill(0);
  for(const t of QUANTITATIVE_TRAITS) b.quantitative.environment[t.key]=0;
  return b;
}
function changes(locusId) {
  const b=blank(), a=structuredClone(b);
  b.quantitative.loci[locusId]=[0,1];
  return Object.fromEntries(QUANTITATIVE_TRAITS.map(t=>[t.key,genetic(b,t.key)-genetic(a,t.key)]));
}

test('shared variants cause speed-efficiency and defense-growth costs without any selection event',()=>{
  const activity=changes('V1');
  assert.ok(activity.speed>0 && activity.efficiency<0);
  const defense=changes('I1');
  assert.ok(defense.resistance>0 && defense.size<0);
  assert.equal(activity.resistance,0);
  assert.equal(defense.speed,0);
});
test('some variants are independent or improve several functions without a modeled cost',()=>{
  const independent=changes('V3');
  assert.ok(independent.speed>0);
  assert.ok(Object.entries(independent).every(([k,v])=>k==='speed'||v===0));
  const economy=changes('E1');
  assert.ok(economy.speed>0 && economy.efficiency>0);
  assert.ok(Object.entries(economy).every(([k,v])=>k==='speed'||k==='efficiency'||v===0));
  const protection=changes('R1');
  assert.ok(protection.heat>0 && protection.cold<0 && protection.resistance>0);
  for(const t of QUANTITATIVE_TRAITS) assert.ok(protection[t.key]*t.direction>=0);
});
test('thermal specialization changes opposite tolerances while general protection can widen both',()=>{
  const heat=changes('H1'), cold=changes('C1');
  assert.ok(heat.heat>0 && heat.cold>0, 'raising lower activity threshold reduces cold tolerance');
  assert.ok(cold.cold<0 && cold.heat<0, 'lowering upper threshold reduces heat tolerance');
});
test('all effects of a shared locus use the same segregating allele copies',()=>{
  const a=blank(),b=blank();a.id='0-1';b.id='0-2';
  a.quantitative.loci.V1=[0,1];b.quantitative.loci.V1=[0,1];
  const random=rng(83),dosages=new Set();
  for(let i=0;i<500;i++) {
    const child=cross(a,b,1,i+1,random);
    const dosage=child.quantitative.loci.V1[0]+child.quantitative.loci.V1[1];
    dosages.add(dosage);
    assert.ok(Math.abs((genetic(child,'speed')-5) - dosage*.9)<1e-10);
    assert.ok(Math.abs((genetic(child,'efficiency')-8) + dosage*.65)<1e-10);
    assert.equal(Object.keys(child.quantitative.loci).filter(k=>k==='V1').length,1);
  }
  assert.equal(dosages.size,3);
});
test('independent loci can improve both antagonistic traits in the same inherited genotype',()=>{
  const a=blank(),b=structuredClone(a);
  b.quantitative.loci.V3=[1,1];
  b.quantitative.loci.E2=[1,1];
  assert.ok(genetic(b,'speed')>genetic(a,'speed'));
  assert.ok(genetic(b,'efficiency')>genetic(a,'efficiency'));
});
test('selection responses and correlated costs emerge across replicated generations',()=>{
  for(const [target,cost] of [['speed','efficiency'],['resistance','size'],['heat','cold']]) {
    const gains=[],costs=[],controls=[];
    for(let replicate=1;replicate<=28;replicate++) {
      let population=createFounders(rng(replicate*4127));
      let control=structuredClone(population);
      const original=mean(population.map(b=>genetic(b,target)));
      const costStart=mean(population.map(b=>genetic(b,cost)));
      const random=rng(replicate*883),controlRandom=rng(replicate*883);
      for(let g=0;g<7;g++) {
        const pool=[...population].sort((a,b)=>measureTrait(b,trait(target)).observed-measureTrait(a,trait(target)).observed).slice(0,8);
        population=breedGeneration(population,pool.map(b=>b.id),random);
        control=breedGeneration(control,control.map(b=>b.id),controlRandom);
      }
      gains.push(mean(population.map(b=>genetic(b,target)))-original);
      costs.push((mean(population.map(b=>genetic(b,cost)))-costStart)*trait(cost).direction);
      controls.push(mean(control.map(b=>genetic(b,target)))-original);
    }
    assert.ok(mean(gains)>.8,`${target}: selection increases inherited target value`);
    assert.ok(mean(costs)<-.15,`${target}: correlated change in ${cost}, without runtime penalties`);
    assert.ok(Math.abs(mean(controls))<.35,`${target}: no forced movement in controls`);
  }
});
test('all possible inherited combinations keep thermal thresholds ordered and traits in valid domains',()=>{
  for(const t of QUANTITATIVE_TRAITS) {
    const relevant=lociForTrait(t);
    const min=t.baseline+2*relevant.reduce((s,l)=>s+Math.min(0,l.effects[t.key]),0)-t.environmentRange;
    const max=t.baseline+2*relevant.reduce((s,l)=>s+Math.max(0,l.effects[t.key]),0)+t.environmentRange;
    assert.ok(min>0 && max>min,`${t.key} needs no clipping`);
  }
  const cold=trait('cold'),heat=trait('heat');
  const maxCold=cold.baseline+2*lociForTrait(cold).reduce((s,l)=>s+Math.max(0,l.effects.cold),0)+cold.environmentRange;
  const minHeat=heat.baseline+2*lociForTrait(heat).reduce((s,l)=>s+Math.min(0,l.effects.heat),0)-heat.environmentRange;
  assert.ok(maxCold<minHeat,'temperature thresholds never cross');
});
test('each trait has independent and shared genetic contributions with no overall quality locus',()=>{
  for(const t of QUANTITATIVE_TRAITS) {
    const loci=lociForTrait(t);
    assert.ok(loci.some(isSharedLocus),t.key);
    assert.ok(loci.some(l=>!isSharedLocus(l)),t.key);
  }
  assert.ok(QUANTITATIVE_LOCI.every(l=>Object.keys(l.effects).every(key=>QUANTITATIVE_TRAITS.some(t=>t.key===key))));
});
