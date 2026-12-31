const pit={x:400,y:260,r:197};
function fighter(sign){
  return {x:400-sign*89,y:260,vx:0,vy:0,dx:sign,dy:0,cool:0,boost:0};
}
function drive(p,pad,dt,level){
  const len=Math.hypot(pad.x,pad.y);
  if(len){p.dx=pad.x/len;p.dy=pad.y/len;}
  p.cool=Math.max(0,p.cool-dt);p.boost=Math.max(0,p.boost-dt);
  if(pad.dash&&!p.cool){
    p.vx=p.dx*level.dash;p.vy=p.dy*level.dash;p.cool=level.cool;p.boost=.17;sfx("dash");
  }
  const drag=1-Math.exp(-dt*(p.boost?1.3:4.4));
  p.vx+=((len?p.dx*level.speed:0)-p.vx)*drag;
  p.vy+=((len?p.dy*level.speed:0)-p.vy)*drag;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
}
function bump(a,b){
  const d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d>=46)return;
  const nx=d?(b.x-a.x)/d:1,ny=d?(b.y-a.y)/d:0;
  const correction=(46-d)/2;
  a.x-=correction*nx;a.y-=correction*ny;b.x+=correction*nx;b.y+=correction*ny;
  const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  if(rel<=0)return;
  const impulse=Math.min(900,rel*.94);
  a.vx-=nx*impulse;a.vy-=ny*impulse;b.vx+=nx*impulse;b.vy+=ny*impulse;
  if(rel>110){
    burst({x:(a.x+b.x)/2,y:(a.y+b.y)/2},gold,"hit");
    const carry=a.boost&&!b.boost?1:b.boost&&!a.boost?-1:0;
    const target=carry===1?b:a;
    if(carry){target.vx+=nx*carry*120;target.vy+=ny*carry*120;target.boost=.19;}
  }
}
Object.assign(games.C,{
  init(s){
    return {p:fighter(1),q:fighter(-1),score:[0,0],time:s.target,r:pit.r,
      wait:1.4,notice:"준비!",round:1};
  },
  step(g,s,dt,c){
    if(g.wait>0){g.wait-=dt;return;}
    g.time=Math.max(0,g.time-dt);
    g.r=pit.r-(s.bonus?100*(1-g.time/s.target):0);
    const n=Math.ceil(dt/.012);
    for(let i=0;i<n;i++){
      for(const [j,p] of [g.p,g.q].entries())drive(p,c.pads[j],dt/n,this.levels[s.diff]);
      bump(g.p,g.q);
    }
    const [a,b]=[g.p,g.q].map(p=>Math.hypot(p.x-pit.x,p.y-pit.y));
    if(g.time>0&&Math.max(a,b)<=g.r)return;
    const tie=(a>g.r&&b>g.r)||Math.abs(a-b)<.5;
    const winner=a<b?0:1;
    g.notice=tie?"무승부!":(winner+1)+"P 득점!";
    if(!tie&&++g.score[winner]===2)return [true,(winner+1)+"P 승리!　"+g.score.join(" : "),"대전 종료"];
    Object.assign(g,{p:fighter(1),q:fighter(-1),r:pit.r,time:s.target,wait:1.6,round:g.round+1});
    sfx("level");
  },
  draw(g){
    arenaScene(g);
    const names=[team.selected,team.second];
    [g.p,g.q].forEach((p,i)=>{
      const color=i?"#cd3555":"#1d62c8";
      circle(p.x,p.y,24,"#fff9");ring(p.x,p.y,23,color,3);
      sprite(ctx,team.heroes[names[i]],p.x,p.y,22,p.dx<0?-1:1,Math.hypot(p.vx,p.vy)>24,g.elapsed);
      box(p.x-20,p.y-47,40,20,7,color);label((i+1)+"P",p.x,p.y-37,13);
      box(p.x-21,p.y+26,42*(1-p.cool/this.levels[config.diff].cool),5,2,color);
    });
    hud("1P  ·  "+g.score[0]+"승","2P  ·  "+g.score[1]+"승",g.round+"라운드　"+Math.ceil(g.time)+"초");
    if(g.wait>0){box(295,165,210,48,16,ink);label(g.notice,400,188,22,gold);}
  }
});
