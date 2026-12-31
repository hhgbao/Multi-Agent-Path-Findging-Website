/* Product illustration only. Recorded positions are shown in the replay viewer. */
(()=>{
 const canvas=document.getElementById('product'),ui=document.getElementById('orbitTools');
 if(!canvas||!window.ChargingStudio)return;
 const {T,studio,group,part,box,cyl,texture,material,tile,shade}=ChargingStudio;
 let s;try{s=studio(canvas,.55,.53,11.2,1.13)}catch{return}
 const g=s.obj,white=0xfafaff,rim=0xb8bfec,ink=0x191b38,edge=0x46496c,violet=0x6d43ff;
 const light=material(0x70faff,false),pill=material(0x8755ff,false);
 function robot(x,z,rot,accent,scale){
  const bot=group(g,x,0,z);bot.rotation.y=rot;bot.scale.setScalar(scale);
  tile(bot,0,.018,0,4.1,3.67,shade);
  tile(bot,0,.021,0,2.9,2.65,shade);
  for(const sign of [-1,1]){
   for(const i of [-.56,.56]){
    for(const [offset,r,w,col] of [[1.01,.34,.25,ink],[1.15,.245,.035,edge],[1.17,.178,.02,rim],[1.185,.10,.025,ink]]){
     cyl(bot,sign*offset,.35,i,r,w,col).rotation.z=Math.PI/2
    }
   }
  }
  box(bot,0,.45,0,2.07,.54,1.97,.21,ink);
  box(bot,0,.57,0,2.34,.29,2.08,.13,accent);
  box(bot,0,.74,0,2.36,.15,2.1,.072,ink);
  box(bot,0,1.07,0,2.4,.78,2.18,.285,white);
  box(bot,0,1.46,0,1.95,.055,1.76,.026,rim);
  box(bot,0,1.51,0,1.87,.1,1.67,.049,white);
  cyl(bot,0,1.598,-.18,.52,.085,rim);
  cyl(bot,0,1.67,-.18,.46,.12,ink);
  cyl(bot,0,1.735,-.18,.463,.035,light);
  cyl(bot,0,1.788,-.18,.465,.076,accent);
  cyl(bot,0,1.835,-.18,.35,.02,white);
  box(bot,0,1.05,1.06,1.82,.58,.16,.078,edge);
  box(bot,0,1.05,1.115,1.74,.51,.115,.056,ink);
  for(const sign of [-1,1]){
   box(bot,sign*.37,1.05,1.179,.105,.252,.035,.017,light);
   box(bot,sign*.79,.55,1.046,.32,.062,.024,.01,material(0xffffff,false));
   box(bot,sign*1.18,1.075,0,.06,.33,1.29,.027,accent);
   for(let v=0;v<4;v++)box(bot,sign*1.215,1.077,.39-v*.15,.025,.17,.062,.011,white);
   box(bot,sign*1.217,1.077,-.29,.02,.087,.17,.01,ink)
  }
  return bot
 }
 function bolt(){
  const path=new T.Shape();
  [[.125,.55],[-.32,-.06],[-.04,-.06],[-.14,-.55],[.33,.11],[.045,.11],[.125,.55]].forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
  return new T.ExtrudeGeometry(path,{depth:.045,bevelThickness:.021,bevelSize:.017,bevelSegments:3});
 }
 const base=group(g);
 tile(g,0,-.72,0,12.8,10,shade);
 box(base,0,-.385,0,8.22,.51,5.98,.244,0xa8a6dd);
 box(base,0,-.33,0,8.26,.3,6,.146,0x7e6cd7);
 box(base,0,-.18,0,8.32,.33,6.08,.162,0xeaeaff);
 const surface=texture(1024,(c,n)=>{
   c.strokeStyle='#a9a9dc';c.lineWidth=1.4;
   for(let i=0;i<8;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,n);c.stroke()}
   for(let i=0;i<6;i++){c.beginPath();c.moveTo(0,i*n/6);c.lineTo(n,i*n/6);c.stroke()}
   c.lineCap='round'; c.setLineDash([20,19]);c.lineWidth=10;
   c.strokeStyle='#7961ec';c.beginPath();c.moveTo(60,756);c.lineTo(700,756);c.quadraticCurveTo(812,756,812,648);c.lineTo(812,275);c.stroke();
   c.strokeStyle='#02aaad';c.beginPath();c.moveTo(80,455);c.lineTo(503,455);c.quadraticCurveTo(556,455,556,359);c.lineTo(556,270);c.stroke()
 });
 tile(g,0,.005,0,7.96,5.72,surface);
 const dock=group(g,1.46,0,-1.99);
 tile(dock,0,.012,.18,6.3,3.92,shade);
 box(dock,0,.12,.45,3.12,.23,2.43,.11,edge);
 box(dock,0,.245,.45,2.93,.043,2.21,.021,ink);
 for(const d of [-1,1])box(dock,1.28*d,.27,.7,.065,.025,1.59,.012,light);
 box(dock,0,1.87,-.07,2.99,3.53,1.45,.4,violet);
 box(dock,0,1.87,.07,2.96,3.49,1.44,.4,white);
 box(dock,0,1.88,.749,2.44,2.98,.21,.102,0xd0d0f4);
 box(dock,0,1.88,.81,2.31,2.86,.19,.092,0x39207f);
 box(dock,0,2.39,.918,2.12,1.64,.126,.06,0x7343f4);
 part(dock,0,2.38,1,bolt(),material(0xffffff,false));
 box(dock,0,1.011,.932,2.048,.91,.115,.055,ink);
 for(let i=-1;i<=1;i++)box(dock,.46*i,.95,1,.2,.43,.095,.046,0xffbb56);
 box(dock,0,1.35,1,1.66,.061,.033,.016,light);
 for(let i=-1;i<=1;i++)box(dock,1.485,1.08,.13+i*.19,.06,.65,.077,.029,edge);
 for(let i=0;i<4;i++)box(dock,-.44+i*.29,3.642,.07,.22,.028,.48,.013,i===3?rim:pill);
 const A=robot(-1.68,1.09,.17,violet,1.075);
 const B=robot(2.06,1.405,-.56,0x1bbfc0,.827);
 for(let i=0;i<3;i++)box(g,2.89+i*.24,-.355,3.01,.143,.061,.026,.011,light);
 const auto=document.getElementById('spin3'),reset=document.getElementById('reset3');
 let play=!matchMedia('(prefers-reduced-motion: reduce)').matches,ref=performance.now(),elapsed=0;
 function label(){
   auto.setAttribute('aria-pressed',String(play));
   auto.textContent=play?auto.dataset.stop:auto.dataset.start
 }
 auto.onclick=()=>{play=!play;label()};
 reset.onclick=()=>{s.reset();elapsed=0;play=false;A.position.x=-1.68;B.position.x=2.06;label();s.update()};
 canvas.addEventListener('pointerdown',()=>{play=false;label()});
 function frame(now){
   requestAnimationFrame(frame);
   if(!play||!s.visible||document.hidden||now-ref<42)return;
   elapsed+=Math.min(now-ref,60)*.001;ref=now;
   s.view.angle=.55+Math.sin(elapsed*.42)*.18;
   A.position.x=-1.68+.17*Math.sin(elapsed*.83);B.position.x=2.06-.12*Math.sin(elapsed*.83);
   s.update()
 }
 s.update();ui.hidden=false;canvas.parentElement.classList.add('rendered');
 canvas.addEventListener('webglcontextlost',()=>{canvas.parentElement.classList.remove('rendered');ui.hidden=true;play=false});
 label();requestAnimationFrame(frame)
})();
