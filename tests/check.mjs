import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const read=f=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
const box=vm.createContext({document:{getElementById:()=>({width:800,height:480,getContext:()=>({})})},sfx(){},burst(){}});
const use=f=>vm.runInContext(read(f+".js"),box,{filename:f+".js"});
for(const f of ["drawing","physics","character"])use("core/"+f);
for(const team of "ABCDE"){
  for(const f of ["config","levels",...(team==="E"?["dialogues"]:team==="B"?["skills"]:[]),"rules"])use("games/"+team+"/"+f);
  const html=read("dist/"+team+".html");
  for(const k of "ABCDE")assert.equal(html.includes("games/"+k+"/rules.js"),k===team);
}
for(const f of ["index.html","dist/A.html","dist/B.html","dist/C.html","dist/D.html","dist/E.html","dist/festival.html","tools/character-prep.html"]){
  const html=read(f);
  assert(!/<(?:script|link|img)\s[^>]*(?:src|href)=/i.test(html));
  assert.equal((html.match(/<script/g)||[]).length,2);
}
const {A:run,B,C:arena,D:A,E:C}=vm.runInContext("games",box);
for (const g of [run,B,arena,A,C]){assert.equal((g.value-g.min)%g.increment,0);assert.equal((g.max-g.min)%g.increment,0);}
const {mazeMap,trim,baseHero}=vm.runInContext("({mazeMap,trim,baseHero})",box);
assert(mazeMap.length===9&&mazeMap.every(row=>row.length===15&&/^[.#KSE]+$/.test(row)));
for(const k of "SE")assert.equal(mazeMap.join("").split(k).length,2);
assert.equal(mazeMap.join("").split("K").length-1,C.quiz.length);
for(const q of C.quiz)assert(q.options[q.answer]&&q.options.length===3);
function route(p,q){
  const queue=[[p.x,p.y,[]]],seen=new Set();
  for(const [x,y,path] of queue){
    if(x===q.x&&y===q.y)return path;
    if(seen.has(x+","+y))continue;
    seen.add(x+","+y);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const c=mazeMap[y+dy]?.[x+dx];
      if(c&&c!=="#")queue.push([x+dx,y+dy,path.concat([{x:dx,y:dy}])]);
    }
  }
  throw Error("열쇠나 출구까지 갈 수 없습니다.");
}
const pictures=JSON.parse(read("dist/B.html").match(/const icons=(\{.*\});/)[1]);
for(const name of ["save","folder-open","image-plus"])assert(pictures[name],name);
for(const [title,,name] of B.cards)assert(pictures[name],title+" 카드의 아이콘 '"+name+"'이 없습니다. tools/icon-catalog.html에 있는 이름을 쓰세요.");
const player=baseHero(),idle={x:0,y:0,pointer:null};
for(const diff of [0,1,2])for(const bonus of [false,true])for(const skill of ["haste","guard","boost"]){
  const h={...player,skill};
  const s={diff,bonus,target:100};
  const a=A.init(s,h);a.timer=1;
  const catchOne=kind=>{a.drops=[{...a.p,kind,speed:0}];return A.step(a,s,.01,idle,h);};
  for(let i=0;i<3;i++)catchOne("apple");
  const amount=(skill==="boost"?36:30)+(bonus?20:0);
  assert.equal(a.score,amount);
  catchOne("trash");assert.equal(a.score,skill==="guard"?amount:amount-16);
  a.score=99;assert.equal(catchOne("burger")[0],true);
  a.score=0;a.time=0;assert.equal(A.step(a,s,.02,idle,h)[0],false);
  const b=B.init(s,h);b.tick=90;b.cool=90;
  b.foes=[{...b.p,r:10,hp:1,speed:0}];B.step(b,s,.01,idle,h);
  assert.equal(b.life,skill==="guard"?5:4);
  b.safe=0;b.life=1;b.foes=[{...b.p,r:10,hp:1,speed:0}];
  assert.equal(B.step(b,s,.01,idle,h)[0],false);
  const lv=B.init(s,h);lv.gems=Array.from({length:3},()=>({...lv.p}));
  const up=B.step(lv,s,.01,idle,h);assert.equal(new Set(up.options).size,3);
  up.choose(1);assert.equal(lv.level,2);assert.equal(lv.xp,0);
  const crowd=B.init(s,h);for(let i=0;i<3;i++)B.spawn(crowd,s,B.levels[diff]);
  assert.equal(crowd.foes.map(f=>f.look).join(","),"1,2,3");
  const full=B.init(s,h);
  assert.equal(B.cards.length,8);
  for (const card of B.cards)card[3](full);
  B.step(full,s,.015,idle,h);
  assert.equal(full.damage,2);assert.equal(full.life,8);
  const r={...run.init(),elapsed:0};
  const act=(ctrl={})=>run.step(r,s,.016,ctrl);
  act({jump:true});act({jump:true});const vy=r.vy;act({jump:true});
  assert(r.vy<vy&&r.jumps===2);
  Object.assign(r,{off:0,vy:0,jumps:0});
  const wall=i=>{r.safe=0;r.walls=[{...run.objects[i],x:r.p.x}];};
  wall(2);act({down:true});assert(r.slide&&r.life===3);
  wall(2);act();assert.equal(r.life,2);
  wall(0);act();assert.equal(r.life,1);
  r.meters=98;r.items=[{...r.p,kind:"coin"}];
  wall(0);assert.equal(act()[0],true);assert.equal(r.coins,1);
  const duel=arena.init(s),ctrl={pads:[{...idle},{...idle}]};
  const fight=()=>{duel.wait=0;return arena.step(duel,s,.016,ctrl);};
  ctrl.pads[0].dash=true;fight();assert(duel.p.cool>0&&duel.p.vx>0);ctrl.pads[0].dash=false;
  duel.p.x=10;duel.q.x=790;fight();assert.equal(duel.score.join(""),"00");
  duel.q.x=790;fight();assert.equal(duel.score.join(""),"10");
  duel.q.x=790;assert.match(fight()[1],/1P 승리/);
  const x={x:100,y:0,vx:200,vy:0},y={x:120,y:0,vx:0,vy:0};
  vm.runInContext("bump",box)(x,y);assert(y.vx>x.vx&&y.x-x.x===46);
  const won=B.init(s,h);won.time=.01;won.bossDown=true;won.bossSpawned=true;
  assert.equal(B.step(won,s,.02,idle,h)[0],true);
  if(bonus){won.bossDown=false;assert.equal(B.step(won,s,.02,idle,h)[0],false);}
  const maze=C.init(s,h);let result;assert.equal(maze.keys.length,diff+1);
  for(const goal of [...maze.keys,maze.exit]){
    for(const dir of route(maze.p,goal)){
      result=C.step(maze,s,.23,dir,h);
      if(result?.choose){
        const q=C.quiz.find(r=>r.ask===result.message);result.choose(q.answer);
      }
    }
  }
  assert.equal(result[0],true);assert.equal(maze.keys.length,0);
  const timeout=C.init(s,h);timeout.time=0;
  assert.equal(C.step(timeout,s,.01,idle,h)[0],false);
}
// 흰 테두리와 분리된 흰 눈은 보존해야 합니다.
const bytes=new Uint8ClampedArray(5*5*4).fill(255);
for(const i of [6,7,8,11,13,16,17,18])bytes[i*4]=0;
assert.equal(trim(bytes,5,5,{...player,cut:true}).join(","),"1,1,3,3");
assert(bytes[12*4+3]===255&&bytes[3]===0);
assert.throws(()=>trim(new Uint8ClampedArray(16),2,2,player));
// 배경과 섞인 회색 테두리는 지우고, 외곽선 없는 연한 색 몸은 경계 두 픽셀만 잃습니다.
const picture=(n,color)=>{
  const d=new Uint8ClampedArray(n*n*4).fill(255);
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)d.set(color(x,y),(y*n+x)*4);
  return d;
};
assert.equal(trim(picture(5,(x,y)=>x===2&&y===2?[20,20,20]:[180,180,180]),5,5,{...player,cut:true}).join(","),"2,2,1,1");
assert.equal(trim(picture(9,()=>[255,242,179]),9,9,{...player,cut:true}).join(","),"3,3,3,3");
console.log("통과 · 5개 게임, 난이도·능력·특수 규칙 18개 조합, 충돌·승패·미로·배경 제거·배포 구성");
