// 화면과 공용 그림. 외부 파일이나 폰트를 요청하지 않습니다.
const $ = id => document.getElementById(id);
const games = {};
const screenCanvas = $("game"), ctx = screenCanvas.getContext("2d");
const W = screenCanvas.width, H = screenCanvas.height;
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
const rand = (a,b) => a+Math.random()*(b-a);
const near = (a,b,r) => Math.hypot(a.x-b.x,a.y-b.y)<r;
const tau = Math.PI*2;
const ink = "#191b40", gold = "#ffdc62", mint = "#68f0d7";
function circle(x,y,r,c,q=ctx) {
  q.fillStyle=c; q.beginPath(); q.arc(x,y,r,0,tau); q.fill();
}
function box(x,y,w,h,r,c,q=ctx) {
  q.fillStyle=c; q.beginPath(); q.roundRect(x,y,w,h,r); q.fill();
}
function label(t,x,y,size=20,c="white",align="center") {
  ctx.font='bold '+size+'px "Malgun Gothic","Noto Sans CJK KR",sans-serif';
  ctx.textAlign=align; ctx.textBaseline="middle"; ctx.fillStyle=c; ctx.fillText(t,x,y);
}
function star(x,y,r,bonus=false) {
  ctx.save(); ctx.translate(x,y); ctx.beginPath();
  for(let i=0;i<10;i++){
    const a=i*tau/10-Math.PI/2, radius=(i%2?.54:1)*r;
    ctx.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);
  }
  ctx.closePath(); ctx.strokeStyle=bonus?"#e373ba":"#ed9c38"; ctx.lineJoin="round";
  ctx.lineWidth=r*.23; ctx.stroke(); ctx.fillStyle=bonus?"#ffc0e7":gold;ctx.fill();
  if (bonus) label("3",0,1,Math.round(r*.9),ink);
  else { circle(-.17*r,0,.078*r,ink);circle(.17*r,0,.078*r,ink); }
  ctx.restore();
}
function keyIcon(x,y) {
  ctx.save();ctx.translate(x,y);ctx.rotate(-.68);
  box(-5,-3,19,6,2,gold);box(8,0,5,8,1,gold);
  circle(-7,0,9,gold);circle(-7,0,4,"#483b72");ctx.restore();
}
function mascot(q,x,y,r) {
  q.save();q.translate(x,y);q.scale(r/26,r/26);
  circle(-13,-15,9,"#a6a1ff",q);circle(13,-15,9,"#a6a1ff",q);
  box(-15,10,11,13,5,"#9c90ff",q);box(4,10,11,13,5,"#9c90ff",q);
  box(-22,-18,44,36,16,"#f0ecff",q);
  box(-17,-11,34,23,10,"#27254f",q);
  box(-9,-5,5,10,3,mint,q);box(4,-5,5,10,3,mint,q);
  circle(-12,6,2,"#fca4bb",q);circle(12,6,2,"#fca4bb",q);
  q.restore();
}
function hud(left,right,center="") {
  for(const [x,w,t,c] of [[12,205,left,gold],[583,205,right,"white"],[227,346,center,mint]]){
    if(!t)continue;
    box(x,10,w,40,13,"#132a42f5");
    label(t,x+w/2,30,18,c);
  }
}
function ring(x,y,r,color,width=3) {
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
