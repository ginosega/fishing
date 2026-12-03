import {el,button,text} from './dom.mjs';
import {setNotesToolbarIcon} from './notes-toolbar-icons.mjs';
import {viewerGeometry,fitView,boundView,anchoredZoom,resizedView} from './viewer-geometry.mjs';

function imageStage(src,alt){
 const stage=el('div',{class:'image-stage'}),img=el('img',{alt,draggable:'false',decoding:'async'});
 let geometry=null,view={scale:1,x:0,y:0},frame=null,disposed=false,onChange=()=>{};
 const pointers=new Map();let pointerCenter={x:0,y:0};
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const distance=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 function schedule(){
  if(frame!==null||disposed)return;
  frame=requestAnimationFrame(()=>{
   frame=null;if(disposed||!geometry)return;
   const transform=`translate3d(${view.x}px,${view.y}px,0) scale(${view.scale/geometry.fit})`;
   if(img.style.transform!==transform)img.style.transform=transform;
   onChange();
  });
 }
 function stopGesture(){
  const ids=[...pointers.keys()];pointers.clear();
  for(const id of ids)if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
 }
 function layout(fresh=false){
  if(disposed)return;
  const next=viewerGeometry(img.naturalWidth,img.naturalHeight,stage.clientWidth,stage.clientHeight);
  if(!next)return;
  if(!fresh&&geometry&&Object.keys(next).every(k=>next[k]===geometry[k]))return;
  stopGesture();
  view=fresh?fitView(next):resizedView(geometry,next,view);geometry=next;
  img.style.width=next.width*next.fit+'px';img.style.height=next.height*next.fit+'px';
  schedule();
 }
 function center(){const rect=stage.getBoundingClientRect();return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};}
 function relative(point,c){return {x:point.x-c.x,y:point.y-c.y};}
 function zoom(next,anchor={x:0,y:0}){
  if(!geometry)return;
  view=anchoredZoom(geometry,view,next,anchor);schedule();
 }
 function reset(){stopGesture();if(geometry)view=fitView(geometry);schedule();}
 function destroy(){
  disposed=true;observer.disconnect();stopGesture();
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;img.removeAttribute('src');
 }
 stage.append(img);
 // Never let native HTML dragging or text selection compete with viewer pan.
 // The DOM helper drops Boolean false attributes; draggable must be explicit.
 stage.addEventListener('dragstart',event=>event.preventDefault(),{capture:true});
 stage.addEventListener('pointerdown',event=>{
  if(!geometry||pointers.size>=2||pointers.has(event.pointerId)||
     (event.pointerType==='mouse'&&event.button!==0))return;
  if(event.pointerType==='mouse')event.preventDefault();
  if(!pointers.size)pointerCenter=center();
  try{stage.setPointerCapture(event.pointerId);}catch{/* synthetic or interrupted pointer */}
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 });
 stage.addEventListener('pointermove',event=>{
  if(!geometry||!pointers.has(event.pointerId))return;
  // Recover if the mouse button was released outside the window or a browser
  // interaction interrupted the gesture without a corresponding pointerup.
  if(event.pointerType==='mouse'&&!(event.buttons&1)){
   release(event);
   if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
   return;
  }
  const old=pointers.get(event.pointerId),next={x:event.clientX,y:event.clientY};
  if(pointers.size===2){
   const other=[...pointers].find(([id])=>id!==event.pointerId)[1];
   const from=relative(midpoint(old,other),pointerCenter),to=relative(midpoint(next,other),pointerCenter);
   view=anchoredZoom(geometry,view,view.scale*distance(next,other)/distance(old,other),from,to);
  }else view=boundView(geometry,{scale:view.scale,x:view.x+next.x-old.x,y:view.y+next.y-old.y});
  pointers.set(event.pointerId,next);schedule();
 });
 function release(event){pointers.delete(event.pointerId);}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
 stage.addEventListener('wheel',event=>{
  if(!geometry||!event.deltaY)return;
  event.preventDefault();
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?geometry.viewportHeight:1);
  zoom(view.scale*Math.exp(-Math.max(-180,Math.min(180,delta))*.0025),
   relative({x:event.clientX,y:event.clientY},center()));
 },{passive:false});
 const observer=new ResizeObserver(()=>layout());observer.observe(stage);
 img.addEventListener('load',()=>layout(true));
 img.src=src;
 return {stage,img,zoom,reset,destroy,layout:()=>layout(),getScale:()=>view.scale,
  setOnChange:callback=>{onChange=callback;}};
}


/* Fullscreen promotes only the image surface, leaving modal controls outside
 * the top layer. This preserves pinch/pan and the original full-size image. */
function fullscreenSurface(dialog,view,controls,onEnter=()=>{}){
 const surface=el('div',{class:'viewer-fullscreen-surface'});
 const enter=button('',()=>{
  if(typeof surface.requestFullscreen==='function')
   void surface.requestFullscreen().catch(()=>{});
 });
 setNotesToolbarIcon(enter,'expand','View Full Screen');
 enter.classList.add('viewer-fullscreen-enter');
 const exit=button('',()=>{
  if(document.fullscreenElement===surface)void document.exitFullscreen();
 });
 setNotesToolbarIcon(exit,'restore','Exit Full Screen');
 exit.classList.add('viewer-fullscreen-exit');
 exit.hidden=true;
 let wasActive=false;
 const sync=()=>{
  const active=document.fullscreenElement===surface;
  enter.hidden=active;exit.hidden=!active;
  if(active!==wasActive){
   view.layout();
   if(active)onEnter();
   wasActive=active;
  }
 };
 document.addEventListener('fullscreenchange',sync);
 dialog.addEventListener('close',()=>{
  document.removeEventListener('fullscreenchange',sync);
  if(document.fullscreenElement===surface)void document.exitFullscreen();
 });
 controls.insertBefore(enter,controls.lastElementChild);
 surface.append(view.stage,exit);
 return surface;
}

export function openViewer(src,alt,caption=''){
 const dialog=el('dialog',{class:'image-dialog','aria-label':'Image viewer'}),view=imageStage(src,alt),prior=document.activeElement;
 const zoomLabel=text('span','—','zoom-label');
 zoomLabel.title='Magnification relative to original image pixels (100% = native resolution)';
 function syncZoom(){const value=Math.round(view.getScale()*100)+'%';if(zoomLabel.textContent!==value)zoomLabel.textContent=value;}
 view.setOnChange(syncZoom);
 function zoom(next){view.zoom(next);}
 const close=()=>dialog.close();
 const controls=el('div',{class:'viewer-controls'},button('−',()=>zoom(view.getScale()/1.3),{title:'Zoom out','aria-label':'Zoom out'}),zoomLabel,button('+',()=>zoom(view.getScale()*1.3),{title:'Zoom in','aria-label':'Zoom in'}),button('Close',close,{variant:'primary'}));
 dialog.addEventListener('keydown',event=>{if(event.key==='+'||event.key==='=')zoom(view.getScale()*1.3);if(event.key==='-')zoom(view.getScale()/1.3);if(event.key==='0')view.reset();});
 dialog.addEventListener('close',()=>{view.destroy();dialog.remove();prior?.focus();});
 dialog.append(el('div',{class:'viewer-top'},text('strong',alt)),fullscreenSurface(dialog,view,controls),...(caption?[text('p',caption,'viewer-caption')]:[]),controls);
 document.body.append(dialog);dialog.showModal();view.layout();
}

export function openSequenceViewer(sources,alt,caption=''){
 if(!Array.isArray(sources)||sources.length<2)throw new Error('Image sequence requires at least two frames.');
 const dialog=el('dialog',{class:'image-dialog','aria-label':'Image sequence viewer'}),view=imageStage(sources[0],alt),prior=document.activeElement;
 const indicator=text('p',`1 of ${sources.length}`,'viewer-caption viewer-frame-indicator'),failure=text('p','','hint');failure.hidden=true;
 let index=0,timer=null,playing=false;const preloads=[];
 const previous=button('Previous',()=>manual(-1),{'aria-label':'Previous'}),play=button('Play',togglePlay,{'aria-label':'Play'}),next=button('Next',()=>manual(1),{'aria-label':'Next'}),close=button('Close',()=>dialog.close(),{variant:'primary'});
 const controls=el('div',{class:'viewer-controls'},previous,play,next,close);
 function stop(){if(timer){clearInterval(timer);timer=null;}playing=false;play.textContent='Play';play.setAttribute('aria-label','Play');}
 function sync(){indicator.textContent=`${index+1} of ${sources.length}`;previous.disabled=index===0;next.disabled=index===sources.length-1;}
 function show(nextIndex){index=nextIndex;failure.hidden=true;failure.textContent='';view.reset();view.img.src=sources[index];sync();}
 function manual(delta){stop();const target=index+delta;if(target<0||target>=sources.length)return;show(target);}
 function tick(){show((index+1)%sources.length);}
 function togglePlay(){if(playing){stop();return;}playing=true;play.textContent='Pause';play.setAttribute('aria-label','Pause');timer=setInterval(tick,1000);}
 view.img.addEventListener('error',()=>{stop();failure.textContent=`Unable to load frame ${index+1} of ${sources.length}.`;failure.hidden=false;});
 view.img.addEventListener('load',()=>{failure.hidden=true;failure.textContent='';});
 dialog.addEventListener('keydown',event=>{
  const interactive=event.target?.closest?.('button,input,select,textarea,a');
  if(event.key==='ArrowLeft'){event.preventDefault();manual(-1);return;}
  if(event.key==='ArrowRight'){event.preventDefault();manual(1);return;}
  if(event.key===' '&&!interactive){event.preventDefault();togglePlay();return;}
  if(event.key==='+'||event.key==='=')view.zoom(view.getScale()*1.3);
  if(event.key==='-')view.zoom(view.getScale()/1.3);
  if(event.key==='0')view.reset();
 });
 dialog.addEventListener('close',()=>{stop();view.destroy();for(const image of preloads)image.src='';dialog.remove();prior?.focus();});
 dialog.append(el('div',{class:'viewer-top'},text('strong',alt)),fullscreenSurface(dialog,view,controls,stop),...(caption?[text('p',caption,'viewer-caption')]:[]),indicator,failure,controls);
 document.body.append(dialog);dialog.showModal();view.layout();sync();
 for(const source of sources.slice(1)){const image=new Image();image.src=source;preloads.push(image);}
}
