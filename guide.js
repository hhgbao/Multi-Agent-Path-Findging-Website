/* The guided layer only reads the published study and UI state. */
(()=>{
const V=document.documentElement.lang==='vi',t=(a,b)=>V?a:b,el=x=>document.getElementById(x);
const list=window.CHARGING_TERMS, map=Object.fromEntries(list.map(r=>[r[0],r]));
const en={c:'Centralized (C)',ce:'Centralized Expert (CE)',dr:'D-rule (DR)',dl:'D-learn (DL)',bc:'Behavior cloning (BC)',case:'Scenario, run and seed',paired:'Matched pairs',wait:'P95, maximum wait and unserved requests',study:'Benchmark, holdout and ablation',p2p:'Peer messages and station beacons',baseline:'Baseline',load:'Fleet load',model:'MLP',timeout:'Timeout',data:'Train / validation / test',port:'Port',tick:'Tick',soc:'State of charge (SoC)',release:'Release tick',yield:'Yield',exit:'EXIT',safety:'Safety shield',view:'LocalView',eecbs:'EECBS',checkpoint:'Checkpoint & validation',packet:'Packet',snapshot:'Snapshot',batch:'Batch',bound:'Lower bound',veto:'Veto',qtsr:'Qualified team success rate (QTSR)',partial:'Qualified exits',dagger:'DAgger'};
const label=k=>V?map[k][2]:en[k]||map[k][2],explain=k=>map[k][V?3:4];
const chip={c:'Centralized',dr:'D-rule',dl:'D-learn',port:t('Cổng sạc','Port'),release:t('Mốc xin sạc','Release'),safety:t('An toàn','Safety'),wait:'P95 / NA',partial:'EXIT ≥ 50%',study:'Benchmark',net:'N0 / N2 / N4 / N5',yield:t('Nhường cổng','Yield'),packet:t('Gói tin','Packets'),bound:t('Cận dưới','Lower bound'),batch:t('Lô lệnh','Batch'),case:t('Ca / lượt / seed','Case / run / seed')};
const short=k=>chip[k]||label(k).split(' · ')[0];
const linkText=t('Tra thuật ngữ','Glossary');
function help(parent,keys,copy=''){
 const wrap=document.createElement('div');wrap.className='termHelp';
 wrap.innerHTML=(copy?'<p>'+copy+'</p>':'')+'<div class="guideTags"><span>'+t('Giải thích','Explain')+'</span>'+keys.split(' ').map(k=>'<button type="button" data-term="'+k+'" aria-expanded="false">'+short(k)+'</button>').join('')+'</div><div class="meaning" hidden></div>';
 parent.append(wrap);
 const pane=wrap.lastElementChild;
 for(const b of wrap.querySelectorAll('button')){
  b.onclick=()=>{
   const k=b.dataset.term,open=b.getAttribute('aria-expanded')==='false';
   for(const a of wrap.querySelectorAll('button'))a.setAttribute('aria-expanded',String(open&&b===a));
   pane.hidden=!open;
   if(open)pane.innerHTML='<b>'+label(k)+'</b><p>'+explain(k)+'</p><a href="#term-'+k+'">'+linkText+' ↓</a>'
  }
 }
}
const scenes=V?[
 ['Hai robot cùng muốn sạc','Robot A còn 12% pin, robot B còn 8%. Cả hai đều đã đến thời điểm được phép xin sạc. Chỉ có một cổng nên chúng không thể sạc cùng lúc. Robot nào nên được sạc trước?','Chọn thứ tự'],
 ['B sạc trước, A đứng chờ','Giả sử B được ưu tiên vì còn ít pin hơn. A chờ ngoài cổng 10 bước mô phỏng (10 tick). Mỗi tick tiêu hao 0,1 điểm phần trăm pin. Sau 10 tick, A còn 11%.','Chờ cũng tốn pin'],
 ['Cả hai đã ra khỏi kho. Đội có đạt chuẩn?','Cả hai đã sạc đến 90% và đến lối ra (EXIT) an toàn, đúng hạn. Mỗi robot cần còn ít nhất 50% pin lúc đến EXIT. Hãy thay đổi mức pin của B để xem kết quả của cả đội.','Kiểm tra cả đội']
]:[
 ['Two robots need one charger','A has 12% left and B has 8%. Both can request charging, but only one can use this port at a time. Who should go first?','Choose an order'],
 ['One charges, the other waits','Suppose B goes first because its battery is lower. A waits ten simulation steps, called ticks. At 0.1 battery points per tick, A now has 11% left.','Waiting uses energy'],
 ['Both robots reach EXIT. Did the team succeed?','Both robots charged to 90% and reached EXIT safely and on time. Each must still have at least 50% at EXIT. Change B’s remaining charge to see whether the team succeeds.','Check the team']
];
const intro=el('startHere'),stepLabels=V?['Xin sạc','Chờ và sạc','Ra EXIT']:['Request','Wait and charge','Exit'];
intro.innerHTML='<div class="startHead"><div><p class="eyebrow">'+t('Tình huống mở đầu','Opening scenario')+'</p><h2>'+t('Hai robot, một cổng sạc','Two robots, one charging port')+'</h2></div><a href="#glossary">'+linkText+' ↓</a></div>'+
 '<p class="startLead">'+t('Trong kho, hai robot phải đi qua những lối hẹp, dùng chung một cổng sạc rồi đến lối ra trước khi hết giờ. Hãy theo dõi ba bước trong ví dụ này.','Imagine a warehouse with narrow aisles. Robots share chargers and must leave before time runs out. Walk through three steps.')+'</p>'+
 '<div class="starter"><div class="starterArt"><div id="microScene"></div><small>'+t('Ví dụ minh họa rút gọn · Không tính vào kết quả nghiên cứu','Teaching example · Excluded from study results')+'</small></div>'+
 '<div class="starterText"><div class="stepButtons">'+stepLabels.map((x,i)=>'<button type="button" data-step="'+i+'">'+(i+1)+' · '+x+'</button>').join('')+'</div><div aria-live="polite" id="microText"></div><div class="checkPower" hidden><span>'+t('Pin B tại EXIT','B at EXIT')+'</span><button data-bat="0">49,99%</button><button data-bat="1">50%</button></div><p id="verdict" aria-live="polite"></p><button id="goNext" type="button"></button></div></div>'+
 '<div class="startMethods">'+['c','dr','dl'].map((k,i)=>'<div><b>'+['Centralized · C','D-rule · DR','D-learn · DL'][i]+'</b><p>'+[t('Máy chủ nhận báo cáo của cả đội, phân công cổng và lập đường đi.','A server collects reports and assigns ports and routes.'),t('Mỗi robot tự chọn cổng theo quãng đường, thời gian chờ và mức pin.','Each robot chooses using rules for distance, waiting and energy.'),t('Robot dùng mô hình đã học để chọn cổng hoặc tạm hoãn. Luật an toàn vẫn giữ nguyên.','A trained model chooses a port or defers. The safety rules stay the same.')][i]+'</p></div>').join('')+'</div>';
if(!V)intro.querySelector('[data-bat="0"]').textContent='49.99%';
let step=0,pass=false;
function robot(x,y,id,power,color){
 return '<g transform="translate('+x+' '+y+')"><rect x="-46" y="-58" width="92" height="29" rx="10" fill="white"/><text y="-38" fill="#222044">'+(power==='+'?t('B · sạc','B · charging'):id+' · '+power+'%')+'</text><rect x="-31" y="-5" width="62" height="32" rx="11" fill="#171535"/><rect x="-29" y="-20" width="58" height="42" rx="13" fill="'+color+'"/><rect x="-20" y="-10" width="40" height="20" rx="7" fill="#181830"/><path d="M-8 -3v6 M8 -3v6" stroke="white" stroke-width="4" stroke-linecap="round"/></g>'
}
function showStep(){
 const [title,desc,tag]=scenes[step];
 const ax=[71,135,383][step],az=[98,139,97][step],bx=[71,246,383][step],bz=[212,159,212][step];
 el('microScene').innerHTML='<svg viewBox="0 0 460 276" role="img" aria-label="'+title+'"><defs><pattern id="floorPattern" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" stroke="#dbd7f4" fill="none"/></pattern></defs><rect width="460" height="276" rx="18" fill="url(#floorPattern)"/><g font-size="17" font-weight="700" text-anchor="middle"><path d="M72 99H133Q160 99 183 130L208 153H327Q350 153 375 101" stroke="#7655e7" stroke-width="4" stroke-dasharray="7 6" fill="none"/><path d="M72 212H134Q156 212 180 181L204 157H327Q346 157 380 211" stroke="#058475" stroke-width="4" stroke-dasharray="7 6" fill="none"/><rect x="201" y="65" width="90" height="140" rx="19" fill="#e5defd" stroke="#734ade" stroke-width="3"/><rect x="215" y="75" width="62" height="42" rx="10" fill="#6241d5"/><path d="M253 79L234 99H246L241 112L260 93H249Z" fill="white"/><text x="246" y="47" fill="#5731b8">'+t('1 cổng','1 port')+'</text><text x="380" y="'+(step===2?25:159)+'" fill="#854316">EXIT →</text>'+robot(ax,az,'A',[12,11,62][step],'#7752e6')+robot(bx,bz,'B',[8,'+',pass?'50':t('49,99','49.99')][step],'#078879')+'</g></svg>';
 el('microText').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';
 for(const b of intro.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(+b.dataset.step===step));
 for(const b of intro.querySelectorAll('[data-bat]'))b.setAttribute('aria-pressed',String(Boolean(+b.dataset.bat)===pass));
 intro.querySelector('.checkPower').hidden=step!==2;
 el('verdict').textContent=step!==2?'':pass?t('2/2 robot đủ pin. Cả đội đạt chuẩn.','2/2 qualified exits. The team succeeds.'):t('Chỉ 1/2 robot đủ pin. Cả đội không đạt vì B thiếu 0,01 điểm phần trăm.','Qualified exits · 1/2. Robot B falls short by 0.01 percentage points.');
 el('verdict').className=pass?'good':'miss';
 el('goNext').textContent=step===2?t('So sánh ba hệ ↓','Compare all three ↓'):t('Bước tiếp theo →','Next step →');
}
intro.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;showStep()});
intro.querySelectorAll('[data-bat]').forEach(b=>b.onclick=()=>{pass=Boolean(+b.dataset.bat);showStep()});
el('goNext').onclick=()=>{if(step===2)el('insights').scrollIntoView();else{step++;showStep()}};
showStep();
help(intro,'mapf tick port soc release yield exit');
help(el('insights'),'net packet snapshot qtsr',t('Mỗi thanh cho biết số lượt cả đội đạt chuẩn trong 36 kịch bản. Chọn “Mất gói 30%” để xem thứ tự thay đổi. 30% là xác suất mất của từng gói tin, không phải tỷ lệ robot ngừng chạy.','Each bar counts whole-team successes in 36 cases. Select 30% loss to see the ranking change. That probability applies to packets, not robots.'));
help(el('timing').firstElementChild,'batch bound',t('Mỗi cột là một kịch bản. Đường đứt nét đánh dấu giới hạn số lô lệnh khi giới hạn này nằm trong biểu đồ. Cột tím vượt quá giới hạn. Cột xanh ngọc vẫn có thể hoàn thành. Thử giảm độ trễ từ 3 xuống 2 tick.','Each bar represents a scenario. The dashed line shows the batch limit when it falls within the chart. Purple bars exceed it. Teal bars may fit. Try reducing the delay from three ticks to two.'));
help(document.querySelector('.energy5>div'),'soc tick',t('Kéo thanh thời gian. Nếu một đường đã kết thúc, số pin bên dưới giữ nguyên tại tick cuối của đường đó.','Move the slider. Once a trace ends, the value below stays at the last recorded tick.'));
help(el('methods'),'baseline hungarian eecbs view p2p safety ce bc model dagger data checkpoint');
help(el('results').firstElementChild,'case paired makespan wait study timeout',t('P95 và chờ tối đa chỉ tính những robot đã bắt đầu sạc. Một hệ bỏ sót nhiều yêu cầu có thể trông như chờ ít hơn. Hãy đọc cùng cột “Chưa sạc”.','P95 and maximum wait include only robots that began charging. A system missing many requests can appear faster. Check unserved counts too.'));
help(el('load'),'load case partial',t('Nhóm thử 3 họ bản đồ, mỗi họ có 2 mức pin ban đầu. Vì vậy, 4/6 nghĩa là cả đội đạt chuẩn trong 4 trên 6 kịch bản.','Each cell combines three layouts and two battery conditions. A value of 4/6 means four successful teams, not four robots.'));
help(el('ablation').firstElementChild,'lr bp blc bpred veto',t('So sánh Centralized gốc với BPred để xem tác động của toàn bộ thay đổi. So sánh BLC với BPred để tách riêng tác động của dự đoán pin. Hai phép so sánh dùng 16 kịch bản phát triển cho mỗi điều kiện mạng.','Compare original C with BPred for the full upgrade. Compare BLC with BPred for prediction alone. The 16 development cases per profile are separate from the 36 main cases.'));
help(document.querySelector('.story5'),'veto bpred',t('Robot 7 bắt đầu với 10,68% pin. Hai tick chờ và một bước đi tiêu hao 0,7 điểm phần trăm. Hai lần sạc thêm 10 điểm, đưa mức pin lên 19,98%.','Check robot 7’s balance. From 10.68%, subtract 0.2 for two waits and 0.5 for a move, then add 10 for two charge actions to get 19.98%.'));
const hint=document.createElement('div');hint.className='guideResult';hint.setAttribute('aria-live','polite');el('scores').after(hint);
function interpret(){
 const data=selection(),[a,b]=el('pair').value.split(','),l=summarize(data,a),r=summarize(data,b),p=comparison(data,a,b);
 if(!l.n){hint.textContent=t('Không có ca phù hợp. Hãy đặt lại bộ lọc.','No cases match. Reset the filters.');return}
 const delta=p.both?p.deltas.reduce((x,y)=>x+y,0)/p.both:0;
 const diff=Math.abs(delta).toLocaleString(V?'vi-VN':'en-US',{maximumFractionDigits:2});
 const unit=Math.abs(delta)===1?'tick':'ticks';
 let text=V?names[a]+' đạt chuẩn trong '+l.teams+'/'+l.n+' lượt, còn '+names[b]+' đạt '+r.teams+'/'+l.n+' lượt. ':
   names[a]+' succeeded in '+l.teams+' of '+l.n+' runs and '+names[b]+' in '+r.teams+' of '+l.n+'. ';
 if(!p.both)text+=t('Không có kịch bản nào cả hai cùng đạt nên không thể so thời gian hoàn thành.','No joint successes were recorded, so completion times cannot be compared.');
 else{
   const lead=delta<0?names[b]:names[a],other=delta<0?names[a]:names[b];
   if(V)text+='Trong '+p.both+' kịch bản cả hai cùng đạt, '+(delta===0?'hai hệ có cùng thời gian hoàn thành trung bình.':lead+' hoàn thành nhanh hơn '+other+' trung bình '+diff+' tick.');
   else text+=(p.both===1?'In the one case both completed, ':'In the '+p.both+' cases both completed, ')+(delta===0?'their mean completion times were equal.':lead+' finished '+diff+' '+unit+' sooner than '+other+(p.both===1?'':' on average')+'.');
 }
 hint.innerHTML='<strong>'+t('Kết quả theo bộ lọc','Results for this selection')+'</strong><p>'+text+'</p>';

}
new MutationObserver(interpret).observe(el('scores'),{childList:true});interpret();
const gloss=el('glossary'),cats=V?['Tất cả','Robot và pin','Thuật toán và học máy','Mạng và lệnh','Đọc kết quả']:['All','Robots and energy','Methods and learning','Network and commands','Reading results'];
gloss.innerHTML='<div class="startHead"><div><p class="eyebrow">'+t('06 / Tra cứu nhanh','06 / Quick reference')+'</p><h2>'+t('Chú giải thuật ngữ','Glossary')+'</h2></div><a href="#startHere">'+t('Quay lại ví dụ mở đầu ↑','Back to the example ↑')+'</a></div><div class="lookup"><input type="search" id="lookup" aria-label="'+t('Tìm thuật ngữ','Search glossary')+'" placeholder="'+t('Thử “mất gói”, “chờ” hoặc “D-learn”…','Try “packet”, “wait” or “D-learn”…')+'"><span id="hits" role="status"></span></div><div class="guideTags" id="topics">'+cats.map((c,i)=>'<button data-group="'+(i-1)+'">'+c+'</button>').join('')+'</div><div class="dictionary"></div>';
const dictionary=gloss.querySelector('.dictionary');
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9%]+/g,' ').trim();
let filter=-1;
const extra={c:'orchestrator server tap trung',dr:'decentralized phi tap trung baseline',dl:'decentralized phi tap trung machine learning ml',bc:'train model huan luyen mlp',net:'delay outage packet loss mat goi mat mang tre mang ngat ket noi',packet:'mat goi tre mang packet loss',wait:'p95 wait worst wait na cho lau thoi gian cho',snapshot:'trang thai toan cuc',safety:'collision va cham conflict',soc:'battery pin',study:'test validation dataset',case:'fixture load tai',checkpoint:'training model'};
const refs=list.map(([k,g])=>{
 const d=document.createElement('details');d.id='term-'+k;d.innerHTML='<summary>'+label(k)+'</summary><p>'+explain(k)+'</p>';dictionary.append(d);
 return {k,d,g:+g,words:plain([k,...map[k].slice(2),extra[k]||''].join(' ')),name:plain(k+' '+label(k)+' '+(extra[k]||''))};
});
function search(){
 const q=plain(el('lookup').value);
 let hits=0;
 for(const b of gloss.querySelectorAll('[data-group]'))b.setAttribute('aria-pressed',String(+b.dataset.group===filter));
 for(const r of refs){
  r.d.hidden=(filter!==-1&&filter!==r.g)||(q.length<3?q&&!r.name.split(' ').includes(q):!q.split(' ').every(part=>r.words.includes(part)));
  if(!r.d.hidden)hits++;
 }
 el('hits').textContent=hits?hits+' / '+list.length:t('Không tìm thấy. Thử bỏ bộ lọc hoặc đổi từ khóa.','No match. Clear the category or try another term.');
}
el('lookup').oninput=search;
gloss.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{filter=+b.dataset.group;search()});
function reveal(hash){
 const r=refs.find(r=>'#'+r.d.id===hash);if(!r)return;
 filter=-1;el('lookup').value='';search();r.d.open=true;r.d.scrollIntoView({block:'center'});r.d.firstElementChild.focus({preventScroll:true})
}
search();window.addEventListener('hashchange',()=>reveal(location.hash));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#term-"]');if(a&&location.hash===a.hash){e.preventDefault();reveal(a.hash)}});
reveal(location.hash)
})();
