import { TRAITS, createFounders, breedGeneration, summarize, phenotype, genotype, resurfacedTraits } from './model.js';
import { beetleSVG } from './beetle.js';
import { assessSeason, resourceBudget } from './pressures.js';
import { QUANTITATIVE_TRAITS, measureTrait, summarizeQuantitative } from './quantitative.js';
import { number, measurementDescription, specimenMeasurements, quantitativeInspector, quantitativeCensus, quantitativeHistoryCells } from './quantitative-view.js';

const $ = id => document.getElementById(id);
const percent = n => `${Math.round(n * 100)}%`;
const name = b => `G${b.generation} · ${String(b.number).padStart(2, '0')}`;
const description = b => `${TRAITS.map(t => phenotype(b, t).toLowerCase()).join(', ')}, ${measurementDescription(b)}`;
let population;
let selected;
let inspected;
let showGenes = false;
let history;
let comparisonTrait = 'speed';
let season;
function renderSeason() {
  const conditions = { enabled: $('season-enabled').checked };
  for (const key of ['temperature', 'food', 'pathogen', 'predators']) {
    $(`season-${key}`).disabled = key !== 'temperature' && !conditions.enabled;
    conditions[key] = Number($(`season-${key}`).value);
    $(`${key}-value`).textContent = conditions[key];
  }
  season = assessSeason(population, conditions);
  selected = new Set([...selected].filter(id => season.survivors.includes(id)));
  const count = season.survivors.length;
  const result = $('season-result');
  result.classList.toggle('season-danger', count < 2);
  result.textContent = count < 2 ? `POPULATION CANNOT CONTINUE UNDER THESE CONDITIONS — ${count} of 24 survive this modeled season. Fewer than two survivors means no next generation. Change the conditions or restart; this is a fictional model outcome.`
    : `${count} of 24 survive this modeled season; ${24 - count} fail at least one requirement. Only survivors can breed. A successful trait alone does not guarantee survival.`;
  result.textContent += ` Temperature limits always apply at ${conditions.temperature} °C. Food, mold and predators are ${conditions.enabled ? 'on' : 'off'}.`;
  const current = summarizeQuantitative(population);
  const changes = current.map(t => ({ ...t, delta: t.meanGenetic - history[0].quantitative.find(f => f.key === t.key).meanGenetic }));
  const gains = changes.filter(t => t.delta * t.direction > .05);
  const costs = changes.filter(t => t.delta * t.direction < -.05);
  if (gains.length && costs.length) result.textContent += ` Since founders: ${gains.map(t => t.label.toLowerCase()).join(', ')} improved in inherited mean, while ${costs.map(t => t.label.toLowerCase()).join(', ')} declined. These changes can alter vulnerability to the pressures above.`;
  const mean = (items, key) => items.reduce((sum, b) => sum + b[key], 0) / items.length;
  const budgets = population.map(resourceBudget);
  const baseline = history[0].resources;
  const delta = (value, original) => `${value >= original ? '+' : '−'}${number(Math.abs(value - original))}`;
  const demand = mean(budgets, 'demand'), margin = mean(budgets, 'feedingMargin');
  $('tradeoff-summary').innerHTML = `<article><h3>Speed → fuel demand</h3><p>Speed: <strong>${number(mean(budgets, 'speed'))} mm/s</strong> (${delta(mean(budgets, 'speed'), baseline.speed)} since founders). Each +1 mm/s above 8 adds 0.08× food demand, even when inherited efficiency stays steady.</p></article><article><h3>Size → maintenance cost</h3><p>Size: <strong>${number(mean(budgets, 'size'))} mm</strong> (${delta(mean(budgets, 'size'), baseline.size)}). Each +1 mm above 9 adds 0.10× food demand.</p></article><article><h3>Can the population afford it?</h3><p>Mean food demand: <strong>${number(demand)}×</strong> (${delta(demand, baseline.demand)}). Mean feeding margin: <strong>${number(margin)}</strong> (${delta(margin, baseline.feedingMargin)}). The food threshold is ${conditions.food}; eligibility is checked per beetle.</p></article>`;
  if (population[0].generation >= 3) $('tradeoff-summary').insertAdjacentHTML('beforeend', '<p class="plateau-note">Selection can plateau as variants become fixed. Food costs still apply; a plateau does not mean the beetles have escaped their resource needs.</p>');
}

function record(breeders = null) {
  const budgets = population.map(resourceBudget);
  const resources = Object.fromEntries(['speed','size','demand','feedingMargin'].map(key => [key, budgets.reduce((sum,b) => sum + b[key],0) / budgets.length]));
  history.push({ generation: population[0].generation, breeders, traits: summarize(population), quantitative: summarizeQuantitative(population), resources });
}
function reset() {
  population = createFounders();
  selected = new Set();
  inspected = population[0].id;
  history = [];
  showGenes = false;
  comparisonTrait = 'speed';
  $('season-enabled').checked = true;
  for (const [key, value] of Object.entries({temperature:24, food:5.5, pathogen:0, predators:0})) $(`season-${key}`).value = value;
  record();
  render();
  $('status').textContent = 'Your founding population is ready. What will you select for?';
}
function renderPopulation() {
  $('compare-trait').value = comparisonTrait;
  const comparison = QUANTITATIVE_TRAITS.find(t => t.key === comparisonTrait);
  const second = QUANTITATIVE_TRAITS.find(t => t.key === (comparisonTrait === 'size' ? 'speed' : 'size'));
  $('measurement-hint').textContent = `Below each beetle: ${comparison.label.toLowerCase()} (${comparison.unit}), then ${second.label.toLowerCase()} (${second.unit}).${comparison.key === 'cold' ? ' Lower means more cold tolerant.' : ''}`;
  $('population').innerHTML = population.map(b => `<article class="specimen ${season.survivors.includes(b.id) ? '' : 'season-failed'} ${selected.has(b.id) ? 'chosen' : ''} ${inspected === b.id ? 'inspected' : ''}">
    <button class="inspect-beetle" data-inspect="${b.id}" aria-label="Inspect ${name(b)}: ${description(b)}" aria-pressed="${inspected === b.id}">
      ${beetleSVG(b)}<span class="specimen-name">${name(b)}</span>${specimenMeasurements(b, comparisonTrait)}<span class="specimen-measurements">Food demand ${number(resourceBudget(b).demand)}× · feeding margin ${number(resourceBudget(b).feedingMargin)}</span>
    </button>
    <button class="pick-beetle" ${season.survivors.includes(b.id) ? '' : 'disabled'} data-select="${b.id}" aria-label="${selected.has(b.id) ? 'Remove' : 'Select'} ${name(b)} ${selected.has(b.id) ? 'from' : 'for'} breeding" aria-pressed="${selected.has(b.id)}">${selected.has(b.id) ? '✓' : '+'}</button>
    ${season.survivors.includes(b.id) ? '' : '<span class="season-badge">Season failed</span>'}
  </article>`).join('');
}
function renderInspector() {
  const b = population.find(b => b.id === inspected);
  $('inspector').innerHTML = `<div class="lens">${beetleSVG(b)}</div>
    <div class="specimen-title"><h2>Beetle ${String(b.number).padStart(2, '0')}</h2><span>G${b.generation}</span></div>
    <dl class="trait-list">${TRAITS.map(t => `<div><dt>${t.label}</dt><dd>${phenotype(b, t)}</dd></div>`).join('')}${QUANTITATIVE_TRAITS.map(t => `<div><dt title="${t.description}">${t.label}${t.key === 'cold' ? '<small>Lower activity threshold</small>' : t.key === 'heat' ? '<small>Upper activity threshold</small>' : ''}</dt><dd>${number(measureTrait(b, t).observed)} ${t.unit}</dd></div>`).join('')}</dl>
    <p class="trait-context">Food demand: ${number(resourceBudget(b).demand)}×. Feeding margin: ${number(resourceBudget(b).feedingMargin)} = efficiency ÷ demand. Temperature range: ${number(resourceBudget(b).cold)}–${number(resourceBudget(b).heat)} °C.</p>
    <p class="trait-context">${season.results.find(r => r.id === b.id).failures.join('. ') || 'Meets all current seasonal requirements.'}</p>
    <button id="inspect-select" ${season.survivors.includes(b.id) ? '' : 'disabled'} class="${selected.has(b.id) ? 'secondary selected-button' : 'secondary'}" aria-pressed="${selected.has(b.id)}">${selected.has(b.id) ? '✓ In breeding pool · remove' : '+ Add to breeding pool'}</button>
    <button id="reveal-genes" class="gene-toggle" aria-expanded="${showGenes}" aria-controls="gene-panel">${showGenes ? '− Hide' : '+ Reveal'} genotype</button>
    <div id="gene-panel" ${showGenes ? '' : 'hidden'}>
      <p class="gene-explanation">For these three appearance genes, a capital letter masks its lowercase partner.</p>
      <div class="gene-grid">${TRAITS.map(t => `<div><span>${t.label}</span><strong>${genotype(b.genes[t.key])}</strong><small>${b.genes[t.key][0] !== b.genes[t.key][1] ? `Carries hidden ${t.hidden.toLowerCase()}` : 'Matching copies'}</small></div>`).join('')}</div>
      ${b.parents.length ? `<p class="inheritance-label">INHERITED COPIES · PARENT A + PARENT B</p>${TRAITS.map(t => `<div class="inheritance-row"><span>${t.label}</span><code>${b.genes[t.key][0]} + ${b.genes[t.key][1]}</code></div>`).join('')}` : ''}
      ${quantitativeInspector(b)}
    </div>
    <div class="lineage"><span class="eyebrow">ORIGIN</span><p>${b.parents.length ? `Parents: ${b.parents.map(p => `${name(p)}${showGenes ? ` (${TRAITS.map(t => genotype(p.genes[t.key])).join(' · ')})` : ''}`).join(' + ')}` : 'Founding population. Alleles sampled independently at 50% per copy.'}</p></div>`;
  $('inspect-select').onclick = () => {
    toggle(b.id);
    $('inspect-select').focus({ preventScroll: true });
  };
  $('reveal-genes').onclick = () => {
    showGenes = !showGenes;
    renderInspector();
    $('reveal-genes').focus();
  };
}
function renderControls() {
  const generation = population[0].generation;
  $('generation').textContent = generation;
  $('selected-count').textContent = `${selected.size} selected`;
  $('pool-heading').textContent = selected.size < 2 ? `Choose ${selected.size ? '1 more parent' : 'at least 2 parents'}` : `${selected.size} parents ready to breed`;
  $('breed').disabled = selected.size < 2;
  const canContinue = season.survivors.length >= 2;
  $('environment-step').setAttribute('aria-current', canContinue ? 'false' : 'step');
  $('choose-step').setAttribute('aria-current', canContinue && selected.size < 2 ? 'step' : 'false');
  $('hatch-step').setAttribute('aria-current', selected.size >= 2 ? 'step' : 'false');
  $('next-step').textContent = !canContinue
    ? 'Next: adjust the environment so at least two beetles can breed.'
    : selected.size < 2 ? `Next: choose ${2 - selected.size} ${selected.size ? 'more parent' : 'parents'} using the + buttons below.`
    : `Next: hatch generation ${generation + 1}, then compare it with the previous generation.`;
  $('breed').innerHTML = `Hatch generation ${generation + 1} <span aria-hidden="true">→</span>`;
  $('clear-selection').disabled = selected.size === 0;
  $('select-all').disabled = selected.size === season.survivors.length;
  $('select-all').textContent = `Select all ${season.survivors.length} eligible beetles`;
  $('pool').innerHTML = selected.size ? population.filter(b => selected.has(b.id)).map(b => `<button class="pool-beetle" data-select="${b.id}" aria-label="Remove ${name(b)} from breeding pool" title="Remove ${name(b)}">${beetleSVG(b)}<span>${String(b.number).padStart(2, '0')} ×</span></button>`).join('') : '<span class="pool-empty">Your chosen beetles gather here.</span>';
}
function renderCensus() {
  $('census').innerHTML = summarize(population).map(t => `<article class="census-card"><h3>${t.label}</h3><div class="phenotype-counts"><span><strong>${t.dominantCount}</strong> ${t.expressed}</span><span><strong>${t.recessiveCount}</strong> ${t.hidden}</span></div><div class="allele-heading"><span>ALLELE FREQUENCY</span><span>${t.dominantCopies + t.recessiveCopies} copies</span></div><div class="allele-bar" aria-hidden="true"><span style="width:${t.frequency * 100}%"></span></div><div class="allele-counts"><span><b>${t.dominant}</b> ${percent(t.frequency)} <small>(${t.dominantCopies})</small></span><span><b>${t.recessive}</b> ${percent(1 - t.frequency)} <small>(${t.recessiveCopies})</small></span></div></article>`).join('');
  $('history-count').textContent = `${history.length} ${history.length === 1 ? 'entry' : 'entries'}`;
  $('quantitative-census').innerHTML = quantitativeCensus(summarizeQuantitative(population), history[0].quantitative, history.at(-2)?.quantitative);
  $('history').innerHTML = [...history].reverse().map(h => `<tr><th scope="row">G${h.generation}${h.generation === 0 ? ' · Founders' : ''}</th><td>${h.breeders ?? '—'}</td>${h.traits.map(t => `<td>${t.dominantCount} / ${t.recessiveCount}</td>`).join('')}${h.traits.map(t => `<td>${percent(t.frequency)} / ${percent(1 - t.frequency)}</td>`).join('')}${quantitativeHistoryCells(h.quantitative)}</tr>`).join('');
}
function render() {
  renderSeason();
  renderPopulation();
  renderInspector();
  renderControls();
  renderCensus();
}
function toggle(id) {
  renderSeason();
  if (!season.survivors.includes(id)) return;
  if (selected.has(id)) selected.delete(id);
  else selected.add(id);
  renderPopulation();
  renderInspector();
  renderControls();
  $('status').textContent = `${selected.size} ${selected.size === 1 ? 'parent' : 'parents'} selected. ${selected.size >= 2 ? 'Ready to hatch the next generation.' : 'Select at least two to breed.'}`;
}
// Delegation keeps habitat and pool interactions independent of redraws.
document.addEventListener('click', event => {
  const inspectButton = event.target.closest('[data-inspect]');
  if (inspectButton) {
    inspected = inspectButton.dataset.inspect;
    renderPopulation();
    renderInspector();
    document.querySelector('.inspector-panel').scrollTop = 0;
    document.querySelector(`[data-inspect="${inspected}"]`).focus({ preventScroll: true });
    return;
  }
  const selectButton = event.target.closest('[data-select]');
  if (selectButton) {
    const id = selectButton.dataset.select;
    const fromPool = selectButton.classList.contains('pool-beetle');
    toggle(id);
    const nextFocus = fromPool ? $('clear-selection').disabled ? $('select-all') : $('clear-selection') : document.querySelector(`.pick-beetle[data-select="${id}"]`);
    nextFocus.focus({ preventScroll: true });
  }
});
$('select-all').onclick = () => {
  renderSeason();
  selected = new Set(season.survivors);
  renderPopulation(); renderInspector(); renderControls();
  $('status').textContent = `All ${selected.size} eligible beetles are in the breeding pool. Each has an equal chance to become a parent.`;
  $('clear-selection').focus();
};
$('clear-selection').onclick = () => {
  selected.clear(); renderPopulation(); renderInspector(); renderControls();
  $('status').textContent = 'Breeding pool cleared. Choose at least two parents.';
  $('select-all').focus();
};
$('breed').onclick = () => {
  renderSeason();
  if (selected.size < 2) {
    render();
    $('status').textContent = 'Breeding blocked: choose at least two beetles that meet the current temperature and resource requirements.';
    return;
  }
  const breederCount = selected.size;
  population = breedGeneration(population, selected);
  selected.clear();
  inspected = population[0].id;
  record(breederCount);
  render();
  const surfaced = resurfacedTraits(population);
  $('status').textContent = surfaced.length
    ? `Generation ${population[0].generation} hatched. Look closely: ${surfaced.map(t => t.hidden.toLowerCase()).join(', ')} offspring appeared from parents that both showed the dominant trait. Inspect their inherited copies.`
    : `Generation ${population[0].generation} hatched from ${breederCount} selected parents. Compare the new beetles and allele frequencies with your notebook.`;
  document.querySelector('.inspect-beetle').focus({ preventScroll: true });
};
$('restart').onclick = () => $('restart-dialog').showModal();
$('restart-dialog').addEventListener('close', () => {
  if ($('restart-dialog').returnValue === 'restart') {
    reset();
    $('restart').focus();
  }
});
$('compare-trait').innerHTML = QUANTITATIVE_TRAITS.map(t => `<option value="${t.key}">${t.label}${t.key === 'cold' ? ' (lower threshold)' : ''}</option>`).join('');
$('compare-trait').onchange = () => {
  comparisonTrait = $('compare-trait').value;
  renderPopulation();
};
for (const id of ['season-enabled', 'season-temperature', 'season-food', 'season-pathogen', 'season-predators']) {
  const reassess = () => {
    render();
    $('status').textContent = 'Season reassessed. Only eligible survivors remain in the breeding pool.';
  };
  $(id).addEventListener('input', reassess);
  $(id).addEventListener('change', reassess);
}
reset();
