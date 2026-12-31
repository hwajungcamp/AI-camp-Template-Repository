function busy(flag){
  loading=flag;document.querySelector("main").inert=flag;
  document.querySelector("header").inert=flag;
}
function updateSettings(){
  $("quantity").value=config.target+game.unit;
  for(const el of $("level").children)el.setAttribute("aria-pressed",String(Number(el.dataset.diff)===config.diff));
  $("rulesText").textContent=["쉬움","보통","도전"][config.diff]+" · "+game.goal(config)+(config.bonus?" "+game.special:"");
  reset();
}
function switchMode(k){
  seat=1;mode=k;team=teams[k];game=games[k];config=team.settings;sky=backdrop(mode);
  document.body.dataset.mode=mode;
  for(const el of document.querySelectorAll("button[data-mode]"))el.setAttribute("aria-pressed",String(el.dataset.mode===mode));
  $("title").value=config.title;$("targetLabel").textContent=game.field;
  Object.assign($("target"),{min:game.min,max:game.max,step:game.increment,value:config.target});
  $("special").textContent=game.special;$("bonus").checked=config.bonus;
  $("friendsRow").hidden=!game.friends;$("friendsText").textContent=game.friends||"";$("friends").checked=config.friends;
  $("guide").textContent=game.guide;$("tip").textContent=game.tip;
  $("duo").hidden=k!=="C";$("keys").hidden=k==="C";
  for(const b of $("keys").children){
    const vertical=["ArrowUp","ArrowDown"].includes(b.dataset.key);
    b.hidden=k==="D"&&vertical||k==="A"&&!vertical;
    b.textContent=(k==="A"?{ArrowUp:"점프 ↑",ArrowDown:"슬라이드 ↓"}:{})[b.dataset.key]||
      {ArrowUp:"↑",ArrowDown:"↓",ArrowRight:"→",ArrowLeft:"←"}[b.dataset.key];
    b.setAttribute("aria-label",b.textContent);
  }
  roster();updateSettings();
}
$("title").oninput=e=>{config.title=e.target.value;dirty=true;updateTitle();};
$("bonus").onchange=e=>{config.bonus=e.target.checked;dirty=true;updateSettings();};
$("friends").onchange=e=>{config.friends=e.target.checked;dirty=true;updateSettings();};
$("target").oninput=e=>{config.target=Number(e.target.value);dirty=true;updateSettings();};
for(const el of $("level").children)el.onclick=()=>{config.diff=Number(el.dataset.diff);dirty=true;updateSettings();};
for(const b of document.querySelectorAll("[data-close]"))b.onclick=()=>b.closest("dialog").close();
for(const b of document.querySelectorAll("[data-export]")){
  b.hidden=modes.length<3&&["festival","all"].includes(b.dataset.export);
  b.onclick=()=>exportFile(b.dataset.export);
}
$("festivalOptions").hidden=modes.length<3;
$("save").onclick=()=>{
  pause();$("exportError").textContent="";
  $("summary").textContent=mode+" · "+titleText()+" · 개인용 주인공 "+cast[editorIndex()].name;
  $("export").showModal();
};
$("load").onclick=()=>{pause();$("json").click();};
$("json").onchange=async e=>{
  const files=Array.from(e.target.files);e.target.value="";
  if(!files.length||loading)return;
  pause();busy(true);
  try{
    if(files.length>5||files.reduce((s,f)=>s+f.size,0)>128*1024*1024)throw Error("한 번에 최대 5개, 합계 128MB까지 열 수 있어요.");
    const docs=[];
    for(const f of files)docs.push(JSON.parse(await f.text()));
    const patch=await parseProjects(docs);
    if(dirty&&!confirm("공통 캐릭터 명단과 선택한 게임 설정을 교체할까요? 저장하지 않은 변경은 사라져요."))return;
    cast=patch.cast;teams=patch.teams;switchMode(patch.keys[0]||mode);dirty=true;
    notify("명단 "+cast.length+"명 · "+(patch.keys.join(", ")||"캐릭터")+" 불러오기 완료");
  }catch(error){
    notify("열기 실패 · "+(error instanceof SyntaxError||error instanceof TypeError?"저장했던 JSON 파일을 확인하세요.":error.message));
  }finally{busy(false);}
};
function icon(name){
  // 빌드에 포함된 고정 아이콘만 사용합니다.
  const doc=new DOMParser().parseFromString(icons[name],"image/svg+xml");
  return document.importNode(doc.documentElement,true);
}
async function boot(){
  busy(true);document.body.dataset.view=seed.view;
  if(seed.teams){
    const patch=await parseProjects([seed]);cast=patch.cast;teams=patch.teams;
  }
  for(const k of modes) {
    const b=document.createElement("button"),badge=document.createElement("b");
    badge.textContent=k;b.dataset.mode=k;b.append(badge,games[k].name);b.onclick=()=>safely(()=>switchMode(k));
    $(modes.length>3&&"DE".includes(k)?"backups":"tabs").append(b);
    const l=document.createElement("label"),cb=document.createElement("input");
    cb.type="checkbox";cb.value=k;cb.checked="ABC".includes(k);
    l.append(cb," "+games[k].name);$("festivalOptions").append(l);
  }
  $("extras").hidden=modes.length<=3;
  $("extras").onclick=()=>{$("backups").hidden=!$("backups").hidden;};
  document.querySelector(".tabwrap").hidden=modes.length===1;
  for(const [k,n] of [["save","save"],["load","folder-open"],["add","image-plus"]]){
    if(k==="add")$("add").textContent=" 캔바 PNG 불러오기";
    $(k).prepend(icon(n));
  }
  if(!editing){
    $("brandText").textContent="화정 게임 축제";$("rulesInfo").hidden=false;
    $("footer").textContent="친구와 한 판씩 번갈아 가며 도전해 보세요.";
  }
  if(isPrep)$("brandText").textContent="캔바 캐릭터 공방";
  safely(()=>switchMode(mode));busy(false);
}
boot().catch(e=>{console.error(e);notify("파일을 열 수 없어요. 원본 게임을 다시 열어 주세요.");});
window.addEventListener("beforeunload",e=>{
  if(editing&&dirty){e.preventDefault();e.returnValue=true;}
});
