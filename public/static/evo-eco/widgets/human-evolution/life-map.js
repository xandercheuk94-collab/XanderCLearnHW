// Selected nested groups. Omitted taxa and clades make this a teaching map;
// the geometry conveys containment and carries no timescale.
function createLifeMap(host, species, inspect, controls) {
  const group = (name, ...children) => ({name, children});
  const leaf = id => ({id, name: (livingPrimates[id] || species[id]).name});
  const hominins = group('Hominins', ...['Australopithecus','Paranthropus','Homo'].map(genus =>
    group(genus, ...Object.keys(species).filter(id=>species[id].name.startsWith(genus+' ')).map(leaf))));
  const apes = group('Apes', group('Gibbons',leaf('lar'),leaf('siamang')),
    group('Great apes',leaf('orangutan'),group('African great apes',leaf('gorilla'),
      group('Human–chimpanzee clade',group('Pan',leaf('chimp'),leaf('bonobo')),hominins))));
  const root = group('Primates',group('Strepsirrhines',
    group('Lemurs',leaf('ringtail'),leaf('ayeaye'),leaf('sifaka')),group('Lorises',leaf('loris'))),
    group('Haplorhines',group('Tarsiers',leaf('philippine'),leaf('western')),
      group('Simians',group('New World monkeys',leaf('capuchin'),leaf('howler'),leaf('marmoset')),
        group('Catarrhines',group('Old World monkeys',leaf('macaque'),leaf('baboon'),leaf('guereza')),apes))));
  // Spread the six crowns across the opening so each offers a visible entrance.
  const canopy = {
    'Primates':[.08,.50,.90], 'Strepsirrhines':[.22,.22,.45], 'Haplorhines':[.21,.60,.70],
    'Simians':[.32,.68,.60], 'Catarrhines':[.40,.76,.52],
    'Lemurs':[.43,.105,.24,'ringtail','#e7ac6d'], 'Lorises':[.61,.235,.19,'loris','#deb64e'],
    'Tarsiers':[.46,.365,.23,'philippine','#ba9bea'], 'New World monkeys':[.62,.50,.24,'capuchin','#73c6a3'],
    'Old World monkeys':[.57,.68,.24,'macaque','#72c6db'], 'Apes':[.66,.85,.28,'lar','#ef9379'],
  };
  const portraits = {'Gibbons':'siamang','Great apes':'orangutan','African great apes':'gorilla',
    'Human–chimpanzee clade':'bonobo','Pan':'chimp','Hominins':'afarensis',
    'Australopithecus':'africanus','Paranthropus':'boisei','Homo':'sapiens'};
  const nodes = [];
  function place(node, x, y, size, parent) {
    const fixed=canopy[node.name];
    if(fixed) [x,y,size]=fixed;
    Object.assign(node,{x,y,size,parent,color:fixed?.[4] || parent?.color || '#bcbb8b',
      photo:node.id || fixed?.[3] || portraits[node.name], entrance:!!fixed?.[3]});
    nodes.push(node);
    const children = node.children || [];
    children.forEach((value,i) => {
      const child = typeof value === 'string' ? {name:value} : value;
      children[i] = child;
      const f = (i + 0.5) / children.length;
      const scale = Math.min(.47, .84 / children.length);
      place(child, x + size*(.49 + .1*Math.sin(Math.PI*f)), y + size*(f-.5)*.9,
        size*scale, node);
    });
  }
  place(root,.045,.53,.94,null);
  const indexed = new Map(nodes.map(n=>[n.id || n.name,n]));
  const maxScale = 2 / Math.min(...nodes.map(n=>n.size));
  const lines = host.querySelector('svg'), labels = host.querySelector('.life-labels');
  const breadcrumb = document.getElementById('ancestry');
  const svgNS = 'http://www.w3.org/2000/svg';
  let scale=1, cx=.5, cy=.5, frame=0, visible=false, placeName=root;
  const width=()=>host.clientWidth, height=()=>host.clientHeight;
  function setScale(value) { scale=Math.max(1,Math.min(maxScale,value)); }
  function clampCamera() {
    const margin=.5/scale;
    cx=Math.max(margin,Math.min(1-margin,cx));
    cy=Math.max(margin,Math.min(1-margin,cy));
  }
  function render() {
    if (!visible || !width()) return;
    clampCamera();
    const w=width(), h=height();
    const pixelsX=n=>(n-cx)*scale*w+w/2, pixelsY=n=>(n-cy)*scale*h+h/2;
    const paths=document.createDocumentFragment(), buttons=document.createDocumentFragment();
    let nearest=root;
    function branch(x,y,ex,ey,r,color) {
      const path=document.createElementNS(svgNS,'path'), dx=ex-x;
      path.setAttribute('d',`M ${x} ${y-r} C ${x+dx*.49} ${y-r}, ${x+dx*.64} ${ey-r*.32}, ${ex} ${ey-r*.26} L ${ex} ${ey+r*.26} C ${x+dx*.64} ${ey+r*.32}, ${x+dx*.49} ${y+r}, ${x} ${y+r} Z`);
      path.setAttribute('fill',color);
      paths.append(path);
    }
    function visit(n,depth) {
      const extent=n.size*scale, x=pixelsX(n.x), y=pixelsY(n.y);
      if (extent*w<2) return;
      const isGroup=!!n.children;
      if (isGroup && extent>=.56 && cx>=n.x-.07*n.size && cx<=n.x+n.size && Math.abs(cy-n.y)<.52*n.size) nearest=n;
      if (isGroup) for (const child of n.children) {
        const ex=pixelsX(child.x), ey=pixelsY(child.y);
        if (Math.max(x,ex)>=-50 && Math.min(x,ex)<=w+50 && Math.max(y,ey)>=-100 && Math.min(y,ey)<=h+100) {
          branch(x,y,ex,ey,Math.max(.75, Math.min(35,extent*h*.019)),child.color);
        }
        visit(child,depth+1);
      }
      const overview=scale<1.8;
      if(overview && !n.entrance && n!==root) return;
      if(!overview && (extent*w<(isGroup?66:54) || (!n.photo && extent>2))) return;
      if(x < -70 || x>w+12 || y<0 || y>h+10) return;
      const b=document.createElement('button');
      b.type='button'; b.className=isGroup?'clade':'tip';
      b.style.left=x+'px'; b.style.top=y+'px'; b.style.setProperty('--tint',n.color);
      b.dataset.key=n.id || n.name;
      b.setAttribute('aria-label',(isGroup?'Explore ':'Inspect ')+n.name);
      if(n.photo) {
        const img=new Image();
        img.alt=''; img.draggable=false; img.src='images/primates/'+n.photo+'.jpg';
        b.append(img);
      }
      const title=document.createElement('span');
      title.textContent=n.name;
      b.append(title);
      b.onclick=()=>isGroup?fly(n):inspect(n.id);
      buttons.append(b);
    }
    if (pixelsX(root.x)>-50) branch(pixelsX(-.18),pixelsY(.66),pixelsX(root.x),pixelsY(root.y),18,'#baaf80');
    visit(root,0);
    const focusKey=labels.contains(document.activeElement)?document.activeElement.dataset.key:null;
    lines.replaceChildren(paths); labels.replaceChildren(buttons);
    if (focusKey) Array.from(labels.children).find(b=>b.dataset.key===focusKey)?.focus({preventScroll:true});
    placeName=scale<1.8 ? root : nearest;
    host.dataset.overview = scale<1.8;
    const path=[];
    for (let n=placeName;n;n=n.parent) path.unshift(n.name);
    breadcrumb.textContent=path.slice(-4).join(' › ');
    breadcrumb.title=path.join(' › ');
    controls(scale<=1,scale>=maxScale);
  }
  function fly(n) {
    cancelAnimationFrame(frame);
    const from={cx,cy,scale}, target=Math.min(maxScale,1/n.size);
    const tx=n.x+n.size*(n.children?.length ? .41 : .08), ty=n.y;
    const start=performance.now();
    function step(now) {
      const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/750);
      const ease=t*t*(3-2*t);
      setScale(from.scale*Math.pow(target/from.scale,ease));
      // Interpolate in screen space so distant targets stay in view on long flights.
      const k=Math.abs(target-from.scale)<.000001?ease:(1/from.scale-1/scale)/(1/from.scale-1/target);
      cx=from.cx+(tx-from.cx)*k; cy=from.cy+(ty-from.cy)*k;
      render();
      if(t<1) frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  function zoom(factor,px=width()/2,py=height()/2) {
    cancelAnimationFrame(frame);
    const before=scale; setScale(scale*factor);
    cx+=(px/width()-.5)*(1/before-1/scale);
    cy+=(py/height()-.5)*(1/before-1/scale);
    render();
  }
  host.addEventListener('wheel',e=>{
    if(!e.deltaY)return;
    const rect=host.getBoundingClientRect();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height():1);
    if ((scale===1 && delta>0)||(scale===maxScale && delta<0))return;
    e.preventDefault();zoom(Math.exp(-Math.max(-400,Math.min(400,delta))*.0025),e.clientX-rect.left,e.clientY-rect.top);
  },{passive:false});
  const contacts=new Map();
  let dragged=false;
  function gesture(){
    const [a,b]=contacts.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,d:0};
  }
  host.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    cancelAnimationFrame(frame);
    if(!contacts.size)dragged=false;
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(!e.target.closest('button'))host.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove',e=>{
    if(!contacts.has(e.pointerId))return;
    const a=gesture(); contacts.set(e.pointerId,{x:e.clientX,y:e.clientY}); const b=gesture();
    if(a.x===b.x && a.y===b.y && a.d===b.d)return;
    dragged=true; host.setPointerCapture(e.pointerId);
    const rect=host.getBoundingClientRect();
    if(a.d && b.d)zoom(b.d/a.d,a.x-rect.left,a.y-rect.top);
    cx+=(a.x-b.x)/(width()*scale);cy+=(a.y-b.y)/(height()*scale);render();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,e=>contacts.delete(e.pointerId));
  host.addEventListener('click',e=>{if(dragged && e.detail){e.preventDefault();e.stopPropagation();}},{capture:true});
  host.addEventListener('keydown',e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;e.preventDefault();cx+=delta[0]*.15/scale;cy+=delta[1]*.15/scale;render();
  });
  new ResizeObserver(render).observe(host);
  return {show(on){visible=on;host.hidden=!on;cancelAnimationFrame(frame);if(on)render();},
    reset(){cancelAnimationFrame(frame);scale=1;cx=cy=.5;render();},zoom,
    locate(key){const n=indexed.get(key);if(n)fly(n);},
    groups:nodes.filter(n=>n.children).map(n=>n.name)};
}
