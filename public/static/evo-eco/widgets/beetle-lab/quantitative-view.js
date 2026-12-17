import { QUANTITATIVE_TRAITS, QUANTITATIVE_LOCI, lociForTrait, isSharedLocus, measureTrait } from './quantitative.js';

export const number = value => value.toFixed(2);
const signed = value => `${value < 0 ? '−' : '+'}${number(Math.abs(value))}`;
const copies = b => b.parents.length ? ['A','B'] : ['Copy 1','Copy 2'];
const effectText = (l,multiplier=1) => Object.entries(l.effects).map(([key,effect]) => {
  const t=QUANTITATIVE_TRAITS.find(t=>t.key===key);
  return `<span>${t.label} <b>${signed(effect*multiplier)} ${t.unit}</b></span>`;
}).join('');
export function measurementDescription(beetle) {
  return QUANTITATIVE_TRAITS.map(t => `${t.label.toLowerCase()} ${number(measureTrait(beetle,t).observed)} ${t.unit}`).join(', ');
}
export function specimenMeasurements(beetle, comparisonKey='speed') {
  const keys=[comparisonKey,comparisonKey==='size'?'speed':'size'];
  return `<span class="specimen-measurements">${keys.map(key => {
    const t=QUANTITATIVE_TRAITS.find(t=>t.key===key);
    return `<span title="${t.label}">${number(measureTrait(beetle,t).observed)} ${t.unit}</span>`;
  }).join('')}</span>`;
}
function sharedInspector(beetle) {
  return `<section class="shared-genome"><h3>Shared loci · pleiotropy</h3><p class="gene-explanation">One locus, several effects. Each variant is inherited once; all its effects travel together. Other loci can reinforce or offset them. Signs show numerical changes: a lower cold threshold means more cold tolerance.</p>
    <details class="shared-details"><summary>Explore shared loci (${QUANTITATIVE_LOCI.filter(isSharedLocus).length})</summary>
    <p class="gene-explanation">Effects below are per copy of variant 1, relative to 0. Locus names describe fictional pathways, not identified real beetle genes.</p>
    ${QUANTITATIVE_LOCI.filter(isSharedLocus).map(l => {
      const pair=beetle.quantitative.loci[l.id];
      const n=pair[0]+pair[1];
      return `<article class="shared-locus" data-locus="${l.id}"><div class="shared-locus-title"><h4>${l.id} · ${l.label}</h4><code>${pair.join(' / ')}</code></div><p>${copies(beetle)[0]} / ${copies(beetle)[1]} · ${n} ${n===1?'copy':'copies'} of variant 1</p><div class="locus-effects">${effectText(l)}</div><details><summary>This beetle’s contribution</summary><div class="locus-effects">${effectText(l,n)}</div></details></article>`;
    }).join('')}</details></section>`;
}
export function quantitativeInspector(beetle) {
  return `<div class="quantitative-genotypes">${sharedInspector(beetle)}<h3>Trait contributions</h3><p class="gene-explanation">Independent and shared loci add to each characteristic. Environmental effects add individual variation, especially to body size.</p>${QUANTITATIVE_TRAITS.map(t => {
    const m=measureTrait(beetle,t);
    const loci=lociForTrait(t);
    return `<section class="quantitative-breakdown" data-quantitative="${t.key}" aria-label="${t.label} contributions"><h4>${t.label} <span>${t.unit}</span></h4>
      <p class="trait-context">${t.description}</p>
      <dl><div><dt>Inherited value</dt><dd data-value="genetic">${number(m.geneticValue)}</dd></div><div><dt>Environmental effect</dt><dd data-value="environment">${signed(m.environmentalEffect)}</dd></div><div class="observed-total"><dt>Observed</dt><dd data-value="observed">${number(m.observed)}</dd></div></dl>
      <p class="equation-note">Inherited value = ${number(t.baseline)} reference ${signed(m.inheritedEffect)} allele effects.</p>
      <details class="loci-details"><summary>${loci.length} contributing loci · ${loci.filter(isSharedLocus).length} shared</summary>
        <p>One copy from each parent. A star marks a shared locus; its other effects appear below. Variant 0 is the reference. Neither variant is dominant.</p>
        <table><caption>${t.label} · effects in ${t.unit}</caption><thead><tr><th scope="col">Locus</th><th scope="col">${copies(beetle)[0]}</th><th scope="col">${copies(beetle)[1]}</th><th scope="col">Per 1</th></tr></thead><tbody>
        ${loci.map(l => `<tr><th scope="row">${l.id}${isSharedLocus(l)?' ★':''}</th><td>${beetle.quantitative.loci[l.id][0]}</td><td>${beetle.quantitative.loci[l.id][1]}</td><td>${signed(l.effects[t.key])}</td></tr>${isSharedLocus(l)?`<tr class="other-effects"><td colspan="4">${effectText(l)}</td></tr>`:''}`).join('')}
        </tbody></table></details>
    </section>`;
  }).join('')}<p class="gene-explanation">Environmental effects are sampled once during development, stay fixed for this beetle, and are not inherited. The inherited value is an expectation in the model’s average environment, not a maximum. Values are rounded for display.</p></div>`;
}
export function quantitativeCensus(current, founding, previous) {
  return current.map((t,i) => `<article class="census-card quantitative-summary" data-trait="${t.key}"><div class="quantitative-title"><h3>${t.label}</h3><span>${lociForTrait(t).length} LOCI · ${lociForTrait(t).filter(isSharedLocus).length} SHARED</span></div>
    <p class="trait-context">${t.description}</p><div class="quantitative-average"><strong>${number(t.meanObserved)}</strong><span>${t.unit} · mean of all 24 beetles</span></div>
    <p class="average-change">${signed(t.meanObserved-founding[i].meanObserved)} since founders${previous?` · ${signed(t.meanObserved-previous[i].meanObserved)} vs previous generation`:''}</p>
    <dl><div><dt>Average inherited value</dt><dd>${number(t.meanGenetic)} ${t.unit}</dd></div><div><dt>Inherited change from founders</dt><dd>${signed(t.meanGenetic-founding[i].meanGenetic)} ${t.unit}</dd></div><div><dt>Average environmental effect</dt><dd>${signed(t.meanEnvironment)} ${t.unit}</dd></div><div><dt>Lowest–highest among all 24</dt><dd>${number(t.minObserved)}–${number(t.maxObserved)} ${t.unit}</dd></div></dl>
  </article>`).join('');
}
export function quantitativeHistoryCells(traits) {
  return traits.map(t => `<td>${number(t.meanObserved)} / ${number(t.meanGenetic)}<br><small>env ${signed(t.meanEnvironment)}</small></td>`).join('');
}
