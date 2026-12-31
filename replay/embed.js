'use strict';
document.getElementById('reset-replay').addEventListener('click',()=>seek(0));
if(window.parent!==window){
  document.body.classList.add('embedded');
  const style=document.createElement('style');
  style.textContent='.embedded > header,.embedded .intro{display:none}.embedded main{width:100%;max-width:none;padding:1px 13px 10px}.embedded main > section,.embedded .details section{margin:9px 0}.embedded .details{gap:9px}.embedded .state{min-height:2.2em}@media(max-width:650px){.embedded main{padding-inline:7px}}';
  document.head.append(style);
  const inform=()=>{
    const main=document.getElementById('lab');
    if(!document.fullscreenElement){
      window.parent.postMessage({type:'charging-size',height:main.getBoundingClientRect().bottom+2},'*');
    }
    window.parent.postMessage({type:'charging-scene',id:scene.id},'*');
  };
  new ResizeObserver(inform).observe(document.getElementById('lab'));
  window.addEventListener('message',event=>{
    if(event.source!==window.parent || event.data?.type!=='charging-select')return;
    if(scene.id!==event.data.id)selectScene(event.data.id);
    inform();
  });
  document.getElementById('case').addEventListener('change',inform);
  document.addEventListener('fullscreenchange',inform);
  inform();
}
