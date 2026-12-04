// Ages are in millions of years before the present.
const species = {
  africanus: {
    name: 'Australopithecus africanus', start: 3.3, end: 2.1,
    when: '3.3–2.1 million years ago', where: 'Southern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'Leg and foot fossils show that this species walked upright. Its shoulders and hands also retained features suited to climbing.',
    look: 'Follow the slope from the forehead to the projecting lower face.',
  },
  aethiopicus: {
    name: 'Paranthropus aethiopicus', start: 2.7, end: 2.3,
    when: '2.7–2.3 million years ago', where: 'Eastern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'A tall crest anchored large chewing muscles. The Black Skull helped researchers recognize this early member of Paranthropus.',
    look: 'Notice the projecting face and broad area where the chewing muscles would run.',
  },
  rudolfensis: {
    name: 'Homo rudolfensis', start: 1.9, end: 1.8,
    when: '1.9–1.8 million years ago', where: 'Eastern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'This skull was once classified as H. habilis. Its larger braincase and long face helped researchers distinguish another early species of Homo.',
    look: 'Look at the width of the face beneath the eyes.',
  },
  heidelbergensis: {
    name: 'Homo heidelbergensis', start: 0.7, end: 0.2,
    when: '700,000–200,000 years ago', where: 'Europe and Africa, possibly Asia',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'Researchers named this species from a lower jaw found near Heidelberg. Which other fossils belong to the same species remains debated.',
    look: 'Trace the prominent brow above the eyes.',
  },
  afarensis: {
    name: 'Australopithecus afarensis', start: 3.85, end: 2.95,
    when: '3.85–2.95 million years ago', where: 'Eastern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    look: 'Notice how the mouth projects in front of the upper face.',
    trait: 'Lucy belonged to this species. Its hips and legs supported upright walking, while long arms and curved fingers helped it climb trees.',
  },
  boisei: {
    name: 'Paranthropus boisei', start: 2.3, end: 1.2,
    when: '2.3–1.2 million years ago', where: 'Eastern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    look: 'Look at the breadth of the cheeks beside the nose.',
    trait: 'The cheekbones made room for powerful jaw muscles. The broad back teeth spread the force of each bite over a large surface.',
  },
  robustus: {
    name: 'Paranthropus robustus', start: 2, end: 1.2,
    when: '2.0–1.2 million years ago', where: 'Southern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'While P. boisei lived in eastern Africa, this relative lived farther south. Both had broad faces and large back teeth suited to heavy chewing.',
    look: 'Trace the broad cheeks tapering toward the mouth.',
    dating: 'https://pubmed.ncbi.nlm.nih.gov/32241925/',
  },
  habilis: {
    name: 'Homo habilis', start: 2.4, end: 1.4,
    when: '2.4–1.4 million years ago', where: 'Eastern and southern Africa',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'This early member of Homo had a larger braincase relative to its face than earlier australopiths. Its fossil range overlaps with that of H. erectus.',
    look: 'Compare the gently projecting muzzle with the more prominent lower face of A. afarensis.',
  },
  erectus: {
    name: 'Homo erectus', start: 1.89, end: 0.11,
    when: '1.89 million–110,000 years ago', where: 'Africa and Asia',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    look: 'Look at the low forehead rising behind the brow.',
    trait: 'Early African skeletons had long legs and relatively short arms, proportions suited to walking long distances. Fossil finds extend as far east as Indonesia.',
  },
  floresiensis: {
    name: 'Homo floresiensis', start: 0.1, end: 0.06,
    when: '100,000–60,000 years ago (Liang Bua fossils)', where: 'Flores, Indonesia',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    trait: 'An adult skeleton from Liang Bua cave stood just over a meter tall. The bar shows the dated bones from this cave. Older finds elsewhere on Flores may belong to the same lineage.',
    look: 'Follow the forehead as it slopes back above the eyes.',
    dating: 'https://www.nature.com/articles/nature17179',
  },
  neanderthalensis: {
    name: 'Homo neanderthalensis', start: 0.4, end: 0.04,
    when: '400,000–40,000 years ago', where: 'Europe and western to central Asia',
    caption: 'Illustrated life reconstruction · soft tissues are interpretive',
    look: 'Look at the projecting middle of the face and broad nose.',
    trait: 'Neanderthals had prominent brow ridges and compact bodies with short forearms and lower legs. Those proportions helped conserve heat in cold climates.',
  },
  sapiens: {
    name: 'Homo sapiens', start: 0.3, end: 0,
    when: '300,000 years ago to today', where: 'Originated in Africa, now worldwide',
    caption: 'Photo of astronaut Mae Jemison · NASA',
    look: 'Compare the high forehead with the lower brow profile shown for H. erectus.',
    trait: 'Our species has a high, rounded skull and a nearly vertical forehead. Its earliest members lived at the same time as both Neanderthals and Homo erectus.',
  },
}

// Y coordinates arrange the drawing. Only horizontal distances encode time.
const profiles = {...species, ...livingPrimates};
const families = [
  { name: 'Australopithecus', age: 3.96, y: 175, labelAge: 3.35, labelY: 74, focusAge: 3.1, focusY: 113,
    children: ['afarensis', 'africanus'] },
  { name: 'Paranthropus', age: 2.83, y: 270, labelAge: 2.27, labelY: 227, focusAge: 2.18, focusY: 237,
    children: ['aethiopicus', 'boisei', 'robustus'] },
  { name: 'Homo', age: 2.78, y: 365, labelAge: 1.65, labelY: 431, focusAge: 1.48, focusY: 416,
    children: ['habilis', 'rudolfensis', 'erectus', 'floresiensis',
      { age: 0.84, y: 490, children: ['heidelbergensis', 'neanderthalensis', 'sapiens'] }] },
];
const rows = {
  afarensis: 86, africanus: 147, aethiopicus: 190, boisei: 232, robustus: 280,
  habilis: 318, rudolfensis: 351, erectus: 385, floresiensis: 422,
  heidelbergensis: 466, neanderthalensis: 510, sapiens: 548,
};
const tree = { age: 4, y: 329, children: [families[0],
  { age: 3.18, y: 318, children: families.slice(1) }] };
// Detail-only offshoots locate dated fossils along the time axis.
const finds = [
  ['afarensis', 3.2, 'Lucy', 'al-288-1'],
  ['aethiopicus', 2.5, 'Black Skull', 'knm-wt-17000'],
  ['boisei', 1.8, 'OH 5', 'oh-5'],
  ['boisei', 1.7, 'KNM-ER 406', 'knm-er-406'],
  ['rudolfensis', 1.9, 'KNM-ER 1470', 'knm-er-1470'],
  ['erectus', 1.6, 'Turkana Boy', 'knm-wt-15000'],
];
const maxZoom = 12;
let zoom = 1;
const viewport = document.querySelector('.scroll');
const byId = id => document.getElementById(id);
const x = age => 45 + 907 * (4 - age) / 4;
let selected = 'afarensis';
let mapMode = true;
let flight = 0;
function inspect(id) {
  selectSpecies(id);
  byId('inspector').showModal();
}


function selectSpecies(id) {
  selected = id;
  const entry = profiles[id];
  byId('portrait').src = 'images/primates/' + id + '.jpg';
  byId('portrait').alt = entry.name + ' · ' + entry.caption;
  for (const field of ['when', 'where', 'trait', 'caption', 'look']) byId(field).textContent = entry[field];
  byId('dating').hidden = !entry.dating;
  if (entry.dating) byId('dating').href = entry.dating;
  byId('species-name').textContent = entry.name;
  byId('source').textContent = entry.source ? 'Photo and attribution' : 'Smithsonian species profile';
  byId('source').href = entry.source || 'https://humanorigins.si.edu/evidence/human-fossils/species/' + entry.name.toLowerCase().replace(' ', '-');
  for (const button of byId('nodes').children) {
    button.setAttribute('aria-pressed', String(button.dataset.id === id));
  }
}

function svg(tag, attributes, parent) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}

// Offset both sides perpendicular to the curve so steep limbs retain their width.
function limb(start, end, width, tip, inferred) {
  const a = x(start.age), b = x(end.age);
  const dx = b - a, dy = end.y - start.y;
  const samples = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    const bend = t * t * (3 - 2 * t);
    const y = start.y + dy * (0.28 * t + 0.72 * bend);
    const slope = dy * (0.28 + 4.32 * t * (1 - t));
    const length = Math.hypot(dx, slope) || 1;
    const radius = tip + (width - tip) * Math.pow(1 - t, 1.35);
    samples.push({ x: a + dx * t, y, nx: -slope / length * radius, ny: dx / length * radius });
  }
  function edge(offset) {
    return samples.map(({ x, y, nx, ny }) =>
      (x + nx * offset).toFixed(2) + ',' + (y + ny * offset).toFixed(2));
  }
  svg('path', { class: inferred ? 'wood' : 'record',
    d: 'M' + edge(1).concat(edge(-1).reverse()).join(' L') + ' Z'
  }, byId('lines'));
  if (inferred) {
    for (const offset of [-0.52, 0.22, 0.64]) {
      svg('path', { class: 'grain', d: 'M' + edge(offset).join(' L') }, byId('lines'));
    }
  }
}

function position(element, age, y) {
  element.style.left = x(age) / 10 + '%';
  element.style.top = y / 580 * 100 + '%';
}

function drawFork(node, width) {
  for (const child of node.children) {
    if (typeof child !== 'string') {
      const nextWidth = Math.max(2, width * 0.58);
      limb(node, child, width, nextWidth, true);
      drawFork(child, nextWidth);
      continue;
    }
    const entry = species[child];
    const y = rows[child];
    const start = { age: entry.start, y: y + 7 };
    limb(node, start, width * 0.65, 2.4, true);
    limb(start, { age: entry.end, y }, 2.5, 0.5, false);
    const button = document.createElement('button');
    button.className = 'specimen';
    if (entry.start < 1.25) button.classList.add('near-present');
    button.dataset.id = child;
    button.title = entry.name;
    button.setAttribute('aria-label', entry.name + ', ' + entry.when);
    position(button, (entry.start + entry.end) / 2, y + 3);
    button.innerHTML = '<i></i><img alt=""><span></span><small></small><em></em>';
    button.querySelector('img').src = 'images/primates/' + child + '.jpg';
    button.querySelector('span').textContent = entry.name;
    button.querySelector('small').textContent = entry.when;
    button.querySelector('em').textContent = entry.look.split('. ')[0].replace(/\.$/, '') + '.';
    button.addEventListener('click', () => {
      inspect(child);
    });
    byId('nodes').append(button);
  }
}

function drawTree() {
  byId('lines').setAttribute('viewBox', '0 0 1000 580');
  for (const id of ['lines','finds','families','nodes','ticks']) byId(id).replaceChildren();
  document.body.classList.toggle('map-mode',mapMode);
  viewport.hidden = mapMode;
  deepMap.show(mapMode);
  if (mapMode) return;
  limb({age: 4.18, y: 343}, tree, 13, 9, true);
  drawFork(tree, 9);
  for (const [id, age, name, slug] of finds) {
    const y = rows[id];
    const xPos = x(age);
    const depth = slug === 'knm-er-406' ? 23 : 12;
    svg('path', { class: 'find-twig',
      d: `M ${xPos} ${y + 4} q -3 4 0 ${depth}` }, byId('lines'));
    const link = document.createElement('a');
    link.className = 'find';
    link.textContent = name + ' · ' + age + ' Ma';
    link.href = 'https://humanorigins.si.edu/evidence/human-fossils/fossils/' + slug;
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = name + ', about ' + age + ' million years ago · Smithsonian fossil record';
    position(link, age, y + 4 + depth);
    byId('finds').append(link);
  }
  for (const family of families) {
    const button = document.createElement('button');
    button.className = 'family';
    button.textContent = family.name;
    button.setAttribute('aria-label', 'Explore ' + family.name);
    position(button, family.labelAge, family.labelY);
    button.addEventListener('click', () => {
      zoom = 2.35;
      updateScale();
      viewport.scrollLeft = x(family.focusAge) / 1000 * byId('chart').clientWidth - viewport.clientWidth / 2;
      viewport.scrollTop = family.focusY / 580 * byId('chart').clientHeight - viewport.clientHeight / 2;
      viewport.focus({ preventScroll: true });
    });
    byId('families').append(button);
  }
  selectSpecies(selected);
}

function updateScale() {
  if (mapMode) return;
  const chart = byId('chart');
  chart.style.width = viewport.clientWidth * zoom + 'px';
  chart.style.height = viewport.clientHeight * zoom + 'px';
  chart.dataset.detail = zoom >= 3.5 ? 'fossils' : zoom >= 1.55 ? 'species' : 'outline';
  chart.style.setProperty('--leaf-size',Math.min(102, Math.max(22, viewport.clientWidth*.037)*Math.sqrt(zoom))+'px');
  byId('zoom-out').disabled = zoom <= 1;
  byId('zoom-in').disabled = zoom >= maxZoom;
  byId('reset-zoom').disabled = zoom <= 1;
  if (mapMode) return;
  const ticks = byId('ticks');
  const grid = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  grid.id = 'time-grid';
  byId('time-grid')?.remove();
  byId('lines').prepend(grid);
  ticks.replaceChildren();
  // Keep tick labels readable as the time axis expands.
  const step = [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2].find(
    interval => interval / 4 * chart.clientWidth * 0.907 >= 72
  ) ?? 2;
  for (let i = 0; i <= Math.round(4 / step); i++) {
    const age = 4 - i * step;
    const tickX = x(age);
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.style.left = tickX / 10 + '%';
    tick.textContent = age === 0 ? 'Today' : age >= 1
      ? Number(age.toFixed(3)) + ' million' : Math.round(age * 1000000).toLocaleString('en-US');
    ticks.append(tick);
    const line = document.createElementNS(grid.namespaceURI, 'line');
    line.setAttribute('class', 'grid');
    line.setAttribute('x1', tickX);
    line.setAttribute('x2', tickX);
    line.setAttribute('y1', 0);
    line.setAttribute('y2', 580);
    grid.append(line);
  }
  byId('zoom-out').disabled = zoom === 1;
  byId('zoom-in').disabled = zoom === maxZoom;
  byId('reset-zoom').disabled = zoom === 1 && viewport.scrollLeft === 0;
}

function zoomAt(factor, offset = viewport.clientWidth / 2, vertical = viewport.clientHeight / 2) {
  cancelAnimationFrame(flight);
  const next = Math.min(maxZoom, Math.max(1, zoom * factor));
  if (next === zoom) return false;
  const fraction = (viewport.scrollLeft + offset) / byId('chart').clientWidth;
  const fractionY = (viewport.scrollTop + vertical) / byId('chart').clientHeight;
  zoom = next;
  updateScale();
  viewport.scrollLeft = fraction * byId('chart').clientWidth - offset;
  viewport.scrollTop = fractionY * byId('chart').clientHeight - vertical;
  return true;
}

viewport.addEventListener('wheel', event => {
  if (!event.deltaY || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
  const delta = Math.max(-400, Math.min(400, event.deltaY * unit));
  if (zoomAt(Math.exp(-delta * 0.0025), event.clientX - viewport.getBoundingClientRect().left, event.clientY - viewport.getBoundingClientRect().top)) {
    event.preventDefault();
  }
}, { passive: false });
// Track the midpoint as well as the separation so two fingers can pan and zoom together.
let pinch;
function gesture(touches) {
  const [a,b]=touches, rect=viewport.getBoundingClientRect();
  return {x:(a.clientX+b.clientX)/2-rect.left,y:(a.clientY+b.clientY)/2-rect.top,
    distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
}
viewport.addEventListener('touchstart',event=>{
  cancelAnimationFrame(flight);
  if (event.touches.length===2) pinch=gesture(event.touches);
},{passive:true});
viewport.addEventListener('touchmove',event=>{
  if (!pinch || event.touches.length!==2) return;
  event.preventDefault();
  const next=gesture(event.touches);
  if (pinch.distance>0) zoomAt(next.distance/pinch.distance,pinch.x,pinch.y);
  viewport.scrollLeft+=pinch.x-next.x;
  viewport.scrollTop+=pinch.y-next.y;
  pinch=next;
},{passive:false});
for (const type of ['touchend','touchcancel']) viewport.addEventListener(type,()=>{pinch=null;});
let drag;
viewport.addEventListener('pointerdown', event => {
  if (zoom === 1 || event.pointerType === 'touch' || event.button !== 0 || event.target.closest('button')) return;
  drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener('pointermove', event => {
  if (!drag) return;
  viewport.scrollLeft = drag.left + drag.x - event.clientX;
  viewport.scrollTop = drag.top + drag.y - event.clientY;
});
viewport.addEventListener('lostpointercapture', () => { drag = null; });
byId('zoom-in').onclick = () => mapMode ? deepMap.zoom(1.5) : zoomAt(1.5);
byId('zoom-out').onclick = () => mapMode ? deepMap.zoom(1/1.5) : zoomAt(1/1.5);
byId('reset-zoom').addEventListener('click', () => {
  if (mapMode) return deepMap.reset();
  cancelAnimationFrame(flight);
  zoom = 1;
  viewport.scrollLeft = 0;
  viewport.scrollTop = 0;
  updateScale();
});
viewport.addEventListener('scroll', () => {
  if (mapMode) return;
  byId('reset-zoom').disabled = zoom === 1 && viewport.scrollLeft === 0;
});
const deepMap=createLifeMap(byId('life-map'),species,inspect,(atRoot,atLimit)=>{
  byId('zoom-out').disabled=atRoot;
  byId('zoom-in').disabled=atLimit;
  byId('reset-zoom').disabled=atRoot;
});
const branchOptions=document.createElement('optgroup');
branchOptions.label='Primate groups';
const livingOptions=document.createElement('optgroup');
livingOptions.label='Living primates';
for(const [id,entry] of Object.entries(livingPrimates)) livingOptions.append(new Option(entry.name,id));
byId('locate').append(livingOptions);
for(const name of deepMap.groups) branchOptions.append(new Option(name,name));
byId('locate').append(branchOptions);
byId('layout').onclick=()=>{
  cancelAnimationFrame(flight);
  mapMode=!mapMode;
  zoom=1;
  livingOptions.disabled=livingOptions.hidden=!mapMode;
  branchOptions.disabled=!mapMode;
  branchOptions.hidden=!mapMode;
  byId('layout').textContent=mapMode?'Human timeline':'Primate canopy';
  drawTree();
  updateScale();
  viewport.scrollTo(0,0);
};
for (const [id,entry] of Object.entries(species).sort((a,b)=>a[1].name.localeCompare(b[1].name))) {
  byId('locate').add(new Option(entry.name,id));
}
byId('locate').onchange=event=>{
  const id=event.target.value;
  if (!id) return;
  if(mapMode) deepMap.locate(id);
  else {
    const entry=species[id];
    selectSpecies(id);
    zoom=3.8;
    updateScale();
    viewport.scrollLeft=x((entry.start+entry.end)/2)/1000*byId('chart').clientWidth-viewport.clientWidth/2;
    viewport.scrollTop=rows[id]/580*byId('chart').clientHeight-viewport.clientHeight/2;
  }
  event.target.value='';
};
drawTree();
updateScale();
new ResizeObserver(updateScale).observe(viewport);

const cards = ['ringtail', 'philippine'].map((id, index) => {
  const card = byId('comparison-card').content.firstElementChild.cloneNode(true);
  card.querySelector('label span').textContent = index === 0 ? 'First specimen' : 'Second specimen';
  const select = card.querySelector('select');
  for (const [key, entry] of Object.entries(profiles)) select.add(new Option(entry.name, key));
  select.value = id;
  select.addEventListener('change', updateComparison);
  byId('pair').append(card);
  return { card, select };
});

function updateComparison() {
  const entries = cards.map(({ select }) => profiles[select.value]);
  cards.forEach(({ card, select }, i) => {
    const entry = entries[i];
    for (const option of select.options) option.disabled = option.value === cards[1 - i].select.value;
    const img = card.querySelector('img');
    img.src = 'images/primates/' + select.value + '.jpg';
    img.alt = entry.name + ' · ' + entry.caption;
    card.querySelector('figcaption').textContent = entry.caption;
    for (const field of ['when', 'where', 'look']) card.querySelector('.' + field).textContent = entry[field];
  });
  if (entries.some(entry => entry.start === undefined)) {
    byId('overlap').textContent = entries.every(entry => entry.when === 'Living today' || entry.end === 0)
      ? 'Both species are alive today.' : '';
    return;
  }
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
