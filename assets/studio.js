/* Shared local 3D studio. Map coordinates use x (right), z (down). */
window.ChargingStudio = (() => {
 const T=window.THREE;
 if(!T)return null;
 const shapes=new Map(),mats=new Map();
 const material=(color,lit=true)=>{
   if(typeof color==='object')return color;
   const key=color+':'+lit;
   if(!mats.has(key))mats.set(key,lit?new T.MeshStandardMaterial({color,metalness:.09,roughness:.36}):new T.MeshBasicMaterial({color}));
   return mats.get(key);
 };
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function part(parent,x,y,z,shape,color){
  const m=new T.Mesh(shape,material(color));m.position.set(x,y,z);parent.add(m);return m;
 }
 function shape(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key)}
 function box(g,x,y,z,a,b,c,r,col){
   return part(g,x,y,z,shape([a,b,c,r].join(),()=>r?new T.RoundedBoxGeometry(a,b,c,r>.13?5:2,r):new T.BoxGeometry(a,b,c)),col)
 }
 function cyl(g,x,y,z,r,h,col){
  return part(g,x,y,z,shape('o'+r+','+h,()=>new T.CylinderGeometry(r,r,h,48)),col)
 }
 function texture(size,paint){
  const c=document.createElement('canvas');c.width=c.height=size;
  paint(c.getContext('2d'),size);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 function tile(g,x,y,z,a,b,mat){
   const m=part(g,x,y,z,shape('plane',()=>new T.PlaneGeometry(1,1)),mat);m.rotation.x=-Math.PI/2;m.scale.set(a,b,1);return m;
 }
 const shade=texture(128,(c,n)=>{
   const gr=c.createRadialGradient(64,64,1,64,64,64);
   for(const [f,a] of [[0,.68],[.43,.44],[.75,.13],[1,0]])gr.addColorStop(f,'rgba(32,22,84,'+a+')');
   c.fillStyle=gr;c.fillRect(0,0,n,n)
 });
 function studio(canvas,angle,elev,size,aim=0){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,180);
  scene.add(new T.HemisphereLight(0xfffaff,0x9c93da,1.74));
  for(const [x,y,z,color,power] of [[-4,9,5,0xfffaff,2.05],[5,3,-6,0xcac3ff,2.1],[3,4,5,0xb4cdff,.55]]){
   const sun=new T.DirectionalLight(color,power);sun.position.set(x,y,z);scene.add(sun)
  }
  let dirty=true,visible=true,drag=null,w=1,h=1;
  const initial={angle,elev,zoom:1},view={...initial},obj=group(scene);
  function resize(){
   if(canvas.clientWidth&&canvas.clientHeight){
    w=canvas.clientWidth;h=canvas.clientHeight;renderer.setSize(w,h,false);dirty=true
   }
  }
  function draw(){
   if(!dirty||!visible)return;
   const span=(typeof size==='function'?size(view):size)/view.zoom;
   const x=Math.max(span,span*.65*w/h)/2,y=x*h/w;
   Object.assign(camera,{left:-x,right:x,top:y,bottom:-y});
   const r=55*Math.cos(view.elev);
   camera.position.set(r*Math.sin(view.angle),aim+55*Math.sin(view.elev),r*Math.cos(view.angle));
   camera.lookAt(0,aim,0);camera.updateProjectionMatrix();renderer.render(scene,camera);dirty=false
  }
  function update(){dirty=true;draw()}
  function reset(){Object.assign(view,initial);update()}
  function turn(delta,tilt=0){view.angle+=delta;view.elev=Math.min(1.53,Math.max(.19,view.elev+tilt));update()}
  function zoom(d){view.zoom=Math.max(.67,Math.min(2.2,view.zoom*d));update()}
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;
    turn((drag[0]-e.clientX)*.009,(e.clientY-drag[1])*.006);drag=[e.clientX,e.clientY]});
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    if(e.key==='Home')reset();else turn(({ArrowLeft:-.16,ArrowRight:.16})[e.key]||0,({ArrowDown:-.1,ArrowUp:.1})[e.key]||0)
  };
  new ResizeObserver(()=>{resize();update()}).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)update()}).observe(canvas);
  resize();
  return {obj,camera,renderer,view,update,reset,turn,zoom,get visible(){return visible},get dragging(){return !!drag}};
 }
 return {T,group,part,box,cyl,material,texture,tile,shade,studio};
})();
