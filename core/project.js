// 하나의 그림을 한 번만 저장하고, 모든 게임이 같은 명단을 사용합니다.
const pristine=document.documentElement.cloneNode(true);
const seed=JSON.parse($("data").textContent);
const allModes=Object.keys(games), modes=seed.order||allModes;
const editing=seed.view!=="play",isPrep=seed.view==="prep";
const projectVersion=2;
const fresh=k=>({settings:{title:games[k].title,diff:1,target:games[k].value,bonus:true,friends:true},selected:0,second:1,
  get heroes(){return cast;}});
let cast=[{...baseHero("별이"),id:"bot-1"},{...baseHero("달이"),id:"bot-2",skill:"guard"}];
let teams=Object.fromEntries(allModes.map(k=>[k,fresh(k)]));
let dirty=false,loading=false,noticeTimer;
function notify(message){
  clearTimeout(noticeTimer);$("status").textContent=message;$("status").hidden=false;
  noticeTimer=setTimeout(()=>$("status").hidden=true,5600);
}
function download(blob,name){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function makeProject(keys,single=false,play=false){
  const result={format:"hwajung-camp",version:projectVersion,order:keys,teams:{}};
  const current=cast[editorIndex()];
  const group=single?[current]:cast;
  if(single&&keys[0]==="C")group.push({...baseHero("연습 친구"),id:"guest"});
  result.heroes=group.map(h=>{
    const {picture,...v}=h;
    if(play&&picture){v.source=picture.toDataURL();v.cut=false;}
    return v;
  });
  for(const k of keys){
    const t=teams[k];
    result.teams[k]={settings:{...t.settings},selected:single?current.id:cast[t.selected].id,
      second:group.length>1?(single?"guest":cast[t.second].id):null};
  }
  return result;
}
function requireValue(v){
  if(!v)throw Error("프로젝트 형식 또는 값이 올바르지 않아요.");
}
function integer(x,min,max){
  requireValue(Number.isInteger(x)&&x>=min&&x<=max);return x;
}
function cleanName(x,n){
  requireValue(typeof x==="string"&&x.length<=n);
  return x.trim();
}
async function readHero(hero){
  requireValue(typeof hero.id==="string"&&/^[a-z0-9_-]{1,60}$/i.test(hero.id));
  const h=baseHero(cleanName(hero.name,12)||"친구");h.id=hero.id;
  for(const stat of ["speed","hp","power"])h[stat]=integer(hero[stat],1,5);
  requireValue(h.speed+h.power+h.hp<=9&&["haste","guard","boost"].includes(hero.skill));
  h.skill=hero.skill;
  if(hero.source!==null){
    const src=hero.source;
    requireValue(typeof src==="string"&&src.length<=1650000&&/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(src));
    pngData(Uint8Array.from(atob(src.slice(22,54)),v=>v.charCodeAt(0)),512);
    requireValue(typeof hero.cut==="boolean"&&typeof hero.color==="string"&&/^#[0-9a-f]{6}$/i.test(hero.color));
    h.source=src;h.cut=hero.cut;h.color=hero.color;h.tolerance=integer(hero.tolerance,0,120);
  }
  return await readyHero(h);
}
// 모든 파일을 검증한 뒤 한꺼번에 교체합니다. 팀 파일 병합 시 같은 ID는 한 번만 사용합니다.
async function parseProjects(records){
  const merged=new Map(),named=new Set(),settings=new Map();
  for(const doc of records){
    requireValue(doc?.format==="hwajung-camp"&&doc.version===projectVersion&&doc.teams&&Array.isArray(doc.heroes));
    requireValue(doc.heroes.length>0&&doc.heroes.length<=LIMIT+2);
    const local=new Set();
    for(const h of doc.heroes){
      requireValue(!local.has(h.id));local.add(h.id);
      if(merged.has(h.id)){
        if(JSON.stringify(merged.get(h.id))!==JSON.stringify(h)){
          // 각 모둠이 연습용 로봇을 다르게 꾸민 경우 파일 순서에 따라 첫 번째 설정을 씁니다.
          if(h.id!=="bot-1"&&h.id!=="bot-2")throw Error("같은 캐릭터의 서로 다른 버전이 있어요. 한 버전만 선택하세요.");
          requireValue(h.source===null);
        }
      }else merged.set(h.id,h);
    }
    for(const [k,item] of Object.entries(doc.teams)){
      if(!modes.includes(k))throw Error("다른 게임의 팀 파일은 통합 index.html에서 열어 주세요.");
      if(named.has(k))throw Error("같은 팀의 프로젝트를 두 개 선택했어요.");
      named.add(k);
      const s=item.settings,g=games[k];
      requireValue(local.has(item.selected)&&typeof s.bonus==="boolean");
      if(k==="C")requireValue(local.has(item.second)&&item.selected!==item.second);
      const target=integer(s.target,g.min,g.max);
      requireValue((target-g.min)%g.increment===0);
      settings.set(k,{settings:{title:cleanName(s.title,18)||g.title,diff:integer(s.diff,0,2),bonus:s.bonus,friends:s.friends!==false,target},
        selected:item.selected,second:item.second});
    }
  }
  if([...merged.values()].filter(h=>h.source).length>LIMIT)throw Error("캐릭터 그림은 최대 "+LIMIT+"장입니다.");
  if(editing)requireValue(merged.has("bot-1")&&merged.has("bot-2")&&merged.get("bot-1").source===null&&merged.get("bot-2").source===null);
  const next=[];
  for(const item of merged.values())next.push(await readHero(item));
  requireValue(next.length<=LIMIT+2&&next.filter(h=>!h.source).length<=2);
  const index=(id,fallback)=>{const n=next.findIndex(h=>h.id===id);return n>=0?n:fallback;};
  const updated={};
  for(const k of modes){
    const rec=settings.get(k),t=fresh(k);
    t.settings=rec?.settings||teams[k].settings;
    t.selected=index(rec?.selected||cast[teams[k].selected]?.id,0);
    t.second=index(rec?.second||cast[teams[k].second]?.id,0);
    if(t.second===t.selected)t.second=next.length>1?(t.selected===0?1:0):0;
    updated[k]=t;
  }
  return {cast:next,teams:updated,keys:[...named]};
}
function exportFile(kind){
  const json=["json","all","cast"].includes(kind);
  const keys=kind==="cast"?[]:kind==="festival"?[...document.querySelectorAll("#festivalOptions input:checked")].map(b=>b.value):
    kind==="all"?modes:[mode];
  if(kind==="festival"&&keys.length!==3){$("exportError").textContent="축제에 넣을 게임 세 개를 선택하세요.";return;}
  const result=makeProject(keys,kind==="single",!json);
  const name=kind==="cast"?"characters":"camp-"+keys.join("")+"-"+kind;
  if(json){
    if(keys.length===modes.length)dirty=false;
    download(new Blob([JSON.stringify(result)],{type:"application/json"}),name+".json");
  }else{
    result.view="play";
    const doc=pristine.cloneNode(true);
    doc.querySelector("#data").textContent=JSON.stringify(result).replace(/</g,"\\u003c");
    download(new Blob(["<!doctype html>\n",doc.outerHTML],{type:"text/html;charset=utf-8"}),name+".html");
  }
  $("export").close();
  notify("다운로드 폴더에서 "+name+(json?".json":".html")+" 파일을 확인하세요.");
}
