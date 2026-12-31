(()=>{
 const el=id=>document.getElementById(id),v=document.documentElement.lang==='vi';
 const range=el('lag');
 function update(){
  const delay=Number(range.value),cycle=2*delay+1,cap=Math.floor(240/cycle);
  const impossible=TEAM_BOUNDS.filter(x=>x>cap).length;
  el('lagValue').textContent=delay+' tick'+(!v&&delay!==1?'s':'');
  el('cycleViz').innerHTML=(v?['Gửi tin','Gửi lệnh','Cập nhật']:['Uplink','Downlink','Update']).map((label,i)=>'<span>'+label+' · '+(i<2?delay:1)+'</span>').join('');
  el('cmdCount').textContent=cap;el('equation').textContent='⌊240 / '+cycle+'⌋ = '+cap;
  el('boundBars').innerHTML=TEAM_BOUNDS.map(x=>'<i class="'+(x>cap?'':'ok')+'" style="height:'+x/60*100+'%"></i>').join('')+(cap<=60?'<b style="bottom:'+cap/60*100+'%"></b>':'');
  el('shortfall').textContent=impossible+'/36 '+(v?'kịch bản cần nhiều lệnh hơn mức có thể thực hiện.':'cases require more batches than the protocol allows.');
 }
 range.oninput=update;update()
})();

(()=>{
 const el=id=>document.getElementById(id),vi=document.documentElement.lang==='vi',slider=el('socTick');
 const keys=Object.keys(PAPER_TRACE),colors=['#603bde','#a24422','#067768'];
 const x=t=>42+2*t,y=b=>210-2*b;
 const label=(a,b,text)=>'<text x="'+a+'" y="'+b+'" fill="#57526b" font-size="15" text-anchor="end">'+text+'</text>';
 const line=(a,b,c,d)=>'<path d="M'+a+' '+b+' L'+c+' '+d+'" stroke="#d6d3e9" stroke-width="1.2"/>';
 const back=[0,25,50,75,100].map(b=>line(42,y(b),522,y(b))+label(34,y(b)+5,b)).join('')+[0,60,120,180,240].map(t=>label(x(t)+7,233,t)).join('');
 const curves=keys.map((n,i)=>'<polyline stroke="'+colors[i]+'" stroke-width="3.5" stroke-linejoin="round" fill="none" points="'+PAPER_TRACE[n].map((v,j)=>x(j)+','+y(v)).join(' ')+'"/>').join('');
 const buttons=[...document.querySelectorAll('[data-jump]')];
 function update(){
   const t=+slider.value;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.jump===t)));
   el('socValue').textContent='Tick '+t;
   let html=back+curves+'<path d="M'+x(t)+' 12V210" stroke="#292348" stroke-dasharray="4 4"/>';
   el('socLegend').innerHTML=keys.map((n,i)=>{
    const values=PAPER_TRACE[n],k=Math.min(values.length-1,t),b=values[k];
    html+='<circle cx="'+x(k)+'" cy="'+y(b)+'" r="5.3" stroke="#fff" stroke-width="1.5" fill="'+colors[i]+'"/>';
    return '<div style="color:'+colors[i]+'"><b>'+n+' · '+b.toLocaleString(vi?'vi-VN':'en-US',{maximumFractionDigits:2})+'%</b><small>Tick '+k+'</small></div>'
   }).join('');
   el('soc').innerHTML=html;
 }
 for(const b of buttons)b.onclick=()=>{slider.value=b.dataset.jump;update()};
 slider.oninput=update;update();
})();