Object.assign(games.A,{
  init(){
    return {p:{x:146,y:361},off:0,vy:0,jumps:0,slide:false,life:3,
      safe:0,magnet:0,meters:0,travel:0,next:.4,count:0,coins:0,items:[],walls:[],reached:false};
  },
  spawn(g,s){
    const def=this.objects[g.count<3?[0,1,2][g.count]:Math.floor(rand(0,this.objects.length))];
    const x=W+65;
    g.walls.push({...def,x});
    for(let j=-2;j<=2;j++)g.items.push({x:x+j*39,y:def.above?372:265+j*j*12,kind:"coin"});
    if(s.bonus&&g.count%3===2)g.items.push({x:x+166,y:357,kind:g.count%2?"shield":"magnet"});
    g.count++;
  },
  score(g){return Math.floor(g.meters)+g.coins*2;},
  step(g,s,dt,c){
    const level=this.levels[s.diff];
    const speed=Math.min(level.max,level.speed+g.elapsed*2.7);
    const travel=speed*dt;g.travel+=travel;g.meters+=travel/36;
    g.safe=Math.max(0,g.safe-dt);g.magnet=Math.max(0,g.magnet-dt);
    if(c.jump&&g.jumps<2){g.vy=590;g.jumps++;sfx("jump");}
    g.vy-=1390*dt;g.off+=g.vy*dt;
    if(g.off<=0){g.off=0;g.vy=0;g.jumps=0;}
    g.slide=c.down&&!g.jumps;g.p.y=387-g.off-(g.slide?12:26);
    g.next-=dt;
    if(g.next<=0){this.spawn(g,s);g.next=level.spacing+rand(0,.36);}
    g.walls=g.walls.filter(w=>{
      w.x-=travel;
      const y=387-(w.above||0);
      if(!w.hit&&Math.abs(w.x-g.p.x)<w.width/2+14&&387-g.off>y-w.height&&387-g.off-(g.slide?23:45)<y){
        if(!g.safe){g.life--;g.safe=1.35;burst(g.p,"#ff6352","hit");}
        w.hit=true;
      }
      return w.x>-80;
    });
    g.items=g.items.filter(i=>{
      i.x-=travel;
      if(g.magnet&&i.kind==="coin"&&near(i,g.p,157))approach(i,g.p,680*dt);
      if(!near(i,g.p,32))return i.x>-30;
      if(i.kind==="coin")g.coins++;else if(i.kind==="magnet")g.magnet=6;else g.safe=6;
      burst(i,i.kind==="coin"?gold:mint);return false;
    });
    if(!g.reached&&this.score(g)>=s.target){g.reached=true;sfx("level");}
    if(g.life<=0)return [g.reached,"최종 "+this.score(g)+"m · 코인 "+g.coins+"개"];
  },
  draw(g,s){
    runnerScene(g);
    for(const o of g.walls)obstacle(o);
    for(const i of g.items){
      circle(i.x,i.y,12,i.kind==="coin"?"#ef9e23":"#305680");
      circle(i.x,i.y,9,i.kind==="coin"?gold:mint);
      label(i.kind==="coin"?"★":i.kind==="magnet"?"자":"무",i.x,i.y,13,ink);
    }
    ctx.save();ctx.translate(g.p.x,g.p.y);
    if(g.slide)ctx.scale(1.18,.47);
    if(g.jumps===2)ctx.rotate((590-g.vy)/1180*tau);
    sprite(ctx,currentHero(),0,0,26,1,!g.jumps&&!g.slide,g.elapsed,g.safe>0);
    ctx.restore();
    if(g.safe)ring(g.p.x,g.p.y,31,"#109e91");
    hud("생명 "+g.life+" · 코인 "+g.coins,g.reached?"목표 달성!":s.target+"m 목표",this.score(g)+"m"+(g.magnet?" · 자석 "+Math.ceil(g.magnet)+"초":""));
  }
});
