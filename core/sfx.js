// ZzFXMicro는 빌드 시 함수 안에 삽입합니다. 소리를 켜기 전에는 AudioContext를 만들지 않습니다.
let audioCtx=null,playSfx=null,soundOn=false;
function createSynth(){
  /*vendor-synth*/
  return {audio:zzfxX,play:zzfx};
}
const effects={
  coin:[.28,780,.078,0,1.4],hit:[.56,119,.123,4,-.4],shoot:[.08,502,.054,1,-3],
  win:[.38,700,.27,0,2.1],lose:[.47,370,.31,1,-1.3],level:[.31,441,.16,1,3],
  click:[.17,470,.048,0,1],jump:[.24,259,.125,0,3],dash:[.33,190,.13,4,2.4]
};
function sfx(id){
  if(!soundOn||!playSfx)return;
  const [v,hz,len,type,slide]=effects[id];
  playSfx(v*Number($("volume").value)/100,.025,hz,.002,0,len,type,1,slide);
}
$("sound").onclick=async()=>{
  try{
    if(!audioCtx){const synth=createSynth();audioCtx=synth.audio;playSfx=synth.play;}
    await audioCtx.resume();soundOn=!soundOn;
    $("volume").hidden=!soundOn;$("sound").textContent=soundOn?"소리 켜짐":"소리 꺼짐";sfx("click");
  }catch{notify("이 브라우저에서는 소리를 켤 수 없어요.");}
};
