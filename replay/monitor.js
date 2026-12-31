'use strict';
function buildFlight(){
 const vi=document.documentElement.lang==='vi', t=(a,b)=>vi?a:b;
 const host=document.createElement('div');
 host.className='flight';
 $('panels').before(host);
 const tab=document.createElement('div'),status=document.createElement('div'),indicators=document.createElement('div');
 const fmt=new Intl.NumberFormat(vi?'vi-VN':'en-US');
 tab.className='probe';status.className='signal';indicators.className='meters';
 host.append(tab,status,indicators);
 const note=document.createElement('p');note.className='traceNote';$('source').after(note);
 let watching, fields, explanation;
 function init(){
  const dev=scene.group==='development';
  watching='C';
  tab.replaceChildren();tab.append(t('Theo dõi máy chủ','Server activity'));
  for(const id of Object.keys(REPLAY_STATS[scene.id])){
   const btn=document.createElement('button');btn.type='button';btn.textContent=names[id];btn.dataset.server=id;
   btn.onclick=()=>{watching=id;update()};tab.append(btn);
  }
  const dataLink=document.createElement('a');dataLink.href='../data/telemetry.csv';dataLink.download='telemetry.csv';dataLink.textContent=t('Tải dữ liệu theo tick ↓','Download tick data ↓');tab.append(dataLink);
  indicators.replaceChildren();
  fields=(vi?['Gói đã gửi','Đã nhận','Đã mất','Đang truyền','Kế hoạch','Bước đã thực hiện','Solver']:['Sent','Received','Lost','In transit','Plans','Applied steps','Solver']).map(label=>{
   const box=document.createElement('div'),val=document.createElement('strong'),cap=document.createElement('span');cap.textContent=label;box.append(cap,val);indicators.append(box);return {val,cap};
  });
  explanation=t('Bảng cộng dồn số gói tin theo cả hai chiều đến mốc đang xem. Mỗi kế hoạch có thể cần nhiều lần gọi bộ tìm đường hoặc không cần gọi lần nào.','Packet counts include both directions up to the tick shown. Some plans need several path searches while others need none.');
  note.textContent=explanation+' '+(dev?t('Centralized gốc gửi lệnh từng bước. BLC gửi trước nhiều bước và cho phép robot tiếp tục sạc giữa hai kế hoạch. BPred bổ sung dự đoán pin. Nhóm đã chạy lại Centralized gốc với cùng đầu vào để dựng bản phát lại.','Original C sends one step at a time. BLC sends several steps ahead and authorizes charging between plans. BPred adds battery prediction. We reran original C on the same input to reconstruct its replay.'):t('Centralized cần 16 báo cáo từ robot và một báo cáo tổng hợp từ các trạm, tất cả cùng tick. Với D-rule và D-learn, mỗi robot tự quyết định dựa trên thông tin cục bộ.','Centralized needs reports from 16 robots and one combined station report, all for the same tick. With D-rule and D-learn, robots decide locally.'));
  for(const [i,p] of panels.entries()){
   const id=scene.series[i].method;
   p.badge=document.createElement('div');p.badge.className='mode';p.canvas.before(p.badge);
   if(dev)p.article.querySelector('h3').firstChild.nodeValue=({C:t('C · Bản gốc','C · Original'),BLC:'BLC',BPred:'BPred'})[id]+' ';
  }
 }
 function read(run){
  const id=run.method,r=REPLAY_STATS[scene.id][id],k=Math.min(time,run.endTick);
  if(!r)return null;
  const a=k?r.log[k-1]:Array(11).fill(0);
  const [sent,received,lost,pending,plans,steps,up,newPlan,exec,local]=a;
  let text=t('Sẵn sàng','Ready'),tone='idle';
  if(k){
   if(newPlan||exec||local){
    text=[newPlan?t('Lập kế hoạch','Planning'):'',exec?t('Thực hiện lệnh','Executing'):'',local?t('Sạc cục bộ','Local charge'):''].filter(Boolean).join(' · ');tone='go';
   }else if(id==='C'&&plans>steps){text=t('Đang truyền lệnh','Command in transit');tone='wait'}
   else if(id==='C'){text=t('Chờ đủ báo cáo','Waiting for reports');tone='wait'}
   else {text=t('Chờ cập nhật','Awaiting update');tone='wait'}
  }
  if(k===run.endTick){text=outcomes[run.outcome]||run.outcome;tone=run.outcome==='success'?'go':'stop'}
  return {a,k,text,tone,total:r.total};
 }
 function update(){
  for(const btn of tab.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.server===watching));
  host.style.setProperty('--probe',colors[watching]);
  scene.series.forEach((run,i)=>{
   const p=panels[i],s=read(run);
   if(!s){
    const state=activeSeries(run,time)[1][selectedRobot];
    p.badge.textContent=(time>=run.endTick?outcomes[run.outcome]:t('Tự quyết định','Local decisions'))+' · '+(run.method==='DR'?t('Chọn cổng theo luật','Rules'):t('Mô hình chọn cổng','Learned selection'));
    p.badge.dataset.tone=time>=run.endTick&&run.outcome!=='success'?'stop':'idle';return;
   }
   p.badge.dataset.tone=s.tone;p.badge.textContent=s.text+' · '+s.k;
   if(run.method!==watching)return;
   const {k,a,total,tone}=s, original=watching==='C',known=original&&(scene.group==='development'||total===0);
   const detail=original?t('báo cáo cùng tick','reports for the same tick'):t('gói tin vừa tới máy chủ','reports received this tick');
   status.textContent='Tick '+k+'  /  '+s.text+'  ·  '+a[6]+(original?'/'+(scene.robotCount+1):'')+' '+detail;
   if(time>k)status.textContent+=t(' · Đã kết thúc',' · Final frame held');
   status.dataset.tone=tone;
   fields[6].cap.textContent=known?t('Lần tìm đường','Searches so far'):t('Tìm đường cả lượt','Searches in run');
   [...a.slice(0,6),known?a[10]:total].forEach((v,i)=>fields[i].val.textContent=fmt.format(v));
  });
 }
 return {init,update};
}
