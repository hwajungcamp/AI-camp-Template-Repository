let draft,rawImage,animation,seat=1;
function editorIndex(){return seat===2&&mode==="C"?team.second:team.selected;}
function pickHero(i){
  if(mode==="C"&&seat===2){
    if(i===team.selected)team.selected=team.second;
    team.second=i;
  }else{
    if(team.second===i)team.second=team.selected;
    team.selected=i;
  }
}
for(const n of [1,2])$("player"+n).onclick=()=>{seat=n;roster();};
const labels={speed:"속도",power:"힘",hp:"체력"};
function roster(){
  $("players").hidden=mode!=="C";
  for(const n of [1,2]){
    const id=n===1?team.selected:team.second;
    $("player"+n).textContent=n+"P · "+team.heroes[id].name;
    $("player"+n).setAttribute("aria-pressed",String(seat===n));
  }
  $("roster").replaceChildren();
  team.heroes.forEach((h,i)=>{
    const b=document.createElement("button"),pic=canvasOf(80,80);
    b.setAttribute("aria-pressed",String(i===editorIndex()));
    b.setAttribute("aria-label",h.name);b.title=h.name;
    sprite(pic.getContext("2d"),h,40,40,37);
    b.append(pic);b.onclick=()=>{
      if(loading)return;
      pickHero(i);if(editing)dirty=true;roster();reset();
    };
    $("roster").append(b);
  });
  const h=cast[editorIndex()];
  $("heroName").textContent=h.name;
  $("heroPower").textContent=skills[mode][h.skill];
  $("count").textContent=editing?team.heroes.filter(h=>h.source).length+" / "+LIMIT+"장":team.heroes.length+"명";
  $("add").disabled=team.heroes.length>=LIMIT+2;
}
function preview(now){
  const q=$("preview").getContext("2d"),t=now/1000;
  q.clearRect(0,0,260,184);
  const moving=$("move").checked;
  sprite(q,draft,130,95,69,moving&&Math.cos(t*2)<0?-1:1,moving,t);
  if($("hit").checked){
    const r=game.hit/game.radius*69;
    q.strokeStyle="#e1405c";q.lineWidth=2;q.setLineDash([6,3]);q.beginPath();
    if(mode==="E")q.rect(130-r,95-r,r*2,r*2);
    else if(mode==="A")q.rect(130-14*69/26,95-19*69/26,28*69/26,45*69/26);
    else q.arc(130,95,r,0,tau);
    q.stroke();q.setLineDash([]);
  }
  animation=requestAnimationFrame(preview);
}
function updateImage(){
  draft.cut=$("cut").checked;draft.color=$("color").value;draft.tolerance=Number($("tolerance").value);
  try{
    if(rawImage)draft.picture=processImage(rawImage,draft);
    $("pictureError").textContent="";
  }catch(e){$("pictureError").textContent=e.message;}
  $("exportPng").disabled=Boolean($("pictureError").textContent);refreshStats();
}
function refreshStats(){
  const left=9-draft.speed-draft.power-draft.hp;
  $("remaining").textContent=left<0?"합계 9점까지예요. 다른 능력을 "+(-left)+"점 줄이세요.":"더 쓸 수 있는 점수 "+left+"점";
  $("applyHero").disabled=left<0||!!$("pictureError").textContent;
  $("powerHint").textContent=skills[mode][draft.skill];
}
async function editHero(){
  pause();draft={...cast[editorIndex()]};rawImage=null;
  if(draft.source)rawImage=await decodePng(draft.source);
  $("pictureOptions").hidden=!rawImage;$("remove").hidden=!rawImage;
  $("nickname").value=draft.name;$("power").value=draft.skill;
  $("cut").checked=draft.cut;$("tolerance").value=draft.tolerance;$("color").value=draft.color;
  $("stats").replaceChildren();$("editNote").textContent=game.statNote;
  for(const [key,name] of Object.entries(labels)){
    const l=document.createElement("label"),slider=document.createElement("input");
    l.className="field";l.textContent=name+"  "+draft[key];
    slider.id="stat-"+key;l.htmlFor=slider.id;slider.type="range";slider.min=1;slider.max=5;slider.value=draft[key];
    slider.oninput=()=>{draft[key]=Number(slider.value);l.textContent=name+"  "+draft[key];refreshStats();};
    $("stats").append(l,slider);
  }
  updateImage();$("editor").showModal();animation=requestAnimationFrame(preview);
}
$("editor").onclose=()=>cancelAnimationFrame(animation);
$("power").onchange=()=>{draft.skill=$("power").value;refreshStats();};
for(const key of ["cut","color","tolerance"])$(key).oninput=updateImage;
$("editHero").onclick=editHero;
$("applyHero").onclick=()=>{
  draft.name=$("nickname").value.trim()||"친구";
  cast[editorIndex()]=draft;dirty=true;
  $("editor").close();roster();reset();
};
$("exportPng").onclick=()=>draft.picture.toBlob(blob=>download(blob,"hero-"+mode+"-"+editorIndex()+".png"));
$("remove").onclick=()=>{
  if(!confirm("선택한 캐릭터를 전체 명단에서 뺄까요?"))return;
  const removed=editorIndex();cast.splice(removed,1);
  for(const rec of Object.values(teams)){
    for(const k of ["selected","second"]){
      if(rec[k]>removed)rec[k]--;
      else if(rec[k]===removed)rec[k]=0;
    }
    if(rec.selected===rec.second)rec.second=rec.selected===0?1:0;
  }
  dirty=true;
  $("editor").close();roster();reset();
};
async function addFiles(files){
  if(!editing||loading||!files.length)return;
  const t=team;pause();busy(true);
  let ok=0,skipped=0;
  const auto={cut:0,blend:0};
  try{
    for(const file of files){
      if(t.heroes.length>=LIMIT+2){skipped++;continue;}
      try{
        const h=baseHero(mode+"-친구 "+(t.heroes.length-1));
        h.id="pic-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,11);
        h.source=await photo(file);
        const found=await autoCut(h);
        t.heroes.push(await readyHero(h));if(found)auto[found]++;
        pickHero(t.heroes.length-1);ok++;dirty=true;
      }catch{skipped++;}
    }
    roster();reset();
    notify(ok+"장 추가"+(skipped?" · "+skipped+"장 제외. 최대 48장, 5MB 이하의 PNG를 확인하세요.":
      auto.blend?" · "+auto.blend+"장은 몸과 배경색이 비슷해 배경을 남겼어요. 캔바에서 배경색을 바꿔 보세요.":
      auto.cut?" · 단색 배경을 지웠어요. 몸이 지워졌다면 편집에서 배경 지우기를 꺼 주세요.":
      " · 편집에서 배경과 능력을 바꿔 보세요."));
  }finally{busy(false);}
  if(ok===1&&!skipped)await editHero();
}
$("add").onclick=()=>{pause();$("png").click();};
$("png").onchange=e=>{const files=Array.from(e.target.files);e.target.value="";addFiles(files);};
window.addEventListener("dragover",e=>e.preventDefault());
window.addEventListener("drop",e=>{
  e.preventDefault();
  if(!document.querySelector("dialog[open]"))addFiles([...e.dataTransfer.files]);
});
