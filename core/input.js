const pressed=new Set(),held=new Map(),pulses=new Set();
let pointer=null;
function clearControls(){pressed.clear();held.clear();pulses.clear();pointer=null;}
function controls(){
  const keys=new Set([...pressed,...held.values(),...pulses]);
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  const x=axis("ArrowRight","ArrowLeft"),y=axis("ArrowDown","ArrowUp");
  const input={x,y,pointer,jump:pulses.has("Space")||pulses.has("ArrowUp"),down:keys.has("ArrowDown"),
    pads:[{x:axis("KeyD","KeyA"),y:axis("KeyS","KeyW"),dash:pulses.has("KeyF")},
      {x,y,dash:pulses.has("ShiftRight")||pulses.has("Enter")}]};
  pulses.clear();return input;
}
function press(code){
  pulses.add(code);
  if(mode==="E")state.last="";
}
window.addEventListener("blur",pause);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
window.addEventListener("keydown",e=>{
  if(document.querySelector("dialog[open]")||e.isComposing||e.target.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==="Escape"&&!e.repeat){if(phase==="paused")start();else pause();return;}
  if(phase==="running"&&(e.code.startsWith("Arrow")||mode==="A"&&e.code==="Space"||
     mode==="C"&&["KeyA","KeyD","KeyW","KeyS","KeyF","ShiftRight","Enter"].includes(e.code))){
    e.preventDefault();pressed.add(e.code);
    if(!e.repeat)press(e.code);
  }
});
window.addEventListener("keyup",e=>pressed.delete(e.code));
for(const b of document.querySelectorAll("[data-key]")){
  b.onpointerdown=e=>{
    e.preventDefault();
    if(phase!=="running")return;
    b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key);press(b.dataset.key);
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>held.delete(e.pointerId);
  b.oncontextmenu=e=>e.preventDefault();
}
function aim(e){
  const rect=screenCanvas.getBoundingClientRect();
  pointer={x:(e.clientX-rect.left)/rect.width*W,y:(e.clientY-rect.top)/rect.height*H};
}
screenCanvas.onpointerdown=e=>{
  if(phase!=="running"||mode==="E"||mode==="C")return;
  if(mode==="A"){press("Space");return;}
  screenCanvas.setPointerCapture(e.pointerId);aim(e);
};
screenCanvas.onpointermove=e=>{if(screenCanvas.hasPointerCapture(e.pointerId))aim(e);};
screenCanvas.onpointercancel=screenCanvas.onpointerup=screenCanvas.onlostpointercapture=()=>pointer=null;
