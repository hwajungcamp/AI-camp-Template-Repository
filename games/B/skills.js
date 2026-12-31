games.B.cards=[
  ["불꽃탄","공격력 +1","flame",g=>g.damage++],
  ["번개","주변 세 마리 공격","zap",g=>g.bolt++],
  ["얼음","모든 적 18% 감속","snowflake",g=>g.chill*=.82],
  ["회전 방패","접근한 적 공격","shield",g=>g.orbit++],
  ["부메랑","왕복 투사체 추가","wind",g=>g.boom++],
  ["자석","보석 수집 거리 +95","magnet",g=>g.range+=95],
  ["회복","생명 +3","heart",g=>g.life+=3],
  ["신속","이동과 발사 가속","sparkles",g=>{g.rapid*=.78;g.pace*=1.1;}]
];
function skillEffects(g,dt){
  g.shock-=dt;g.cast-=dt;g.lines=g.lines.filter(l=>(l.t-=dt)>0);
  if(g.bolt&&g.shock<=0){
    g.shock=2.4;
    for(const f of g.foes.filter(f=>near(f,g.p,250)).slice(0,3)){
      f.hp-=g.bolt;g.lines.push({x:f.x,y:f.y,t:.14});
    }
  }
  if(g.boom&&g.cast<=0&&g.foes.length){
    g.cast=1.9;
    const a=Math.atan2(g.foes[0].y-g.p.y,g.foes[0].x-g.p.x);
    g.blades.push({...g.p,vx:Math.cos(a)*355,vy:Math.sin(a)*355,t:0});
  }
  g.blades=g.blades.filter(b=>{
    b.t+=dt;
    if(b.t<.55){b.x+=b.vx*dt;b.y+=b.vy*dt;}
    else approach(b,g.p,520*dt);
    for(const f of g.foes)if(near(b,f,17+f.r)&&f.blade!==b){f.hp-=g.boom;f.blade=b;}
    return b.t<1.9&&(b.t<.55||!near(b,g.p,12));
  });
  g.guards=[];
  for(let i=0;i<g.orbit;i++){
    const a=g.elapsed*4+i*tau/g.orbit;
    const p={x:g.p.x+Math.cos(a)*64,y:g.p.y+Math.sin(a)*64};
    g.guards.push(p);
    for(const f of g.foes)if(near(p,f,13+f.r)&&!(f.lock>g.elapsed)){
      f.hp--;f.lock=g.elapsed+.4;
    }
  }
}
function showSkills(g){
  for(const d of g.gems){circle(d.x,d.y,8,"#40eabc");circle(d.x-2,d.y-2,3,"#eeffff");}
  for(const p of g.guards){circle(p.x,p.y,13,"#62e7ff");ring(p.x,p.y,10,"white");}
  for(const b of g.blades)star(b.x,b.y,14);
  for(const l of g.lines){
    ctx.strokeStyle="#feff6f";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(g.p.x,g.p.y);
    ctx.lineTo(l.x,l.y);ctx.stroke();
  }
}
