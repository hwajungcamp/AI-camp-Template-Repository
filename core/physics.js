function movePlayer(p,controls,dt,speed,sideOnly=false){
  let {x,y,pointer}=controls;
  if(pointer){x=pointer.x-p.x;y=pointer.y-p.y;}
  if(sideOnly)y=0;
  const len=Math.hypot(x,y);
  if(!len)return;
  const d=Math.min(speed*dt,pointer?len:Infinity);
  p.x=clamp(p.x+x*d/len,28,W-28);p.y=clamp(p.y+y*d/len,82,H-28);
}
function approach(from,to,d){
  const x=to.x-from.x,y=to.y-from.y,k=Math.min(1,d/(Math.hypot(x,y)||1));
  from.x+=x*k;from.y+=y*k;
}
