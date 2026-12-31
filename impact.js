'use strict';
const vi = document.documentElement.lang==='vi';
let activeScene='n0';
const query=new URLSearchParams(location.search);
function outcome(row) {
  if(row.success)return vi?'Đạt chuẩn':'Qualified';
  const labels={success:['Pin tại EXIT dưới 50%','Below 50% at EXIT'],battery_failure:['Robot cạn pin','Battery depleted'],tick_budget:['Hết 240 tick','Tick limit reached'],solver_timeout:['Tìm đường quá thời hạn','Path search timed out']};
  return labels[row.outcome]?.[vi?0:1]||markupText(row.outcome.replaceAll('_',' '));
}
function restore(){
  for(const k of [...parameters,'pair']){
    const value=query.get(k);
    if(value!==null && [...$(k).options].some(o=>o.value===value))$(k).value=value;
    else if(k==='network')$(k).value='N0';
  }
}
function refreshUrl(){
  if(location.protocol==='file:')return;
  const u=new URL(location.href);
  for(const k of [...parameters,'pair'])u.searchParams.set(k,$(k).value);
  u.searchParams.set('replay',activeScene);
  if(u.href!==location.href)history.replaceState(null,'',u);
}
function initImpact(){
 const networks=[
 ['N0','Reliable links','Mạng ổn định','Centralized has the highest team success rate','Centralized có nhiều lượt đạt chuẩn nhất',
 'With reliable links, all robots finish in 25 of 36 runs under Centralized and 7 under D-rule. With 50 robots, Centralized succeeds in four of six cases with eight ports and none with four.',
 'Khi mạng ổn định, Centralized giúp cả đội đạt chuẩn trong 25/36 lượt, còn D-rule đạt 7/36. Với 50 robot, Centralized thành công ở 4/6 kịch bản có 8 cổng và 0/6 kịch bản có 4 cổng.'],
 ['N2','30% packet loss','Mất gói 30%','Missing reports prevent route searches','Máy chủ thiếu báo cáo để tìm đường',
 'Across 36 cases, the server received only two complete sets of reports from the same tick. Neither led to a route search. D-rule still completed nine runs using local information.',
 'Trong 36 kịch bản, máy chủ chỉ nhận được hai bộ báo cáo đầy đủ có cùng dấu thời gian. Cả hai lần đều chưa dẫn tới bước tìm đường. D-rule vẫn giúp cả đội đạt chuẩn trong 9 lượt.'],
 ['N4','3-tick delay','Trễ 3 tick mỗi chiều','The server plans, but too few commands reach the robots in time','Máy chủ vẫn tìm đường nhưng đội không kịp thực hiện đủ lệnh',
 'The server called the path solver 322 times without a search timeout. Under the original protocol, only 34 command batches can take effect in 240 ticks. Even the least demanding case requires 42.',
 'Máy chủ gọi bộ tìm đường 322 lần và không lần nào quá hạn. Với giao thức gốc, đội chỉ kịp thực hiện tối đa 34 lô lệnh trong 240 tick. Ngay cả kịch bản cần ít lệnh nhất cũng đòi hỏi 42 lô.'],
 ['N5','Temporary outage','Ngắt mạng tạm thời','Centralized succeeds more often after an outage','Centralized thành công thường xuyên hơn',
 'The network is unavailable from ticks 30 to 49. Centralized succeeds in 23 of 36 cases and D-rule in six. In those six cases, all with 16 robots, D-rule finishes 3.17 ticks sooner on average.',
 'Mạng ngắt từ tick 30 đến hết tick 49. Centralized đạt chuẩn trong 23/36 lượt, D-rule trong 6/36 lượt. Cả 6 lượt hai hệ cùng đạt đều có 16 robot. Trong nhóm này, D-rule nhanh hơn trung bình 3,17 tick.']
 ];


 function show(id){
   const n=networks.find(x=>x[0]===id);
   $('nettitle').textContent=n[vi?4:3];$('netdesc').textContent=n[vi?6:5];
   document.querySelectorAll('[data-net]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.net===id)));
   const rows=source.confirmatory.filter(r=>r.branch==='B'&&r.network===id);
   $('netbars').innerHTML=methods.map(m=>{
    const s=summarize(rows,m);
    return '<div class="bigbar"><span>'+names[m]+'</span>'+bar(ratio(s.teams,s.n),accents[m])+'<strong>'+s.teams+' / '+s.n+'</strong></div>';
   }).join('');
   $('inspect-network').onclick=()=>{parameters.forEach(k=>$(k).value=k==='network'?id:'');renderResults()};
 }
 for(const n of networks){
   const b=document.createElement('button');b.dataset.net=n[0];b.textContent=n[0]+' · '+n[vi?2:1];b.onclick=()=>show(n[0]);$('netbuttons').append(b)
 }
 show($('network').value||'N0');
 $('network').addEventListener('change',()=>show($('network').value||'N0'));
 $('menu').onclick=()=>{const open=$('nav').classList.toggle('opened');$('menu').setAttribute('aria-expanded',open)};
 $('nav').onclick=()=>{$('nav').classList.remove('opened');$('menu').setAttribute('aria-expanded','false')};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('nav').onclick()});
 const links=[...document.querySelectorAll('#nav a')];
 const highlight=()=>{let current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<140).pop()||links[0];if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=links.at(-1);links.forEach(a=>a.classList.toggle('active',a===current))};
 window.addEventListener('scroll',highlight,{passive:true});highlight();
 $('lang').onclick=e=>{e.preventDefault();location.href=(vi?'index.html':'vi.html')+location.search+location.hash};
 $('share').onclick=async()=>{
   const b=$('share'),t=b.textContent;
   const u=new URL(location.href);u.hash='results';
   for(const k of [...parameters,'pair'])u.searchParams.set(k,$(k).value);
   try {await navigator.clipboard.writeText(u.href);b.textContent=vi?'Đã sao chép':'Link copied';setTimeout(()=>b.textContent=t,2300)}
   catch{window.prompt(vi?'Sao chép URL':'Copy URL',u.href)}
 };
 $('download').onclick=()=>{
  const keys=['job_id','case','input_hash','network_seed','method','network','robots','stations','family','energy','success','qualified_exits','outcome','ticks','makespan','dead','unserved','violations'];
  const lines=[keys.join(','),...selection().map(r=>keys.map(k=>'"'+String(k==='method'?names[r.method]:r[k]??'').replaceAll('"','""')+'"').join(','))];
  const blob=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=blob;a.download='charging-'+($('network').value||'all')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(blob),3000)
 };
}


function fleetTable(){
  const option=$('fleet-network');
  for(const [k,n] of Object.entries(descriptions))option.add(new Option(k+' · '+n,k));
  option.value='N0';
  function renderGrid(){
    const mount=$('matrices');mount.replaceChildren();
    for(const m of methods){
      const card=document.createElement('article');
      card.style.setProperty('--method',accents[m]);
      card.innerHTML='<h3>'+names[m]+'</h3><div class="load-grid"><span>Robot'+(vi?'':'s')+'</span><span>4 '+(vi?'cổng':'ports')+'</span><span>8 '+(vi?'cổng':'ports')+'</span></div>';
      const grid=card.lastElementChild;
      for(const count of [16,32,50]){
        const caption=document.createElement('b');caption.textContent=count;grid.append(caption);
        for(const ports of [4,8]){
          const cases=source.confirmatory.filter(r=>r.branch==='B'&&r.method===m&&r.network===option.value&&r.robots===count&&r.stations===ports);
          const n=cases.filter(r=>r.success).length;
          const btn=document.createElement('button');
          btn.textContent=n+' / '+cases.length;
          btn.setAttribute('aria-label',names[m]+', '+count+' robot, '+ports+(vi?' cổng, ':' ports, ')+btn.textContent);
          btn.style.setProperty('--weight',(4+n*4)+'%');
          btn.onclick=()=>{
            $('network').value=option.value;
            $('robots').value=count;$('stations').value=ports;$('energy').value='';$('family').value='';
            $('pair').value=m==='DL'?'DR,DL':'C,DR';
            $('network').dispatchEvent(new Event('change'));
            location.hash='results';$('results').scrollIntoView();
          };
          grid.append(btn)
        }
      }
      mount.append(card)
    }
  }
  option.onchange=renderGrid;renderGrid();
}
window.addEventListener('DOMContentLoaded',fleetTable);
