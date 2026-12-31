const gridPoint=(x,y)=>({x:92+x*44,y:84+y*44});
Object.assign(games.E,{
  init(s,h){
    const g={keys:[],trail:new Set(),time:s.target,delay:0,last:"",notice:"",warn:0,guard:h.skill==="guard"};
    mazeMap.forEach((row,y)=>[...row].forEach((c,x)=>{
      if(c==="S")g.p={x,y};
      if(c==="E")g.exit={x,y};
      if(c==="K")g.keys.push({x,y,id:g.keys.length});
    }));
    g.keys=g.keys.slice(0,s.diff+1);return g;
  },
  step(g,s,dt,c,h){
    g.time-=dt;g.delay-=dt;g.warn-=dt;
    if(g.time<=0)return [false,"시간이 다 됐어요. 길을 다시 찾아볼까요?"];
    const {x,y}=c,dir=x+","+y;
    if((x||y)&&(g.delay<=0||dir!==g.last)){
      const a=g.p.x+x,b=g.p.y+(x?0:y);
      g.delay=(.22-.02*h.speed)*(h.skill==="haste"?.8:1);
      if(mazeMap[b]?.[a]&&mazeMap[b][a]!=="#"){
        const old=g.p;g.trail.add(old.x+","+old.y);g.p={x:a,y:b};
        const key=g.keys.find(k=>k.x===a&&k.y===b);
        if(key){
          const q=this.quiz[key.id];
          return {message:q.ask,tag:q.where+" 친구의 질문",options:q.options,choose:i=>{
            if(i===q.answer){
              g.keys=g.keys.filter(k=>k!==key);
              const extra=h.power+(h.skill==="boost"?5:0);
              g.time+=extra;g.notice="정답! 열쇠 획득 +"+extra+"초";burst(gridPoint(a,b));
            }else{
              const loss=g.guard?0:8-h.hp;
              g.guard=false;g.time-=loss;g.p=old;g.notice="다시 도전! -"+loss+"초";sfx("hit");
            }
            g.warn=1.6;g.last="";
          }};
        }
        if(a===g.exit.x&&b===g.exit.y){
          if(!g.keys.length)return [true,"모든 열쇠를 찾았어요! "+Math.ceil(g.time)+"초가 남았어요."];
          g.notice="열쇠가 더 필요해요";g.warn=1.5;
        }
      }
    }
    g.last=dir;
  },
  draw(g,s){
    box(66,58,668,404,12,"#fff2d9");
    mazeMap.forEach((row,y)=>[...row].forEach((c,x)=>{
      const p=gridPoint(x,y);
      if(c==="#"){
        box(p.x-21,p.y-21,42,42,5,"#205963");box(p.x-21,p.y-21,42,36,5,"#409789");
        box(p.x-16,p.y-16,16,4,2,"#83c8ab");
      }else if(s.bonus&&g.trail.has(x+","+y))circle(p.x,p.y,4,"#b4956a");
    }));
    const friends=team.heroes.filter((_,i)=>i!==team.selected);
    for(const k of g.keys){
      const p=gridPoint(k.x,k.y);
      sprite(ctx,friends[k.id%friends.length]||team.heroes[0],p.x,p.y+3,17);
      circle(p.x+10,p.y-10,10,"#e67834");label("?",p.x+10,p.y-10,14);
    }
    const d=gridPoint(g.exit.x,g.exit.y);
    box(d.x-19,d.y-19,38,38,8,g.keys.length?"#c9c9cf":mint);label("교문",d.x,d.y,15,ink);
    sprite(ctx,currentHero(),...Object.values(gridPoint(g.p.x,g.p.y)),20,g.dir,g.walk,g.elapsed);
    hud("열쇠 "+(s.diff+1-g.keys.length)+" / "+(s.diff+1),Math.ceil(g.time)+"초",g.warn>0?g.notice:"물음표 친구를 찾아요");
  }
});
