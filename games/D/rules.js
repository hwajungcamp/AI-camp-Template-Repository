Object.assign(games.D,{
  init(s,h){
    return {p:{x:400,y:432},drops:[],timer:0,time:this.seconds,combo:0,score:0,
      shield:h.skill==="guard",safe:0,count:0};
  },
  step(g,s,dt,c,h){
    const level=this.levels[s.diff];
    movePlayer(g.p,c,dt,(330+h.speed*28)*(h.skill==="haste"?1.2:1),true);
    g.timer-=dt;g.time-=dt;g.safe-=dt;
    if(g.timer<=0){
      g.count++;
      let kind=g.count%13===0?"clock":Math.random()<level.trash?"trash":
        g.count%5===0?"star":g.count%3===0?"burger":"apple";
      if(g.count===1)kind="apple";
      g.drops.push({x:g.count===1?400:rand(26,W-26),y:-15,kind,
        speed:level.fall*rand(.93,1.07)*(1+Math.min(.28,g.count*.005))});
      g.timer=level.interval;
    }
    g.drops=g.drops.filter(d=>{
      d.y+=dt*d.speed;
      if(near(d,g.p,this.hit+17)){
        if(d.kind==="trash"){
          if(g.shield)g.shield=false;
          else{g.score=Math.max(0,g.score-(25-h.hp*3));g.combo=0;g.safe=.4;}
          burst(d,"#ec7879","hit");
        }else if(d.kind==="clock"){
          g.time+=3;burst(d,mint);
        }else{
          g.combo++;
          g.score+=({apple:10,burger:20,star:30+(h.power-3)*3})[d.kind]+(h.skill==="boost"?2:0);
          if(s.bonus&&g.combo%3===0){g.score+=20;burst(d,"#f399eb","level");}
          else burst(d);
        }
        return false;
      }
      if(d.y>H+20){if(!["trash","clock"].includes(d.kind))g.combo=0;return false;}
      return true;
    });
    if(g.score>=s.target)return [true,"간식 "+g.score+"점! 남은 시간 "+Math.ceil(g.time)+"초"];
    if(g.time<=0)return [false,"이번 기록은 "+g.score+"점이에요. 별을 노려 봐요."];
  },
  draw(g,s){
    for(const d of g.drops)food(d.kind,d.x,d.y,19);
    avatar(g,this.radius);
    hud(g.score+" / "+s.target+"점",Math.max(0,Math.ceil(g.time))+"초","연속 "+g.combo+"개"+(g.shield?"  ·  방패 1":""));
  }
});
