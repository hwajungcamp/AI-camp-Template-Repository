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
    b.onclick=()=>{prompt.choose(i);resume();};
    $("answers").append(b);
  });
  $("answers").firstElementChild.focus({preventScroll:true});
}
function loop(now) {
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
  if(fresh||phase!=="paused"){
    roundHero=currentHero();
    state={...game.init(config,roundHero),dir:1,walk:false,elapsed:0};sparks=[];
  }
  sfx("click");resume();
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
