'use strict';

const $ = id => document.getElementById(id);
const paths = {
  book:'<path d="M12 6C9 4 6 3.7 2 4.5v15c4-.8 7-.5 10 1.5 3-2 6-2.3 10-1.5v-15C18 3.7 15 4 12 6v15"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4.5m0 3.5h.01"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2.5"/>',
  repeat:'<path d="m15 2 3 3-3 3M18 5H7a4 4 0 0 0-4 4v3m6 10-3-3 3-3m-3 3h11a4 4 0 0 0 4-4v-3"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',
  play:'<path fill="currentColor" d="M5 4q0-2 2-1l13 8q1.5 1 0 2L7 21q-2 1-2-1z"/>',
  pause:'<path stroke-width="5" d="M7 5v14M17 5v14"/>',
  prev:'<path stroke-width="3" d="M5 5v14"/><path fill="currentColor" d="M19 5q0-2-2-1L7 11q-1 1 0 2l10 7q2 1 2-1z"/>',
  skip:'<path stroke-width="3" d="M19 5v14"/><path fill="currentColor" d="M5 5q0-2 2-1l10 7q1 1 0 2L7 20q-2 1-2-1z"/>',
  metro:'<path d="M13.5 3h-5L3 21h17l-2.2-7M9 17 20 4m-4 2 3 2M5 16h13"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2.4 7M3 4v7h7"/>',
  pencil:'<path d="m14.5 5.5 4 4M4 16 16.7 3.3a2.8 2.8 0 0 1 4 4L8 20l-5 1z"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

function ribbons(side) {
  let lines = '';
  for (let i = 0; i < 28; i++) {
    const t = i / 27;
    const path = 'M-8 '+(164+138*t)+' C80 '+(105+238*t)+' 115 '+(318-257*t)+' 266 '+(175+51*t);
    lines += '<path d="'+path+'" opacity="'+(0.28+0.35*Math.abs(t-.5))+'"/>';
  }
  $(side).innerHTML = lines;
}
ribbons('wavesLeft');
ribbons('wavesRight');

// The strings run from low E to high E. The second row specifies left-hand fingers.
const chords = {
  C:['x32010','032010'], Dm:['xx0231','000231'], Em:['022000','023000'], F:['133211','134211',true],
  G:['320003','210003'], Am:['x02210','002310'], Bdim:['x20431','020431'],
  Cmaj7:['x32000','032000'], Dm7:['xx0211','000211',true], Em7:['022030','012030'],
  Fmaj7:['xx3210','003210'], G7:['320001','320001'], Am7:['x02010','002010'], 'Bm7♭5':['x20201','020301'],
  D:['xx0232','000132'], E:['022100','023100'], A:['x02220','001230'], Bm:['x24432','013421',true],
  Cadd9:['x32033','021034'], A7:['x02020','002030'], B7:['x21202','021304'], C7:['x32310','032410'],
  D7:['xx0212','000213'], E7:['020100','020100']
};
const smallF=['xx3211','003211',true];
const shapeFor = name => name==='F' && fShape==='small' ? smallF : chords[name];
function pickingPattern(name) {
  if (name==='Dm') return [4,3,1,2,3];
  const root=6-shapeFor(name)[0].search(/[0-9]/);
  return [root,4,1,2,3];
}
const defaultPreset='C 调常用';
const presets = {
  [defaultPreset]:['C','Dm','Em','F','G','Am','G7'],
  'C 调七和弦':['Cmaj7','Dm7','Em7','Fmaj7','G7','Am7','Bm7♭5'],
  '经典流行':['C','G','Am','F'], '入门双和弦':['Em','Am'], '小调练习':['Am','Dm','Em','Am7'],
  '民谣常用':['G','D','Em','C'], '基础三和弦':['A','D','E'], '轻松弹唱':['C','Am','Dm','G7']
};
const customName = '自定义';
const storageKey = 'chord-room-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const valid = a => Array.isArray(a) && a.length >= 2 && a.length <= 8 && a.every(n => Object.hasOwn(chords,n));
let custom = valid(saved.custom) ? saved.custom : null;
const upgraded=saved.version===2;
let preset = upgraded && (Object.hasOwn(presets,saved.preset) || (saved.preset === customName && custom)) ? saved.preset : defaultPreset;
let sequence = presets[preset] || custom;
let bpm = Number.isInteger(saved.bpm) && saved.bpm >= 30 && saved.bpm <= 200 ? saved.bpm : 60;
let duration = upgraded && [1,2,3,4,5,6,8].includes(saved.duration) ? saved.duration : 5;
const picking = () => duration===5;
let demo = saved.demo !== false;
let fShape = saved.fShape==='small' ? 'small' : 'full';
let metronome = saved.metronome !== false;
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify({version:2,custom,preset,bpm,duration,metronome,demo,fShape})); } catch {}
}

function diagram(name) {
  const [frets, fingers, barre] = shapeFor(name);
  const marks = [], grid = [];
  const x = string => 20+28*string;
  const y = fret => 28+34*fret;
  const label = name+' 和弦，六弦到一弦依次为 '+[...frets].map(f => f==='x'?'不弹':f==='0'?'空弦':f+' 品').join('，');
  for (let i=0;i<=4;i++) {
    grid.push(`<path d="M20 ${y(i)}H160" stroke-width="${i?1.35:4.5}" opacity="${i?.64:1}"/>`);
  }
  if (barre) {
    const start = x(frets.indexOf(frets[5]));
    marks.push(`<rect x="${start-11.5}" y="${y(+frets[5]-.5)-11.5}" width="${160-start+23}" height="23" rx="11.5" fill="var(--finger)"/>`);
  }
  [...frets].forEach((f,i) => {
    const p = x(i);
    grid.push(`<path data-string="${6-i}" d="M${p} 28V164" stroke-width="${2.2-i*.18}" opacity=".88"/>`);
    marks.push(`<text data-string="${6-i}" x="${p}" y="189" fill="currentColor" opacity=".77">${'EADGBE'[i]}</text>`);
    if (f==='0') marks.push(`<circle cx="${p}" cy="11" r="4.8" fill="none" stroke="currentColor" stroke-width="1.9"/>`);
    else if (f==='x') marks.push(`<path d="M${p-4.5} 6.5l9 9m0-9-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`);
    else if (!barre || fingers[i]!=='1' || i===frets.indexOf(frets[5])) {
      marks.push(`<g transform="translate(${p} ${y(+f-.5)})"><circle r="11.6" fill="var(--finger)"/><text y="5" font-size="14" fill="#2c211a" font-weight="bold">${fingers[i]}</text></g>`);
    }
  });
  return `<svg viewBox="0 0 180 196" role="img" aria-label="${label}" class="diagram" text-anchor="middle"><g stroke="currentColor" stroke-linecap="round">${grid.join('')}</g>${marks.join('')}</svg>`;
}

let context, toastTimeout;
function notify(message) {
  clearTimeout(toastTimeout);
  $('notice').textContent = message;
  toastTimeout=setTimeout(() => $('notice').textContent='',2400);
}
function initSound() {
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state==='suspended') context.resume().catch(()=>notify('请允许浏览器播放声音'));
  } catch { notify('浏览器无法播放声音，可跟随亮点练习'); }
}
function clickBeat() {
  if (!context) return;
  if (picking() && demo) {
    const name=sequence[index];
    playString(name,pickingPattern(name)[beat],backing,context.currentTime);
  }
  if (!metronome) return;
  const at = context.currentTime;
  const osc = context.createOscillator(), gain=context.createGain();
  osc.frequency.value = beat===0 ? 1240 : 850;
  gain.gain.setValueAtTime(.001,at);
  gain.gain.linearRampToValueAtTime(picking() && demo ? .075 : .24,at+.002);
  gain.gain.exponentialRampToValueAtTime(.0001,at+.063);
  osc.connect(gain).connect(context.destination);
  osc.start(at);
  osc.stop(at+.07);
}

// Cache the damped delay loop for each pitch so later beats only start a source.
const buffers=new Map();
let strum, backing;
function stopBus(bus) {
  if (bus) bus.gain.setTargetAtTime(0,context.currentTime,.012);
}
function output(level) {
  const bus=context.createGain();
  bus.gain.value=level;
  bus.connect(context.destination);
  return bus;
}
function playString(name,string,bus,start) {
  const i=6-string;
  const midi=[40,45,50,55,59,64][i]+Number(shapeFor(name)[0][i]);
  if (!buffers.has(midi)) {
    const rate=context.sampleRate;
    const period = rate / (440*Math.pow(2,(midi-69)/12));
    const n = Math.floor(period), fraction=period-n;
    const buffer=context.createBuffer(1,Math.ceil(rate*2.8),rate);
    const samples=buffer.getChannelData(0);
    let mean=0;
    for (let k=0;k<n;k++) {
      samples[k]=(Math.random()-.5)*.72+.37*Math.sin(2*Math.PI*k/n);
      mean+=samples[k]/n;
    }
    for (let k=0;k<n;k++) samples[k]-=mean;
    for (let k=n;k<samples.length;k++) {
      const a=k-n;
      const value=samples[a]*(1-fraction)+(samples[a-1]||0)*fraction;
      samples[k]=(.6*value+.2*(samples[a+1]+(samples[a-1]||0)))*.996;
    }
    for (let k=0;k<samples.length;k++) samples[k]*=Math.min(1,k/70)*Math.exp(-k/(rate*1.2));
    buffers.set(midi,buffer);
  }
  const source=context.createBufferSource();
  source.buffer=buffers.get(midi);
  source.connect(bus);
  source.start(start);
}
function preview(name,button) {
  pause();
  initSound();
  if (!context) return;
  stopBus(strum);
  strum=output(picking()?.65:.3);
  const pattern=pickingPattern(name);
  const strings=picking() ? pattern : Array.from({length:pattern[0]},(_,i)=>pattern[0]-i);
  const spacing=picking() ? Math.min(.55,interval()/1000) : .034;
  const at=context.currentTime+.025;
  strings.forEach((string,i)=>playString(name,string,strum,at+i*spacing));
  button.classList.add('ringing');
  setTimeout(()=>button.classList.remove('ringing'),1000*strings.length*spacing+250);
}

let index=0, beat=0, rounds=0, running=false, started=false;
let elapsed=0, lastTime=0, fraction=0, tickHandle;
const dialog=document.querySelector('dialog');
const interval=()=>60000/bpm;
function renderTempo() {
  $('speed').value=bpm;
  $('slower').disabled=bpm<=30;
  $('faster').disabled=bpm>=200;
  $('demo').innerHTML=icon(demo?'sound':'muted');
  $('demo').title=demo?'关闭拨弦示范':'开启拨弦示范';
  $('demo').setAttribute('aria-pressed',demo);
  $('metro').setAttribute('aria-checked',metronome);
}
function renderProgress() {
  const seconds=Math.floor(elapsed/1000);
  const time=[Math.floor(seconds/60),seconds%60].map(t=>String(t).padStart(2,'0')).join(':');
  if ($('time').textContent!==time) $('time').textContent=time;
  $('rounds').textContent=rounds;
}
function renderTransport() {
  $('play').innerHTML=running ? icon('pause')+'暂停练习' : icon('play')+(started?'继续练习':'开始练习');
}
function renderBeat() {
  if (picking()) {
    const string=pickingPattern(sequence[index])[beat];
    const finger=['','无名指','中指','食指','拇指','拇指','拇指'][string];
    $('finger').textContent=string+' 弦 · '+finger;
    [...$('notes').children].forEach((note,i)=>note.classList.toggle('active',i===beat));
    $('nowGrid').querySelectorAll('[data-string]').forEach(el=>el.classList.toggle('plucked',+el.dataset.string===string));
  }
  [...$('beats').children].forEach((dot,i)=>{
    dot.classList.toggle('hit',i<=beat);
    dot.classList.toggle('lit',i===beat);
  });
  [...$('sequence').children].forEach((tile,i)=>{
    if (i===index) tile.setAttribute('aria-current','step');
    else tile.removeAttribute('aria-current');
    tile.querySelectorAll('i').forEach((bar,j)=>bar.classList.toggle('on',i===index && j<=beat));
  });
}
function renderPair() {
  $('duration').options[0].textContent=sequence[index]==='Dm' ? 'Dm 43123' : '根音 4123';
  if (picking()) {
    $('notes').innerHTML=pickingPattern(sequence[index]).map((n,i)=>
      `<span title="${i?'':'根音 · '}${n} 弦">${n}</span>`).join('');
  }
  [index,(index+1)%sequence.length].forEach((n,i)=>{
    const name=sequence[n], slot=i?'next':'now';
    $(slot).textContent=name;
    $(slot).classList.toggle('wide',name.length>3);
    $(slot+'Grid').innerHTML=diagram(name);
    const listen=$(i?'listenNext':'listenNow');
    listen.title='试听 '+name;
    listen.setAttribute('aria-label',listen.title);
    listen.onclick=()=>preview(name,listen);
  });
  renderBeat();
}
function renderSequence() {
  document.querySelector('.stage').classList.toggle('picking',picking());
  const dots='<i></i>'.repeat(duration);
  $('duration').value=duration;
  $('beats').innerHTML=dots;
  $('beats').classList.toggle('many',duration>4);
  const seq=$('sequence');
  seq.style.setProperty('--columns',sequence.length);
  seq.classList.toggle('long',sequence.length>4);
  seq.innerHTML=sequence.map((name,n)=>`<button class="tile" title="切换到 ${name}" aria-label="第 ${n+1} 个和弦 ${name}">${name}<span>${dots}</span></button>`).join('');
  [...seq.children].forEach((el,n)=>el.onclick=()=>jump(n));
  renderPair();
}
function renderPresets() {
  $('preset').replaceChildren(...Object.keys(presets).map(n=>new Option(n,n)));
  if (custom) $('preset').add(new Option(customName,customName));
  $('preset').value=preset;
}

// Advance by actual elapsed time to keep the metronome from accumulating timer drift.
function advance() {
  const now=performance.now(), delta=now-lastTime;
  lastTime=now;
  elapsed+=delta;
  fraction+=delta/interval();
  if (fraction>=1) {
    const count=Math.floor(fraction);
    fraction-=count;
    const position=index*duration+beat+count;
    rounds+=Math.floor(position/(duration*sequence.length));
    beat=position%duration;
    const next=Math.floor(position/duration)%sequence.length;
    if (next!==index) { index=next; renderPair(); }
    else renderBeat();
    clickBeat();
  }
  renderProgress();
}
function tick() {
  if (!running) return;
  advance();
  tickHandle=setTimeout(tick,Math.max(2,Math.min(150,(1-fraction)*interval())));
}
function pause() {
  if (!running) return;
  clearTimeout(tickHandle);
  advance();
  running=false;
  stopBus(backing);
  renderTransport();
}
function togglePlay() {
  if (running) { pause(); return; }
  stopBus(strum);
  if (metronome || (picking() && demo)) initSound();
  if (context) backing=output(.65);
  if (!started || fraction===0) clickBeat();
  running=started=true;
  lastTime=performance.now();
  renderTransport();
  tick();
}
function jump(n) {
  if (running) { clearTimeout(tickHandle); advance(); }
  stopBus(strum);
  if (running && context) { stopBus(backing); backing=output(.65); }
  index=(n+sequence.length)%sequence.length;
  beat=fraction=0;
  renderPair();
  if (running) { clickBeat(); tick(); }
}
function reset() {
  pause();
  stopBus(strum);
  elapsed=rounds=index=beat=fraction=0;
  started=false;
  renderProgress();
  renderTransport();
  renderSequence();
}
function setBpm(value) {
  if (running) { clearTimeout(tickHandle); advance(); }
  bpm=Math.min(200,Math.max(30,Math.round(value || bpm)));
  renderTempo();
  if (running) tick();
  save();
}
function choose(name) {
  pause();
  preset=name;
  sequence=presets[name] || custom;
  renderPresets();
  reset();
  save();
}
$('play').onclick=togglePlay;
$('prev').onclick=()=>jump(index-1);
$('skip').onclick=()=>jump(index+1);
$('reset').onclick=reset;
$('slower').onclick=()=>setBpm(bpm-5);
$('faster').onclick=()=>setBpm(bpm+5);
$('speed').onfocus=()=> $('speed').select();
$('speed').onchange=e=>setBpm(Number(e.target.value));
$('speed').onkeydown=e=>{
  if (e.key==='Enter') e.target.blur();
  if (e.key==='ArrowUp' || e.key==='ArrowDown') {
    e.preventDefault();
    setBpm(bpm+(e.key==='ArrowUp'?1:-1));
  }
};
$('metro').onclick=()=>{
  metronome=!metronome;
  if (metronome) initSound();
  renderTempo();
  save();
};
$('demo').onclick=()=>{
  demo=!demo;
  if (demo) initSound();
  stopBus(backing);
  if (context && demo) backing=output(.65);
  renderTempo();
  save();
};
$('duration').onchange=e=>{
  const resume=running;
  pause();
  stopBus(strum);
  duration=Number(e.target.value);
  beat=fraction=0;
  renderSequence();
  if (resume) togglePlay();
  save();
};
$('preset').onchange=e=>choose(e.target.value);
const fControl=document.querySelector('.fShape');
fControl.querySelector('select').value=fShape;
document.addEventListener('change',event=>{
  if (!event.target.matches('.fShape select')) return;
  stopBus(strum);
  fShape=event.target.value;
  fControl.querySelector('select').value=fShape;
  renderPair();
  if (dialog.open) content.querySelector('.sample .diagram').outerHTML=diagram('F');
  save();
});
document.addEventListener('keydown',e=>{
  if (dialog.open || e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code==='Space') {
    if (e.target.matches('button:focus-visible') && e.target!==$('play')) return;
    e.preventDefault();
    if (!e.repeat) togglePlay();
  } else if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    e.preventDefault();
    jump(index+(e.key==='ArrowRight'?1:-1));
  }
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });

const content=$('modalContent');
function modal(title,html) {
  pause();
  stopBus(strum);
  $('modalTitle').textContent=title;
  content.innerHTML=html;
  dialog.showModal();
  dialog.scrollTop=0;
}
dialog.onclose=()=>stopBus(strum);
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  if (e.target!==dialog) return;
  const box=dialog.getBoundingClientRect();
  if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
};
$('guide').onclick=()=>modal('练习指南',`
  <strong>右手拨弦顺序</strong>
  <p>每拍拨一根弦。Dm 弹 4、3、1、2、3 弦，其余和弦弹根音、4、1、2、3 弦。用拇指拨低音弦，用食指、中指、无名指分别拨 3、2、1 弦。弹完第 5 个音，下一拍换和弦。</p>
  <strong>C 大调的根音在哪里？</strong>
  <p>C 和 Am 从 5 弦开始，Dm 从 4 弦开始，Em、G 和 G7 从 6 弦开始。图上高亮的竖线表示右手要拨的弦。</p>
  <strong>F 和弦的两种按法</strong>
  <p>在「和弦进行」或和弦库里切换 F 的指法。大横按用食指横按 1 品的全部六根弦，弹 6、4、1、2、3 弦。小横按用食指横按 1 品的 1、2 弦，跳过 5、6 弦，弹 4、4、1、2、3 弦。</p>
  <strong>先试着换两个和弦</strong>
  <p>在「和弦进行」里选择「入门双和弦」。用 Em 起手，保持中指和无名指的间距，向细弦方向各移动一根弦，再用食指按住 2 弦 1 品，换到 Am。</p>
  <strong>怎样看指法图？</strong>
  <p>从左到右为 6 弦到 1 弦，由粗到细。○ 表示弹空弦，× 表示不弹。数字 1、2、3、4 依次为食指、中指、无名指和小指。长条表示用同一根手指横按多根弦。点击和弦名可以试听。</p>
  <strong>调整速度和练习方式</strong>
  <p>直接输入 30 到 200 之间的 BPM。点击拨弦顺序旁的下拉菜单可以改为按固定拍数换和弦。页面按节拍计时，不监听实际弹奏。</p>
  <strong>练习进度</strong>
  <p>弹完一遍和弦进行计为一轮。点击和弦卡片可以跳到指定位置。切换组合或重置会清零计时和轮数。离开页面或打开指南、编辑器、和弦库时会自动暂停。</p>`);
function chordGrid(handler) {
  const grid=content.querySelector('.grid');
  for (const name of Object.keys(chords)) {
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>handler(name,button);
    grid.append(button);
  }
}
$('library').onclick=()=>{
  modal('和弦库','<div class="sample current"></div><p>选择和弦查看指法，点击上方和弦名试听。</p><div class="grid"></div>');
  chordGrid((name,button)=>{
    stopBus(strum);
    content.querySelector('.selected')?.classList.remove('selected');
    button.classList.add('selected');
    content.querySelector('.sample').innerHTML=`<button class="sound" title="试听 ${name}">${name}${icon('sound')}</button>${diagram(name)}`;
    if (name==='F') {
      const control=fControl.cloneNode(true);
      control.querySelector('select').value=fShape;
      content.querySelector('.sample').append(control);
    }
    const listen=content.querySelector('.sound');
    listen.onclick=()=>preview(name,listen);
  });
  [...content.querySelectorAll('.grid button')].find(b=>b.textContent===sequence[index]).click();
};
$('edit').onclick=()=>{
  const draft=sequence.slice();
  modal('编辑和弦','<p>按练习顺序添加 2 至 8 个和弦。点击已选和弦可移除。</p><div class="draft"></div><div class="grid"></div><div class="actions"><button class="light" id="clear">清空</button><button class="save" id="apply">保存组合</button></div>');
  function update() {
    const list=content.querySelector('.draft');
    list.innerHTML=draft.map(n=>`<button aria-label="移除 ${n}">${n}${icon('x')}</button>`).join('');
    [...list.children].forEach((b,i)=>b.onclick=()=>{draft.splice(i,1);update();});
    content.querySelectorAll('.grid button').forEach(b=>b.disabled=draft.length>=8);
    $('apply').disabled=draft.length<2;
    $('clear').disabled=draft.length===0;
  }
  chordGrid(name=>{draft.push(name);update();});
  $('clear').onclick=()=>{draft.length=0;update();};
  $('apply').onclick=()=>{
    if (!valid(draft)) return;
    custom=draft;
    choose(customName);
    dialog.close();
  };
  update();
};

renderPresets();
renderTempo();
reset();
