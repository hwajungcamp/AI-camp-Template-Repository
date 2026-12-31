let mode=modes[0],team=teams[mode],game=games[mode],config=team.settings,state,sky;
let previous=0,frame=0,phase="ready",roundHero;
function paint(dt=0){
  ctx.drawImage(sky,0,0);
  if(phase==="ready")poster(mode);
  else game.draw(state,config);
  paintEffects(dt);
}
function overlay(kind,name,goal,action){
  $("cover").classList.toggle("rest",phase!=="ready");
  $("cover").hidden=false;$("badge").textContent=kind;
  $("headline").textContent=name;$("goal").textContent=goal;
  $("start").textContent=action;
}
function titleText(){return config.title.trim()||game.title;}
function updateTitle(){
  $("gameName").textContent=titleText();
  document.title=titleText()+" · 화정 AI 캠프";
  if(phase==="ready")$("headline").textContent=titleText();
}
function stopFrame(){
  cancelAnimationFrame(frame);clearControls();
  $("pause").disabled=true;$("pause").textContent="일시 정지";
  $("question").hidden=true;
}
function reset(){
  stopFrame();phase="ready";sparks=[];
  overlay((["D","E"].includes(mode)?"예비 "+mode:mode+"팀")+"  ·  "+game.name,titleText(),game.goal(config),"게임 시작  ▶");
  updateTitle();paint();
}
function finish([won,text,caption]){
  stopFrame();phase="finished";sfx(won?"win":"lose");
  overlay(game.name,caption||(won?"미션 성공!":"다시 도전!"),text,"한 판 더  ↻");
  paint();
}
// 오류가 난 줄을 합치기 전 소스 파일과 줄 번호로 바꿉니다.
function sourceOf(error){
  const lines=document.scripts[document.scripts.length-1].textContent.split("\n");
  const row=e=>Number(String(e?.stack).split("\n").map(t=>/:(\d+):\d+/.exec(t)).find(Boolean)?.[1]);
  const start=row(new Error("기준 줄"))-lines.findIndex(t=>t.includes('Error("기준 줄")')),at=row(error)-start;
  for(let i=at;i>=0;i--){
    const file=/^\/\/ ((?:assets|core|games|ui)\/[\w/-]+\.js)$/.exec(lines[i]);
    if(file)return " ("+file[1]+" "+(at-i)+"번째 줄)";
  }
  return "";
}
// 코드 오류가 나면 조용히 멈추지 않고 이유를 화면에 보여 줍니다.
function crash(error){
  console.error(error);stopFrame();phase="crashed";
  // 그리던 도중에 멈춰도 다음 판 그림이 밀리지 않게 화면 상태를 되돌립니다.
  for(let i=0;i<9;i++)ctx.restore();
  overlay("코드 오류","게임이 멈췄어요",mode+"팀 · "+(error?.message||error)+sourceOf(error),"처음부터  ↻");
}
function safely(run){try{run();}catch(error){crash(error);}}
function promptChoice(prompt){
  stopFrame();phase="choice";paint();$("cover").hidden=true;
  $("question").hidden=false;$("who").textContent=prompt.tag;$("ask").textContent=prompt.message;
  $("answers").replaceChildren();
  prompt.options.forEach((text,i)=>{
    const b=document.createElement("button");b.textContent=text;
    if(prompt.cards){
      const card=prompt.cards[i],desc=document.createElement("small");
      desc.textContent=card[1];b.prepend(icon(card[2]));b.append(desc);
    }
    b.onclick=()=>safely(()=>{prompt.choose(i);resume();});
    $("answers").append(b);
  });
  $("answers").firstElementChild.focus({preventScroll:true});
}
const loop=now=>safely(()=>tick(now));
function tick(now) {
  if(phase!=="running")return;
  const dt=clamp((now-previous)/1000,0,.06);previous=now;
  const {x,y}=state.p;
  state.elapsed+=dt;
  const result=game.step(state,config,dt,controls(),roundHero);
  if(x!==state.p.x)state.dir=Math.sign(state.p.x-x);
  state.walk=state.p.x!==x||state.p.y!==y;
  if(result){if(Array.isArray(result))finish(result);else promptChoice(result);return;}
  paint(dt);frame=requestAnimationFrame(loop);
}
function resume(){
  stopFrame();phase="running";$("cover").hidden=true;$("pause").disabled=false;
  previous=performance.now();screenCanvas.focus({preventScroll:true});
  paint();frame=requestAnimationFrame(loop);
}
function start(fresh=false){
  if(loading)return;
  safely(()=>{
    if(fresh||phase!=="paused"){
      roundHero=currentHero();
      state={...game.init(config,roundHero),dir:1,walk:false,elapsed:0};sparks=[];
    }
    sfx("click");resume();
  });
}
function pause(){
  if(phase!=="running")return;
  phase="paused";cancelAnimationFrame(frame);clearControls();
  $("pause").textContent="계속하기";
  overlay(game.name,"잠깐 쉬어요",game.goal(config),"계속하기  ▶");
}
$("start").onclick=()=>start();
$("retry").onclick=()=>start(true);
$("pause").onclick=()=>phase==="paused"?start():pause();
