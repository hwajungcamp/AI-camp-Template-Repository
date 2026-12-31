let sparks=[];
function burst(p,color=gold,sound="coin"){
  sfx(sound);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    sparks.push({x:p.x,y:p.y,vx:Math.cos(a)*115,vy:Math.sin(a)*115,life:.35,color});
  }
}
function paintEffects(dt){
  sparks=sparks.filter(p=>(p.life-=dt)>0);
  for(const p of sparks){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt;
    circle(p.x,p.y,p.life*11,p.color);
  }
}
