'use strict';
const { demos, decisions } = window.CHARGING_LAB;
const names = { C:'Centralized', DR:'D-rule', DL:'D-learn', BLC:'BLC', BPred:'Battery Prediction' };
const colors = { C:'#82aaff', DR:'#51dfc2', DL:'#c6a0ff', BLC:'#51dfc2', BPred:'#c6a0ff' };
const captions={
 "n0": [
  "Mạng ổn định, Centralized về đích trước",
  "Centralized đưa đủ 16 robot đến EXIT ở tick 101, D-learn ở tick 126. D-rule dừng ở tick 96 vì có robot cạn pin. Khi đó, 12 robot đã đến EXIT đủ pin.",
  [
   "D-rule dừng",
   "Centralized hoàn thành",
   "D-learn hoàn thành"
  ]
 ],
 "n2-main": [
  "Mất gói ảnh hưởng thế nào đến từng hệ?",
  "Máy chủ nhận 2.827 trong 4.080 báo cáo nhưng không lần nào đủ 17 báo cáo cùng tick. Với D-rule, 12 robot đến EXIT đủ pin trước khi robot 5 cạn pin. Với D-learn, cả 16 đều đạt.",
  [
   "Đổi cổng lần đầu",
   "D-learn bắt đầu sạc",
   "D-rule dừng",
   "Robot 5 đến EXIT",
   "D-learn hoàn thành",
   "Centralized hết giờ"
  ]
 ],
 "n4": [
  "Khi mỗi chiều truyền tin trễ 3 tick",
  "D-rule đưa cả đội đến EXIT ở tick 122, D-learn ở tick 139. Centralized dừng ở tick 214 vì có robot cạn pin. Chỉ một robot đến EXIT đủ pin.",
  [
   "D-rule hoàn thành",
   "D-learn hoàn thành",
   "Centralized dừng"
  ]
 ],
 "n5": [
  "Cả ba hệ hoàn thành sau khi mạng phục hồi",
  "Mạng ngắt từ tick mạng 30 đến hết tick 49. Cả 16 robot đều đến EXIT đủ pin. D-rule hoàn thành ở tick 112, Centralized ở tick 121 và D-learn ở tick 137.",
  [
   "Bắt đầu ngắt mạng",
   "Kết nối trở lại",
   "D-rule hoàn thành",
   "Centralized hoàn thành",
   "D-learn hoàn thành"
  ]
 ],
 "n2-counterexample": [
  "Chỉ D-rule đưa được cả đội về đích",
  "Với 8 cổng và mức pin ban đầu thấp, D-rule đưa cả 16 robot đến EXIT đủ pin ở tick 107. Khi dừng ở tick 81, D-learn có 11 robot đạt chuẩn. Centralized dừng ở tick 83, chưa có robot nào đạt.",
  [
   "D-learn dừng",
   "Centralized dừng",
   "D-rule hoàn thành"
  ]
 ],
 "prediction-gain": [
  "Lượt 231 · Dự đoán pin giúp tránh nhả cổng sớm",
  "Centralized gốc dừng ở tick 66 vì có robot cạn pin. BLC dừng ở tick 26 khi lệnh nhả cổng bị chặn vì robot 7 mới có 19,98% pin. BPred đưa đủ 16 robot đến EXIT ở tick 190.",
  [
   "So sánh pin robot 7",
   "BLC · Pin còn 19,98%",
   "Chặn lệnh nhả cổng",
   "Centralized gốc dừng",
   "BPred hoàn thành"
  ]
 ],
 "prediction-regression": [
  "Lượt 327 · BLC hoàn thành, BPred dừng sớm",
  "Robot 0 cạn pin ở tick 56 khi dùng BPred. Với BLC, robot 0 bắt đầu sạc từ tick 49 và cả đội đạt chuẩn ở tick 204. Centralized gốc dừng ở tick 66.",
  [
   "Hai lộ trình khác nhau",
   "BLC · Robot 0 tới cổng",
   "BLC · Bắt đầu sạc",
   "BPred · Robot 0 cạn pin",
   "Centralized gốc dừng",
   "BLC hoàn thành"
  ]
 ]
};
for(const item of demos){
 const [title,description,marks]=captions[item.id];
 item.title=title;item.description=description;
 item.marks.forEach((mark,i)=>mark.label=marks[i]);
}
const phase = ['Đang hoạt động', 'Đang sạc', 'Hoàn tất', 'Cạn pin'];
const outcomes = { success:'Đội đạt chuẩn', battery_failure:'Cạn pin', tick_budget:'Hết giờ', veto_early_release:'Lệnh nhả cổng bị chặn' };
const $ = id => document.getElementById(id);
let scene = demos[0], time = 0, selectedRobot = 0, timer = null, panels = [];
const activeSeries = (series, t) => series.states[Math.min(t, series.endTick)];

function visualMap(canvas, series) {
  const layout = scene.geometry;
  const rows = layout.board.length;
  const cols = layout.board[0].length;
  const cell = 30;
  canvas.width = cols*cell; canvas.height = rows*cell;
  const ctx = canvas.getContext('2d');
  const center = ([x,y]) => [(x+.5)*cell,(y+.5)*cell];

  function circle(x,y,r,color) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function label(x,y,letter,color,size) {
    ctx.fillStyle=color;
    ctx.font='bold '+size+'px Segoe UI, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(letter,x,y);
  }
  for (const [y,row] of layout.board.entries()) {
    for (const [x,ch] of [...row].entries()) {
      ctx.fillStyle = ch==='#'?'#4c637d':'#162c45';
      ctx.fillRect(x*cell+1,y*cell+1,cell-2,cell-2);
    }
  }
  for (const station of [...layout.ports,layout.exit]) {
    const [x,y] = center(station);
    const isExit = station===layout.exit;
    ctx.fillStyle=isExit?'#604127':'#124c40';
    ctx.fillRect(x-14,y-14,28,28);
    label(x,y,isExit?'E':'C',isExit?'#ffd288':'#85f8bd',18);
  }
  const end = Math.min(time,series.endTick);
  const [_, robots] = activeSeries(series,time);
  const [x,y,battery,status,target] = robots[selectedRobot];
  const accent = colors[series.method];
  if (end>0) {
    ctx.beginPath();
    for (let tick=0;tick<=end;tick++) {
      const [px,py] = center(series.states[tick][1][selectedRobot]);
      if(tick===0)ctx.moveTo(px,py);
      else ctx.lineTo(px,py);
    }
    ctx.strokeStyle=accent;
    ctx.lineWidth=3;
    ctx.stroke();
  }
  if (target!==null && status===0 && time<series.endTick) {
    const [tx,ty]=center(layout.ports[target]);
    ctx.strokeStyle=accent;ctx.lineWidth=2;
    ctx.strokeRect(tx-14,ty-14,28,28);
  }
  robots.forEach((robot,index)=>{
    if(index===selectedRobot || robot[3]===2)return;
    const [px,py]=center(robot);
    circle(px,py,8,robot[3]===1?'#62e1a9':robot[3]===3?'#ff7c86':'#9fb8d9');
    if(robot[3]===3)label(px,py,'×','#111f36',13);
  });
  const [px,py]=center([x,y]);
  circle(px,py,14,'#f5f9ff');
  circle(px,py,12,status===3?'#ff7c86':status===1||status===2?'#62e1a9':accent);
  label(px,py,selectedRobot,'#081728',15);
  canvas.setAttribute('aria-label',names[series.method]+', robot '+selectedRobot+' tại ô '+x+', '+y+
    ', '+battery.toFixed(2).replace('.',',')+'% pin, '+phase[status]);
}

function chart() {
  const canvas = $('chart'), ctx = canvas.getContext('2d');
  const x0=52, y0=273, width=760, height=242;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font='20px Segoe UI, sans-serif';
  ctx.textAlign='right';
  ctx.textBaseline='middle';
  for(const n of [0,scene.robotCount/2,scene.robotCount]){
    const y=y0-height*n/scene.robotCount;
    ctx.fillStyle='#acc0d8';ctx.fillText(n,x0-10,y);
    ctx.fillStyle='#314765';ctx.fillRect(x0,y,width,1);
  }
  ctx.textAlign='center';
  ctx.fillStyle='#acc0d8';
  for (const tick of [...new Set([0,Math.round(scene.duration/2),scene.duration])]){
    ctx.fillText(tick,x0+width*tick/scene.duration,y0+25);
  }
  ctx.strokeStyle='#67839f';ctx.lineWidth=1;
  const currentX=x0+width*time/scene.duration;
  ctx.beginPath();ctx.moveTo(currentX,y0-height);ctx.lineTo(currentX,y0);ctx.stroke();
  for(const series of scene.series){
    ctx.beginPath();ctx.moveTo(x0,y0);
    let previous=0;
    for(let tick=1;tick<=time;tick++){
      const count=activeSeries(series,tick)[0],x=x0+width*tick/scene.duration;
      ctx.lineTo(x,y0-height*previous/scene.robotCount);
      ctx.lineTo(x,y0-height*count/scene.robotCount);
      previous=count;
    }
    ctx.strokeStyle=colors[series.method];ctx.lineWidth=3;ctx.stroke();
  }
}

function render(){
  $('tick').value=time;
  $('current').value=time+' / '+scene.duration;
  const counts=[];
  scene.series.forEach((series,i)=>{
    const panel=panels[i];
    const [qualified,robots]=activeSeries(series,time);
    const [x,y,battery,status,target]=robots[selectedRobot];
    panel.count.textContent=qualified+' / '+scene.robotCount;
    panel.state.textContent='Robot '+selectedRobot+' · '+battery.toFixed(2).replace('.',',')+'% · '+phase[status]+
      (target===null || status>=2?'':' · cổng đích '+target);
    panel.end.textContent=time>=series.endTick?(outcomes[series.outcome]||series.outcome)+' tại tick '+series.endTick:'';
    visualMap(panel.canvas,series);
    counts.push(names[series.method]+' '+qualified+'/'+scene.robotCount);
  });
  $('counts').textContent=counts.join('   ·   ');
  for (const mark of $('marks').children)mark.setAttribute('aria-current',Number(mark.dataset.tick)===time?'true':'false');
  flight.update();chart();window.drawWorld?.();
  if(time===scene.duration)pause();
}

function pause(){
  if(timer!==null)clearInterval(timer);
  timer=null;
  $('play').textContent=time===scene.duration?'Xem lại':'Phát';
}

function step(t){
  time=Math.max(0,Math.min(t,scene.duration));
  render();
}

function seek(t){pause();step(t);pause();}

function playback(){
  if (timer!==null){pause();return;}
  if(time===scene.duration)step(0);
  $('play').textContent='Tạm dừng';
  timer=setInterval(()=>step(time+1),1000/Number($('speed').value));
}

function inspectEvidence(){
  const block=$('evidence');
  block.replaceChildren();
  if(scene.id!=='n2-main')return;
  const title=document.createElement('h3');
  title.textContent='Thông tin robot 5 nhận được ở tick 7';
  block.append(title);
  for (const [job,key] of [['319','DR'],['320','DL']]){
    const evidence=decisions[job];
    const details=document.createElement('details');
    const desc=document.createElement('summary');
    desc.textContent=names[key]+' – đầu vào và hành động';
    const data=document.createElement('pre');
    data.textContent=JSON.stringify({
      localBattery:evidence.localView.self_state.battery,
      visibleRobots:evidence.localView.visible_robots.map(robot=>robot.robot_id),
      assessments:evidence.decision.assessments,
      chosenTarget:evidence.decision.target_station,
      action:evidence.decision.action,
      safetyCheck:evidence.shield.reason
    },null,2);
    details.append(desc,data);
    block.append(details);
  }
  const link=document.createElement('a');
  link.href='../data/localview-tick-7.json';
  link.textContent='Xem dữ liệu quan sát và quyết định gốc';
  block.append(link);
}

function selectScene(id){
  scene=demos.find(item=>item.id===id)||demos.find(d=>d.id==='n0');
  $('case').value=scene.id;
  time=0;pause();
  selectedRobot=scene.focus;
  $('title').textContent=scene.title;
  $('description').textContent=scene.description;
  $('meta').textContent=(scene.group==='development'?'Thử nghiệm cải tiến':'Thí nghiệm chính')+
    '   ·   '+scene.network+'   ·   '+scene.robotCount+' robot   ·   '+scene.portCount+' cổng';
  $('source').textContent='Kịch bản '+scene.case+' · Seed bố trí ban đầu '+scene.seed+' · Seed mạng '+scene.networkSeed+
    ' · Lượt '+scene.jobs.join(', ')+'.';
  $('tick').max=scene.duration;
  const selectors=Array.from({length:scene.robotCount},(_,i)=>new Option('Robot '+i,String(i)));
  $('robot').replaceChildren(...selectors);
  $('robot').value=selectedRobot;
  $('marks').replaceChildren(...scene.marks.map(mark=>{
    const button=document.createElement('button');
    button.type='button';button.dataset.tick=mark.tick;
    button.textContent=mark.tick+' · '+mark.label;
    button.onclick=()=>seek(mark.tick);
    return button;
  }));
  panels=scene.series.map(series=>{
    const article=document.createElement('article');article.className='run';
    article.style.setProperty('--accent',colors[series.method]);
    const heading=document.createElement('h3');
    heading.append(names[series.method]+' ');
    const count=document.createElement('span');heading.append(count);
    const canvas=document.createElement('canvas');canvas.setAttribute('role','img');
    const state=document.createElement('p');state.className='state';
    const end=document.createElement('p');end.className='terminal';
    article.append(heading,canvas,state,end);
    return {article,count,canvas,state,end};
  });
  $('panels').style.setProperty('--runs',panels.length);
  $('panels').replaceChildren(...panels.map(p=>p.article));
  flight.init();inspectEvidence();window.updateCoach?.();
  render();
}

const flight=buildFlight();
demos.sort((a,b)=>Number(b.id==='n0')-Number(a.id==='n0'));
$('case').append(...demos.map(d=>new Option(d.network+' · '+d.title,d.id)));
$('case').onchange=e=>{
 selectScene(e.target.value);
 if(window===window.parent && location.protocol!=='file:')history.replaceState(null,'','#'+scene.id);
};
window.addEventListener('hashchange',()=>selectScene(location.hash.slice(1)||'n0'));
$('play').onclick=playback;
$('prev').onclick=()=>seek(time-1);
$('next').onclick=()=>seek(time+1);
$('tick').oninput=e=>seek(Number(e.target.value));
$('robot').onchange=e=>{selectedRobot=Number(e.target.value);render();};
$('speed').onchange=()=>{if(timer!==null){pause();playback();}};
$('present').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await $('lab').requestFullscreen();
  }catch{
    $('present').textContent='Hãy bật chế độ toàn màn hình của trình duyệt';
  }
};
document.addEventListener('fullscreenchange',()=>{
  $('present').textContent=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA|BUTTON|A|SUMMARY)$/.test(e.target.tagName))return;
  if(e.key===' '){e.preventDefault();playback();}
  if(e.key==='ArrowRight'){e.preventDefault();seek(time+1);}
  if(e.key==='ArrowLeft'){e.preventDefault();seek(time-1);}
});
selectScene(location.hash.slice(1) || 'n0');
