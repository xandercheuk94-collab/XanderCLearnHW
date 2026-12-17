# Beetle Lab

The widget is linked from `/evo-eco/beetle-lab` and runs directly at
`/static/evo-eco/widgets/beetle-lab/index.html`. Browser modules, no external
runtime dependencies or external assets. Experiments live in the open tab.

- `model.js`: Mendelian appearance traits, founder and offspring generation,
  parent-pool sampling, population summaries, and recessive-appearance detection.
- `quantitative.js`: one shared genome, quantitative effect registry, inherited
  values, stored developmental effects, and population summaries.
- `quantitative-view.js`: measurements, contributing loci, pleiotropic effect
  displays, census cards, and history cells.
- `beetle.js`: SVG phenotype rendering; observed body size sets drawing scale.
- `app.js`: experiment state, inspection, comparison selector, breeding, and history.

```sh
node --test test/beetle-lab*.test.mjs
```

## Shared genetic architecture

Three unlinked appearance loci retain complete dominance. Thirty-three unlinked
biallelic quantitative loci influence six functional traits. The quantitative
representation is `{ loci: { locusId: [parentA, parentB] }, environment: { traitKey: value } }`.
A shared locus has exactly one allele pair, inherited once per offspring;
its effect vector is applied to every affected trait. This is pleiotropy,
not separately inherited duplicate genes or linkage between different genes.
All loci segregate independently. Offspring get two distinct parents, equally
sampled from the selected pool. Each generation has 24 offspring.

Each variant-1 copy adds its configured numerical effect relative to variant 0.
No dominance, epistasis, mutation, forced variance, anti-selection rules, survival
selection, disasters, or overall fitness score. All definitions and assay units
are fictional and illustrative, not empirical estimates for real beetles.

- V1/V2: speed increases, energy efficiency decreases.
- I1/I2: pathogen resistance increases, inherited adult size decreases. Adult
  size in an average environment represents growth potential, not a growth rate.
- H1/H2: both thermal thresholds rise (heat tolerance increases, cold tolerance
  decreases); C1 lowers both thresholds and reverses that relationship.
- E1: speed and efficiency increase together without a modeled cost.
- I3: resistance and upper activity threshold increase together.
- R1: resistance increases and the activity temperature interval widens.
- Every trait also has independent contributing loci.

The registry contains 23 independent and 10 pleiotropic loci, producing 44
trait-locus effects. Per trait: speed 9 loci, body size 10, efficiency 6,
resistance 5, heat 7, cold 7. Effects can reinforce or offset one another.
Recombination among independent loci means costs need not occur in every
lineage; selection is free to increase inherited values or fix or lose variants.

## Units and environmental effects

Observed = inherited + environment. Inherited = baseline + summed allele effects.
Speed is mm/s, body size is mm. Energy efficiency is an assay index for relative
movement per unit of energy, not an energy reserve. Resistance is an index for
one fictional mold pathogen, not a survival probability or universal immunity.
Heat is the upper activity threshold in °C (higher extends heat tolerance).
Cold is the lower activity threshold in °C (lower extends cold tolerance).
The optional sustained season now applies visible fictional survival thresholds; see below. Assay indices are not empirical mortality estimates.

Developmental effects are independently sampled once per beetle and trait,
including founders, and never inherited or resampled on inspection:
E = R * ((U1 + U2 + U3) / 1.5 - 1), with independent uniform U in [0,1).
Mean zero, SD R/3, support [-R,R]. R is 0.9 for speed, 3 for size,
0.6 for efficiency, 0.7 for resistance, 0.6 for each thermal threshold.
Every generation uses identical sampling rules, irrespective of selected traits
or allele frequencies. Genotype-dependent and developmental environmental effects
are separate. Parent snapshots store genotype copies only.

Bounds are valid for every possible genotype: quantitative traits stay positive
and cold/heat activity thresholds never cross. No phenotype clipping is needed.
Inherited value means expected value in average modeled conditions, not maximum.
Internal calculations retain full precision; UI values are rounded to 2 decimals.
The notebook records observed, inherited, and environmental means each generation.

## Validation

Tests cover original dominant–recessive inheritance; 1:2:1 segregation;
parental origins and snapshots; fixed variants; developmental distributions and
noninheritance; additive and opposing locus effects; shared-allele effect coupling;
independent improvements; thermal bounds; and replicated selection on each trait.
Replicated selection experiments also confirm inherited correlated costs for
speed/efficiency, resistance/size, and heat/cold, with unselected controls.
The correlations emerge from effect vectors; reproduction has no trait-target
parameter and applies no selection-triggered penalty.

References for the principles, not the fictional parameters:
- https://www.genome.gov/genetics-glossary/Polygenic-Trait
- https://pmc.ncbi.nlm.nih.gov/articles/PMC11330371/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC7114998/

## External pressures and ethics

`pressures.js` always enforces temperature before breeding, even when optional
food, mold, and predator pressures are off. The hatch handler reassesses
eligibility from current controls and removes ineligible selected parents.
Both input and change events update the controls immediately.

Food demand = 1 + 0.08 × max(speed − 8, 0) + 0.10 × max(size − 9, 0).
Feeding margin = observed efficiency / food demand. The food scarcity slider
sets the minimum margin. Thus speed and size have explicit resource costs even
when improvements come from independent loci. Mold resistance and speed must
also meet independently adjustable pathogen and predator requirements. Thresholds are fictional teaching assumptions, not measured
mortality curves. Outside its activity interval an individual is assumed unable
to forage for the season, not instantly killed by temperature.

Failed individuals remain visible for inspection but are ineligible as parents.
Changing settings reassesses the cohort (a comparison, not a chronological
sequence of deaths). At least two survivors are needed to refill the next
generation to 24. This is a habitat capacity assumption, not a demographic
forecast. There is no automatic punishment for choosing a particular trait,
mutation, or rescue. The interface compares inherited trait means with founders
and highlights concurrent gains and costs when they actually occur. A prominent
resource panel and every beetle card show demand and feeding margin; the panel
compares both to founders and explains plateaus. Replicated eight-generation
selection tests confirm higher costs and food vulnerability for speed and size.
Widget responses require cache revalidation to avoid stale module versions.

The human ethics section uses NHGRI's Eugenics and Scientific Racism fact sheet.
It explains coercion and discrimination, separates human rights from biological
performance, and explicitly avoids treating beetle breeding as a human model.
