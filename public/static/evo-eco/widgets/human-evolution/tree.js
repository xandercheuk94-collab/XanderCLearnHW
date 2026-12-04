// Ages are in millions of years before the present.
const species = {
  afarensis: {
    name: 'Australopithecus afarensis', start: 3.85, end: 2.95,
    when: '3.85–2.95 million years ago', where: 'Eastern Africa',
    caption: 'AL 444-2 · Hadar, Ethiopia',
    look: 'Follow the face down from the eye sockets. The upper jaw projects forward, carrying the front teeth out beyond the opening of the nose.',
    trait: 'Lucy belonged to this species. Its hips and legs supported upright walking, while long arms and curved fingers helped it climb trees.',
  },
  boisei: {
    name: 'Paranthropus boisei', start: 2.3, end: 1.2,
    when: '2.3–1.2 million years ago', where: 'Eastern Africa',
    caption: 'OH 5 skull cast with a separate lower jaw',
    look: 'Trace the cheekbones out from the eye sockets. Then find the broad grinding surfaces of the back teeth in the separate jaw cast below.',
    trait: 'The cheekbones made room for powerful jaw muscles. The broad back teeth spread the force of each bite over a large surface.',
  },
  robustus: {
    name: 'Paranthropus robustus', start: 2, end: 1.2,
    when: '2.0–1.2 million years ago', where: 'Southern Africa',
    caption: 'SK 48 · Swartkrans, South Africa',
    trait: 'While P. boisei lived in eastern Africa, this relative lived farther south. Both had broad faces and large back teeth suited to heavy chewing.',
    look: 'Find the cheekbones at the sides of the eye sockets. Their outward sweep gives the face much of its width.',
    dating: 'https://pubmed.ncbi.nlm.nih.gov/32241925/',
  },
  habilis: {
    name: 'Homo habilis', start: 2.4, end: 1.4,
    when: '2.4–1.4 million years ago', where: 'Eastern and southern Africa',
    caption: 'KNM-ER 1813 · Skull replica, Koobi Fora, Kenya',
    trait: 'This early member of Homo had a larger braincase relative to its face than earlier australopiths. Its fossil range overlaps with that of H. erectus.',
    look: 'Trace the curve of the braincase above the eye sockets, then compare that outline with A. afarensis.',
  },
  erectus: {
    name: 'Homo erectus', start: 1.89, end: 0.11,
    when: '1.89 million–110,000 years ago', where: 'Africa and Asia',
    caption: 'Sangiran 17 · Skull reconstruction',
    look: 'Follow the thick shelf of bone above the eye sockets. It runs across the face and casts a shadow over both eyes.',
    trait: 'Early African skeletons had long legs and relatively short arms, proportions suited to walking long distances. Fossil finds extend as far east as Indonesia.',
  },
  floresiensis: {
    name: 'Homo floresiensis', start: 0.1, end: 0.06,
    when: '100,000–60,000 years ago (Liang Bua fossils)', where: 'Flores, Indonesia',
    caption: 'LB1 · Liang Bua, Flores',
    trait: 'An adult skeleton from Liang Bua cave stood just over a meter tall. The bar shows the dated bones from this cave. Older finds elsewhere on Flores may belong to the same lineage.',
    look: 'Start above the eye sockets and follow the forehead as it slopes back toward the top of the skull.',
    dating: 'https://www.nature.com/articles/nature17179',
  },
  neanderthalensis: {
    name: 'Homo neanderthalensis', start: 0.4, end: 0.04,
    when: '400,000–40,000 years ago', where: 'Europe and western to central Asia',
    caption: 'La Ferrassie 1 · Skull cast',
    look: 'Follow the side profile from the projecting brow to the back of the skull. The braincase stretches a long way behind the jaw.',
    trait: 'Neanderthals had prominent brow ridges and compact bodies with short forearms and lower legs. Those proportions helped conserve heat in cold climates.',
  },
  sapiens: {
    name: 'Homo sapiens', start: 0.3, end: 0,
    when: '300,000 years ago to today', where: 'Originated in Africa, now worldwide',
    caption: 'Cro-Magnon 1 · Skull cast',
    look: 'Notice how much of the rounded forehead rises above the eye sockets. Compare its outline with the heavy brow of H. erectus.',
    trait: 'Our species has a high, rounded skull and a nearly vertical forehead. Its earliest members lived at the same time as both Neanderthals and Homo erectus.',
  },
}

// Internal forks are schematic. Only the solid species ranges represent fossil dates.
const paranthropus = { age: 2.5, children: ['boisei', 'robustus'] };
const lateHomo = { age: 0.65, children: ['neanderthalensis', 'sapiens'] };
// An unresolved fork leaves the ancestry of the Flores population open.
const homo = { age: 2.6, children: ['habilis', 'erectus', 'floresiensis', lateHomo] };
const tree = { age: 4, children: ['afarensis', { age: 2.8, children: [paranthropus, homo] }] };
const ids = Object.keys(species);
const maxZoom = 32;
let zoom = 1;
const viewport = document.querySelector('.scroll');

const byId = id => document.getElementById(id);
let selected = 'afarensis';

function selectSpecies(id) {
  selected = id;
  const entry = species[id];
  byId('portrait').src = 'images/' + id + '.jpg';
  byId('portrait').alt = entry.name + ' specimen, ' + entry.caption;
  for (const field of ['when', 'where', 'trait', 'caption', 'look']) byId(field).textContent = entry[field];
  byId('dating').hidden = !entry.dating;
  if (entry.dating) byId('dating').href = entry.dating;
  byId('species-name').textContent = entry.name;
  byId('source').href = 'https://humanorigins.si.edu/evidence/human-fossils/species/' + entry.name.toLowerCase().replace(' ', '-');
  for (const button of byId('nodes').children) {
    button.setAttribute('aria-pressed', String(button.dataset.id === id));
  }
}

function drawTree() {
  const x = age => 35 + 930 * (4 - age) / 4;
  const row = id => 122 + ids.indexOf(id) * 72;
  const height = row(ids[ids.length - 1]) + 24;
  const lines = byId('lines');
  byId('chart').style.height = height + 'px';
  lines.setAttribute('viewBox', '0 0 1000 ' + height);
  lines.replaceChildren();
  byId('ticks').replaceChildren();
  byId('nodes').replaceChildren();

  function drawLine(css, x1, y1, x2, y2) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [key, value] of Object.entries({ class: css, x1, y1, x2, y2 })) line.setAttribute(key, value);
    lines.append(line);
  }
  function drawFork(node) {
    if (typeof node === 'string') {
      return { age: species[node].start, y: row(node) };
    }
    const children = node.children.map(drawFork);
    const y = (children[0].y + children[children.length - 1].y) / 2;
    for (const child of children) drawLine('branch', x(node.age), y, x(child.age), child.y);
    return { age: node.age, y };
  }
  drawFork(tree);

  for (const id of ids) {
    const entry = species[id];
    const from = x(entry.start);
    const to = x(entry.end);
    drawLine('range', from, row(id), to, row(id));

    const button = document.createElement('button');
    const midpoint = (from + to) / 20;
    button.className = 'species';
    button.dataset.id = id;
    button.style.left = midpoint + '%';
    button.style.transform = 'translateX(-' + midpoint + '%)';
    button.style.top = row(id) - 45 + 'px';
    button.setAttribute('aria-label', entry.name + ', ' + entry.when);
    const thumbnail = document.createElement('img');
    thumbnail.src = 'images/' + id + '.jpg';
    thumbnail.alt = '';
    button.append(thumbnail, entry.name);
    button.addEventListener('click', () => {
      selectSpecies(id);
      if (window.matchMedia('(max-width: 880px)').matches) {
        document.querySelector('.profile').scrollIntoView({ block: 'nearest' });
      }
    });
    byId('nodes').append(button);
  }
  selectSpecies(selected);
}

function updateScale() {
  const chart = byId('chart');
  chart.style.width = Math.max(540, viewport.clientWidth) * zoom + 'px';
  const ticks = byId('ticks');
  const grid = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  grid.id = 'time-grid';
  byId('time-grid')?.remove();
  byId('lines').prepend(grid);
  ticks.replaceChildren();
  // Keep tick labels readable as the time axis expands.
  const step = [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2].find(
    interval => interval / 4 * chart.clientWidth * 0.93 >= 85
  );
  for (let i = 0; i <= Math.round(4 / step); i++) {
    const age = 4 - i * step;
    const x = 35 + 930 * i * step / 4;
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.style.left = x / 10 + '%';
    tick.textContent = age === 0 ? 'Today' : age >= 1
      ? Number(age.toFixed(3)) + ' million' : Math.round(age * 1000000).toLocaleString('en-US');
    ticks.append(tick);
    const line = document.createElementNS(grid.namespaceURI, 'line');
    line.setAttribute('class', 'grid');
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    line.setAttribute('y1', 58);
    line.setAttribute('y2', chart.clientHeight - 7);
    grid.append(line);
  }
  byId('zoom-out').disabled = zoom === 1;
  byId('zoom-in').disabled = zoom === maxZoom;
  byId('reset-zoom').disabled = zoom === 1 && viewport.scrollLeft === 0;
}

function zoomAt(factor, offset = viewport.clientWidth / 2) {
  const next = Math.min(maxZoom, Math.max(1, zoom * factor));
  if (next === zoom) return false;
  const fraction = (viewport.scrollLeft + offset) / byId('chart').clientWidth;
  zoom = next;
  updateScale();
  viewport.scrollLeft = fraction * byId('chart').clientWidth - offset;
  return true;
}

viewport.addEventListener('wheel', event => {
  if (!event.deltaY || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
  const delta = Math.max(-400, Math.min(400, event.deltaY * unit));
  if (zoomAt(Math.exp(-delta * 0.0025), event.clientX - viewport.getBoundingClientRect().left)) {
    event.preventDefault();
  }
}, { passive: false });
byId('zoom-in').addEventListener('click', () => zoomAt(1.5));
byId('zoom-out').addEventListener('click', () => zoomAt(1 / 1.5));
byId('reset-zoom').addEventListener('click', () => {
  zoom = 1;
  viewport.scrollLeft = 0;
  updateScale();
});
viewport.addEventListener('scroll', () => {
  byId('reset-zoom').disabled = zoom === 1 && viewport.scrollLeft === 0;
});
drawTree();
updateScale();
new ResizeObserver(updateScale).observe(viewport);

const cards = ['boisei', 'robustus'].map((id, index) => {
  const card = byId('comparison-card').content.firstElementChild.cloneNode(true);
  card.querySelector('label span').textContent = index === 0 ? 'First specimen' : 'Second specimen';
  const select = card.querySelector('select');
  for (const [key, entry] of Object.entries(species)) select.add(new Option(entry.name, key));
  select.value = id;
  select.addEventListener('change', updateComparison);
  byId('pair').append(card);
  return { card, select };
});

function updateComparison() {
  const entries = cards.map(({ select }) => species[select.value]);
  cards.forEach(({ card, select }, i) => {
    const entry = entries[i];
    for (const option of select.options) option.disabled = option.value === cards[1 - i].select.value;
    const img = card.querySelector('img');
    img.src = 'images/' + select.value + '.jpg';
    img.alt = entry.name + ' specimen, ' + entry.caption;
    card.querySelector('figcaption').textContent = entry.caption;
    for (const field of ['when', 'where', 'look']) card.querySelector('.' + field).textContent = entry[field];
  });
  const start = Math.min(...entries.map(entry => entry.start));
  const end = Math.max(...entries.map(entry => entry.end));
  const years = age => Math.round(age * 1000000).toLocaleString('en-US');
  byId('overlap').textContent = start > end
    ? 'Their fossil ranges overlap from about ' + years(start) + ' to ' + years(end) + ' years ago.'
    : 'Their known fossil ranges fall in different periods.';
}

byId('open-compare').addEventListener('click', () => {
  updateComparison();
  byId('compare').showModal();
});
