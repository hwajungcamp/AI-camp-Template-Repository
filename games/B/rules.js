Object.assign(games.B,{
  init(s,h){
    return {p:{x:400,y:290},time:s.target,foes:[],bullets:[],tick:0,cool:0,
      kills:0,level:1,life:2+h.hp,shield:h.skill==="guard",safe:0,
      rapid:1,pace:1,bossSpawned:false,bossDown:false,spawned:0,
      xp:0,damage:1,chill:1,range:104,bolt:0,boom:0,orbit:0,shock:0,cast:0,
      gems:[],lines:[],blades:[],guards:[]};
  },
  spawn(g,s,level){
    const side=Math.floor(rand(0,4)),n=++g.spawned;
    const big=n%6===0,quick=!big&&n%3===0;
    const m={x:side<2?side*(W+20)-10:rand(20,W-20),y:side<2?rand(75,450):side===2?52:H+10,
      r:big?22:quick?13:17,hp:big?3:1,speed:level.speed*(big?.74:quick?1.5:1)*(1+.4*(1-g.time/s.target)),look:n};
    if(near(m,g.p,135)){m.x=W-m.x;m.y=H+50-m.y;}
    g.foes.push(m);
  },
  step(g,s,dt,c,h){
    const level=this.levels[s.diff];
    g.time-=dt;g.cool-=dt;g.tick-=dt;g.safe=Math.max(0,g.safe-dt);
    movePlayer(g.p,c,dt,(152+18*h.speed)*g.pace*(h.skill==="haste"?1.2:1));
    if(s.bonus&&!g.bossSpawned&&g.time<=20){
      g.bossSpawned=true;
      g.foes.push({x:g.p.x<400?720:80,y:75,r:32,speed:level.speed*.76,hp:level.bossHp,boss:true,look:0});
      sfx("level");
    }
    if(g.tick<=0&&g.foes.length<38){
      this.spawn(g,s,level);g.tick=level.interval*(.62+.38*g.time/s.target);
    }
    const distance=m=>Math.hypot(g.p.x-m.x,g.p.y-m.y);
    if(g.foes.length&&g.cool<=0){
      const m=g.foes.reduce((a,b)=>distance(a)<distance(b)?a:b);
      const angle=Math.atan2(m.y-g.p.y,m.x-g.p.x);
      g.bullets.push({...g.p,vx:485*Math.cos(angle),vy:485*Math.sin(angle)});
      g.cool=Math.max(.14,(.58-.035*h.power)*g.rapid*(h.skill==="boost"?.8:1));sfx("shoot");
    }
    for(const f of g.foes)approach(f,g.p,f.speed*g.chill*dt);
    g.bullets=g.bullets.filter(b=>{
      b.x+=dt*b.vx;b.y+=dt*b.vy;
      const m=g.foes.find(f=>f.hp>0&&near(f,b,f.r+7));
      if(m){m.hp-=g.damage;burst(m,m.boss?"#f3a4ef":gold);return false;}
      return b.x>-12&&b.x<W+12&&b.y>0&&b.y<H+12;
    });
    skillEffects(g,dt);
    g.foes=g.foes.filter(f=>{
      if(f.hp<=0){
        if(f.boss)g.bossDown=true;
        else{g.kills++;g.gems.push({x:clamp(f.x,24,776),y:clamp(f.y,80,451)});}
        return false;
      }
      if(!g.safe&&near(g.p,f,this.hit+f.r)){
        if(g.shield)g.shield=false;else g.life--;
        g.safe=1.15;burst(g.p,"#ff6868","hit");
        if(!f.boss)return false;
      }
      return true;
    });
    g.gems=g.gems.filter(d=>{
      if(near(d,g.p,g.range))approach(d,g.p,448*dt);
      if(!near(d,g.p,23))return true;
      g.xp++;return false;
    });
    if(g.life<=0)return [false,"몬스터 "+g.kills+"마리 처치! 더 넓은 곳으로 이동해 봐요."];
    if(g.time<=0){
      if(s.bonus&&!g.bossDown)return [false,"대왕 몬스터를 쓰러뜨리지 못했어요."];
      return [true,"운동장을 지켰어요! 몬스터 "+g.kills+"마리를 물리쳤어요."];
    }
    if(g.xp>=g.level+2&&g.level<9){
      const pool=[...this.cards],draw=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      sfx("level");
      return {message:"보석을 모았어요. 능력을 고르세요!",tag:"레벨 "+(g.level+1),
        options:draw.map(x=>x[0]),cards:draw,choose:i=>{draw[i][3](g);g.xp-=g.level+2;g.level++;}};
    }
  },
  draw(g,s){
    showSkills(g);
    // 명단에 다른 학생 그림이 있으면 몬스터 방울에 차례로 태웁니다.
    const friends=s.friends?team.heroes.filter(h=>h.source&&h!==currentHero()):[];
    for(const m of g.foes){
      if(friends.length){
        circle(m.x,m.y,m.r+5,m.boss?"#ff9081":"#ba91ff");
        sprite(ctx,friends[m.look%friends.length],m.x,m.y,m.r,g.p.x<m.x?-1:1,true,g.elapsed);
      }else monster(m.x,m.y,m.r,m.boss);
      if(m.boss)label("대왕 "+m.hp,m.x,m.y+44,15);
    }
    for(const b of g.bullets){circle(b.x,b.y,8,"#ffcd5f");circle(b.x,b.y,5,"#fffbd1");}
    avatar(g,this.radius);
    hud("생명 "+g.life+(g.shield?" + 방패":""),Math.ceil(Math.max(0,g.time))+"초 · "+g.kills+"마리","레벨 "+g.level+
      (g.level<9?"  ·  보석 "+g.xp+" / "+(g.level+2):"  ·  최고 레벨"));
  }
});
