/* Read-only view of the same integer-tick snapshots as the comparison panels. */
(()=>{
 const vi=document.documentElement.lang==='vi', tr=(a,b)=>vi?a:b,host=$('worldSlot');
 const fallback=()=>{host.textContent=tr('Trình duyệt chưa hỗ trợ hiển thị 3D. Bạn vẫn có thể so sánh ba phương pháp trên bản đồ 2D.','3D rendering is unavailable. You can still compare all three methods in 2D.');$('lab').classList.remove('in3d');window.drawWorld=null};
 if(!window.ChargingStudio)return fallback();
 const {T,group,part,box,cyl,material,tile,shade,texture,studio}=ChargingStudio;
 host.innerHTML='<div class="viewportBar"><div><button id="mode3">'+tr('Bản đồ 3D','3D map')+'</button> <button id="mode2">'+tr('So sánh 2D','Compare in 2D')+'</button></div><div class="worldActions"></div><div class="angles"><button id="less">−</button><button id="more">+</button><button id="topview">'+tr('Nhìn từ trên','Top view')+'</button><button id="angleReset">'+tr('Đặt lại góc nhìn','Reset view')+'</button></div></div><div class="worldBox"><canvas id="world" tabindex="0"></canvas><div class="line3"></div><div class="focusBar"><b id="read3"></b><span>'+tr('Kéo để xoay · Cổng sạc màu xanh ngọc · EXIT màu cam','Drag to orbit · Mint charging bays · Amber exit')+'</span></div></div>';
 const canvas=$('world'),stage=host.querySelector('.worldBox'),switcher=host.querySelector('.worldActions');
 $('less').setAttribute('aria-label',tr('Thu nhỏ','Zoom out'));$('more').setAttribute('aria-label',tr('Phóng to','Zoom in'));
 let width=27,depth=17,view,enabled=window.parent===window,current=null,index=0,level,body,coating,lamp,halo,selector,trail,routeCtx,routeMat;
 function baseSpan({angle,elev}){
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  const ratio=canvas.clientWidth/Math.max(canvas.clientHeight,1);
  return Math.max(width*c+depth*s+2,ratio*((width*s+depth*c)*Math.sin(elev)+2.6))/Math.max(1,ratio*.65)
 }
 function use3D(flag){
  enabled=flag;stage.hidden=!flag;switcher.hidden=!flag;host.querySelector('.angles').hidden=!flag;
  $('lab').classList.toggle('in3d',flag);
  $('mode3').setAttribute('aria-pressed',String(flag));$('mode2').setAttribute('aria-pressed',String(!flag));
  if(!enabled)return;
  if(!view){
   try{view=studio(canvas,.27,.82,baseSpan,.31)}catch{return fallback()}
   canvas.addEventListener('webglcontextlost',fallback);
  }
  refresh()
 }
 $('mode3').onclick=()=>use3D(true);$('mode2').onclick=()=>use3D(false);
 $('angleReset').onclick=()=>view.reset();
 $('topview').onclick=()=>{Object.assign(view.view,{angle:0,elev:1.565,zoom:1});view.update()};
 $('more').onclick=()=>view.zoom(1.17);$('less').onclick=()=>view.zoom(1/1.17);
 const cyan=material(0x50fbd8,false),amber=material(0xffb056,false);
 const floorMaterial=texture(128,(ctx,n)=>{
   ctx.fillStyle='#314766';ctx.fillRect(0,0,n,n);ctx.fillStyle='#223752';ctx.fillRect(2,2,n-4,n-4);
   ctx.fillStyle='#506788';ctx.fillRect(3,3,5,5)
 });
 floorMaterial.transparent=false;floorMaterial.depthWrite=true;
 floorMaterial.map.wrapS=floorMaterial.map.wrapT=T.RepeatWrapping;
 function build(){
  if(level){
   view.obj.remove(level);routeMat.map.dispose();routeMat.dispose()
  }
  current=scene;index=0;
  const {board,ports,exit}=scene.geometry;
  width=board[0].length;depth=board.length;
  level=group(view.obj,-(width-1)/2,0,-(depth-1)/2);
  const cx=(width-1)/2,cz=(depth-1)/2;
  box(level,cx,-.35,cz,width+.52,.64,depth+.52,.24,0x536092);
  floorMaterial.map.repeat.set(width,depth);tile(level,cx,0,cz,width,depth,floorMaterial);
  for(const [z,line] of board.entries()){
   for(const walls of line.matchAll(/#+/g)){
    const n=walls[0].length,x=walls.index+(n-1)/2;
    box(level,x,.38,z,n-.04,.77,.94,.08,0x637696);
    box(level,x,.785,z,n-.09,.06,.85,.029,0x9eb0d1)
   }
  }
  for(const [i,[x,z]] of [...ports,exit].entries()){
   const end=i===ports.length,light=end?amber:cyan;
   box(level,x,.037,z,.98,.075,.98,.035,light);
   box(level,x,.48,z-.42,.98,.93,.16,.072,end?0xb46939:0x079b86);
   box(level,x,.99,z-.42,.97,.115,.19,.04,light);
   for(const side of [-1,1])box(level,x+.43*side,.17,z,.09,.33,.92,.03,light)
  }
  const pathCanvas=document.createElement('canvas');
  pathCanvas.width=width*32;pathCanvas.height=depth*32;routeCtx=pathCanvas.getContext('2d');
  routeMat=materialForRoute(pathCanvas);trail=tile(level,cx,.105,cz,width,depth,routeMat);
  body=[];coating=[];lamp=[];
  for(let j=0;j<scene.robotCount;j++){
   const bot=group(level);
   tile(bot,0,.02,0,1.45,1.42,shade);
   box(bot,0,.2,0,.74,.28,.7,.092,0x11162f);
   coating[j]=box(bot,0,.409,0,.81,.312,.76,.102,0xd1d9fa);
   box(bot,0,.416,.37,.58,.18,.054,.024,0x161633);
   lamp[j]=cyl(bot,0,.61,0,.215,.103,cyan);
   body.push(bot)
  }
  selector=group(level);
  halo=part(selector,0,.127,0,ring,cyan);halo.rotation.x=-Math.PI/2;
  const pointer=part(selector,0,1.28,0,marker,material(0xffdd69,false));pointer.rotation.x=Math.PI;
  switcher.replaceChildren();
  for(const [i,r] of scene.series.entries()){
   const bt=document.createElement('button');bt.textContent=names[r.method];bt.style.setProperty('--tone',colors[r.method]);
   bt.onclick=()=>{
     index=i;
     if(scene.group==='development')document.querySelector('[data-server="'+r.method+'"]')?.click();
     refresh()
   };switcher.append(bt)
  }
 }
 const ring=new T.RingGeometry(.59,.692,48),marker=new T.ConeGeometry(.25,.435,4);
 function materialForRoute(c){
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 function refresh(){
  if(!enabled||!view)return;
  if(current!==scene)build();
  for(const [i,b] of [...switcher.children].entries()){
   b.setAttribute('aria-pressed',String(i===index));panels[i].article.dataset.probed=String(i===index)
  }
  const run=scene.series[index],end=Math.min(time,run.endTick),[count,robots]=activeSeries(run,end),col=colors[run.method];
  const [x,z,power,status]=robots[selectedRobot];
  for(const [j,[px,pz,,mode]] of robots.entries()){
   body[j].visible=mode!==2;
   body[j].position.set(px,0,pz);
   const tint=mode===3?'#ff6f89':mode===1?'#5afac8':col;
   coating[j].material=material(j===selectedRobot||mode===3?tint:0xe1e7ff);
   lamp[j].material=material(j===selectedRobot?'#ffe163':tint,false)
  }
  selector.position.set(x,0,z);halo.material=material(col,false);
  routeCtx.clearRect(0,0,width*32,depth*32);routeCtx.beginPath();
  for(let t=0;t<=end;t++){
   const [px,pz]=run.states[t][1][selectedRobot];
   routeCtx.lineTo(px*32+16,pz*32+16)
  }
  routeCtx.lineWidth=6;routeCtx.lineJoin='round';routeCtx.strokeStyle=col;routeCtx.stroke();routeMat.map.needsUpdate=true;
  const info=names[run.method]+' · Tick '+end+' · Robot '+selectedRobot+' · '+power.toFixed(2).replace('.',vi?',':'.')+'% · '+phase[status]+' · EXIT '+count+'/'+scene.robotCount;
  $('read3').textContent=info;canvas.setAttribute('aria-label',info);
  stage.style.setProperty('--tone',col);stage.style.setProperty('--fill',Math.max(0,power)+'%');
  view.update()
 }
 document.querySelector('.probe').addEventListener('click',e=>{
   if(!enabled||scene.group!=='development'||!e.target.dataset.server)return;
   const i=scene.series.findIndex(r=>r.method===e.target.dataset.server);
   if(i>=0){index=i;refresh()}
 });
 window.drawWorld=refresh;
 use3D(enabled)
})();
