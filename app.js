'use strict';
const $ = id => document.getElementById(id);
const source = window.WEBSITE_DATA;
const methods = ['C','DR','DL'];
const names = { C:'Centralized', DR:'D-rule', DL:'D-learn', BC:'Behavior Cloning',
  LR:'Latest Reports', BP:'Buffered Planning', BLC:'Buffered + Local Charging', BPred:'Battery Prediction' };
const accents = { C:'#315AC8', DR:'#087D72', DL:'#7442d7', LR:'#657e71', BP:'#50836f', BLC:'#237d65', BPred:'#125847' };
const descriptions = {N0:'Ideal links',N2:'30% packet loss',N4:'3 ticks of delay',N5:'Temporary blackout'};
const parameters = ['network','robots','stations','energy','family'];
const pageSize = 15;
let runPage = 0;
const int = new Intl.NumberFormat('en-US');
const fmt = (n,d=2) => new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const ratio = (x,n) => n?100*x/n:0;
const pct = (x,n) => n?fmt(ratio(x,n),1)+'%':'NA';
const add = (rows,key) => rows.reduce((total,row)=>total+row[key],0);
const markupText = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function bar(value,color) {
  return '<div class="bar" aria-hidden="true" style="--accent:'+color+'"><span style="width:'+value+'%"></span></div>';
}

function selection() {
  return source.confirmatory.filter(r=>r.branch==='B'&&parameters.every(k=>!$(k).value||String(r[k])===$(k).value));
}

function summarize(data,id) {
  const rows=data.filter(r=>r.method===id);
  const waits=rows.flatMap(r=>r.waits).sort((a,b)=>a-b);
  const j=(waits.length-1)*.95;
  const p95=waits.length?waits[Math.floor(j)]+(waits[Math.ceil(j)]-waits[Math.floor(j)])*(j%1):null;
  return { id, rows, teams:rows.filter(r=>r.success).length,n:rows.length,qualified:add(rows,'qualified_exits'),
    population:add(rows,'robots'), dead:add(rows,'dead'),unserved:add(rows,'unserved'),
    violations:add(rows,'violations'), max:waits.length?waits.at(-1):null, p95, served:waits.length };
}

function comparison(data,left,right) {
  const key = row => JSON.stringify([row.case,row.input_hash,row.network,row.network_seed]);
  const groups = {both:0,left:0,right:0,neither:0,deltas:[]};
  const first=data.filter(r=>r.method===left),second=data.filter(r=>r.method===right);
  const lookup=new Map(second.map(r=>[key(r),r]));
  if(first.length!==lookup.size||second.length!==lookup.size)throw Error('Unmatched results');
  for(const row of first){
    const other=lookup.get(key(row));
    if(!other)throw Error('Missing matched benchmark input');
    if(row.success&&other.success){groups.both++;groups.deltas.push(other.makespan-row.makespan);}
    else if(row.success)groups.left++;
    else if(other.success)groups.right++;
    else groups.neither++;
  }
  return groups;
}

function renderRuns(data){
  const pageCount=Math.ceil(data.length/pageSize);
  const start=runPage*pageSize;
  $('matched-runs').innerHTML=data.slice(start,start+pageSize).map(row=>'<tr><th scope="row">'+row.job_id+
    '<small>'+markupText(row.case)+'</small></th><td>'+names[row.method]+'</td><td>'+row.network+'</td><td>'+
    row.qualified_exits+'/'+row.robots+'</td><td>'+outcome(row)+'</td><td>'+row.ticks+'</td></tr>').join('');
  $('run-page').textContent=pageCount?'Page '+(runPage+1)+' / '+pageCount+' · '+data.length+' runs':'No runs';
  $('run-prev').disabled=runPage===0;
  $('run-next').disabled=runPage+1>=pageCount;
}

function renderResults() {
  const data=selection();
  const stats=methods.map(method=>summarize(data,method));
  $('sample-count').textContent=stats[0].n?
    stats[0].n+' matched '+(stats[0].n===1?'case':'cases')+' per method · '+int.format(stats[0].population)+' robot starts per method':
    'No matched results for this selection.';
  $('scores').innerHTML=stats.map(s=>'<article class="score" style="--accent:'+accents[s.id]+'"><h3>'+names[s.id]+'</h3>'+
    '<span class="score-measure">Qualified teams</span><div class="score-val"><strong>'+s.teams+' / '+s.n+'</strong><span>'+pct(s.teams,s.n)+'</span></div>'+
    bar(ratio(s.teams,s.n),accents[s.id])+'<span class="score-measure">Qualified robot exits</span><div class="score-val"><strong>'+
    int.format(s.qualified)+' / '+int.format(s.population)+'</strong><span>'+pct(s.qualified,s.population)+'</span></div>'+
    bar(ratio(s.qualified,s.population),accents[s.id])+'</article>').join('');
  $('service').innerHTML=stats.map(s=>'<tr><th scope="row" style="color:'+accents[s.id]+'">'+names[s.id]+'</th><td>'+s.dead+
    '</td><td>'+s.unserved+'</td><td>'+(s.max===null?'NA':s.max)+'</td><td>'+(s.p95===null?'NA':fmt(s.p95,1))+
    '</td><td>'+s.violations+'</td></tr>').join('');
  const [a,b]=$('pair').value.split(',');
  const pair=comparison(data,a,b);
  const mean=pair.both?pair.deltas.reduce((sum,d)=>sum+d,0)/pair.both:null;
  const groups=[[pair.both,'Both qualify'],[pair.left,names[a]+' only'],[pair.right,names[b]+' only'],[pair.neither,'Neither qualifies']];
  $('paired').innerHTML='<div class="paired-grid">'+groups.map(([n,label])=>'<div class="pair-cell"><strong>'+n+'</strong>'+
    label+'</div>').join('')+'</div><p class="fine" id="paired-mean">'+(mean===null?
    'The two methods had no successful runs in common.':
    '<strong>'+(mean>0?'+':mean<0?'−':'')+fmt(Math.abs(mean))+' ticks</strong> '+names[b]+' minus '+names[a]+
    ', averaged over '+pair.both+' joint '+(pair.both===1?'success':'successes')+'.')+'</p>';
  const served=stats.map(s=>names[s.id]+' '+int.format(s.served)).join(' · ');
  $('service').closest('article').querySelector('.fine').textContent='Waiting time runs from request to first charge, in ticks. Requests served · '+served+'.';
  refreshUrl();runPage=0;
  renderRuns(data);
}

function initResults() {
  const choices={
    network:[['','All networks'],...Object.entries(descriptions).map(([id,label])=>[id,id+' · '+label])],
    robots:[['','All sizes'],...['16','32','50'].map(n=>[n,n+' robots'])],
    stations:[['','All counts'],['4','4 ports'],['8','8 ports']],
    energy:[['','Both levels'],['nominal','Nominal'],['tight','Limited']],
    family:[['','All families'],...Array.from(new Set(source.confirmatory.filter(r=>r.branch==='B').map(r=>r.family))).sort().map(x=>[x,x])]
  };
  for(const key of parameters){
    const select=$(key);
    for(const [value,label] of choices[key]) select.add(new Option(label,value));
    select.addEventListener('change',renderResults);
  }
  restore();
  $('pair').addEventListener('change',renderResults);
  $('run-prev').addEventListener('click',()=>{if(runPage>0){runPage--;renderRuns(selection());}});
  $('run-next').addEventListener('click',()=>{if(!$('run-next').disabled){runPage++;renderRuns(selection());}});
  $('filters').addEventListener('submit',event=>event.preventDefault());
  $('clear').addEventListener('click',()=>{
    parameters.forEach(id=>$(id).value='');
    $('pair').value='C,DR';
    renderResults();
  });
  const small=source.confirmatory.filter(r=>r.branch==='A');
  $('small-holdout').textContent=['DR','BC','DL'].map(key=>{
    const s=summarize(small,key);return names[key]+' '+s.teams+'/'+s.n;
  }).join(' · ');
  renderResults();
}

const labelByScene={
 'n2-main':'N2 · Packet loss','n0':'N0 · Reliable links','n4':'N4 · 3-tick delay','n5':'N5 · Outage',
 'n2-counterexample':'N2 · Only D-rule succeeds','prediction-gain':'231 · Prediction gain','prediction-regression':'327 · Only BLC succeeds'
};
function selectReplay(id,scroll=false) {
  if(!Object.hasOwn(labelByScene,id))return;activeScene=id;
  const frame=$('replay-frame');
  for(const button of document.querySelectorAll('[data-replay]')){
    button.setAttribute('aria-pressed',String(button.dataset.replay===id));
  }
  if(scroll)frame.loading='eager';
  frame.contentWindow?.postMessage({type:'charging-select',id},'*');
  $('open-replay').href='replay/index.html'+'#'+id; refreshUrl();
  if(scroll)$('replays').scrollIntoView();
}
function initReplays() {
  const frame=$('replay-frame');
  const requested=query.get('replay');
  const initial=Object.hasOwn(labelByScene,requested)?requested:'n0';
  if(initial!=='n0')frame.src=frame.getAttribute('src').split('#')[0]+'#'+initial;
  function setHeight(value){
    const height=Number(value);
    if(Number.isFinite(height)&&height>=350&&height<5000)frame.style.height=Math.ceil(height+2)+'px';
  }
  window.addEventListener('message',event=>{
    if(event.source!==frame.contentWindow)return;
    if(event.data?.type==='charging-size')setHeight(event.data.height);
    if(event.data?.type==='charging-scene'){
      const id=event.data.id;
      if(!Object.hasOwn(labelByScene,id))return;activeScene=id;
      for(const button of document.querySelectorAll('[data-replay]'))button.setAttribute('aria-pressed',String(button.dataset.replay===id));
      $('open-replay').href='replay/index.html'+'#'+id; refreshUrl();
    }
  });
  for(const entry of source.catalog){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.replay=entry.id;
    button.textContent=labelByScene[entry.id];
    button.onclick=()=>selectReplay(entry.id);
    $(['n2-main','n0','n4','n5'].includes(entry.id)?'primary-replays':'other-replays').append(button);
  }
  for(const button of document.querySelectorAll('[data-case]'))button.onclick=()=>selectReplay(button.dataset.case,true);
  frame.addEventListener('load',()=>selectReplay(activeScene));
  selectReplay(initial);
}

function initAblation(){
  const selector=$('dev-network');
  for(const [key,value] of Object.entries(descriptions))selector.add(new Option(key+' · '+value,key));
  selector.value='N4';
  function render(){
    const network=selector.value;
    const order=['C','LR','BP','BLC','BPred','DR','DL'];
    const rows=source.development.filter(row=>row.network===network);
    for(const k of ['C','BLC','BPred']){
      const row=rows.find(r=>r.code===k);
      $('q-'+k).textContent=row.teams+' / '+row.n;
    }
    const pairs=k=>source.devPairs.find(r=>r.network===network&&r.left===k&&r.right==='BPred');
    const origins=pairs('C'), delta=pairs('BLC');
    const describe=(r,label)=>{
      const more=Number(r.only_right), fewer=Number(r.only_left);
      if(!more&&!fewer)return vi?label+' và BPred đạt chuẩn trong cùng '+r.both+' kịch bản.':label+' and BPred succeeded in the same '+r.both+' cases.';
      const count=x=>x+(x===1?' case':' cases');
      if(vi)return 'So với '+label+', BPred giúp cả đội đạt chuẩn thêm ở '+more+' kịch bản'+(fewer?', nhưng không hoàn thành '+fewer+' kịch bản mà '+label+' đã đạt.':'.');
      return 'BPred succeeded in '+count(more)+' that '+label+' failed to complete'+(fewer?' and failed in '+count(fewer)+' that '+label+' completed.':'.');
    };
    $('versus').textContent=network+' · '+describe(origins,vi?'C gốc':'original C');
    $('increment').textContent=describe(delta,'BLC');
    $('dev-pair').textContent=vi?
      network+' · Cùng đạt ở '+delta.both+' kịch bản, chỉ BLC đạt ở '+delta.only_left+', chỉ BPred đạt ở '+delta.only_right+', cả hai không đạt ở '+delta.neither+'.':
      network+' · Both succeeded in '+delta.both+', BLC alone in '+delta.only_left+', BPred alone in '+delta.only_right+' and neither in '+delta.neither+'.';
  }
  selector.onchange=render;
  render();
}

const stages=[
  [
    "Expert",
    "How does the expert choose?",
    "The centralized expert (CE) sees the whole fleet. Each training label records which port it assigned to a robot or whether it deferred the decision."
  ],
  [
    "Local input",
    "What can a robot observe?",
    "We pair each label with information available to the robot at that moment, including its charge, candidate ports and incoming messages. One scoring model evaluates every port."
  ],
  [
    "BC",
    "Learning to imitate the expert",
    "We trained on 862 examples and used 176 for validation. A neural network with 31 inputs and two hidden layers of 128 and 64 units scores each choice. We trained it on a CPU using AdamW."
  ],
  [
    "DAgger",
    "Learning from the robot’s own decisions",
    "We let the trained policy control the robots, then asked the expert to reassess 698 situations in the first round. Of these, 330 yielded usable labels for further training."
  ],
  [
    "Validation",
    "Why keep the first round?",
    "Validation loss fell from 0.591 to 0.571 in round two, but successful runs fell from 13 of 15 to 11 of 15. We kept the first-round model."
  ],
  [
    "Deployment",
    "Choosing a port independently",
    "D-learn uses the saved model to choose a port or defer without contacting the expert. The same movement and safety checks apply as in D-rule."
  ]
];
function initTraining(){
  const nav=$('training-nav');
  const card=$('training-detail');
  function render(i){
    for(const [idx,b] of [...nav.children].entries())b.setAttribute('aria-pressed',String(idx===i));
    const [,title,desc]=stages[i];
    card.innerHTML='<h4>'+title+'</h4><p>'+markupText(desc)+'</p>';
    if(i===0)card.insertAdjacentHTML('beforeend','<a href="data/training-examples.json">View two training examples ↗</a>');
    if(i===1)card.insertAdjacentHTML('beforeend','<a href="data/localview-tick-7.json">See what robot 5 observed ↗</a>');
    if(i===4)card.insertAdjacentHTML('beforeend','<a href="data/model-evidence.json">View model settings and validation results ↗</a>');
  }
  stages.forEach(([label],i)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.onclick=()=>render(i);
    nav.append(button);
  });
  render(0);
}


initTraining();
initResults();
initReplays();
initAblation();
initImpact();
