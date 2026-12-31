// 원본은 512px 이하로 보관합니다. play 전용 파일에는 보정된 PNG만 넣습니다.
const LIMIT=48;
const baseHero=(name="별이")=>({name,source:null,cut:false,color:"#ffffff",tolerance:28,
  speed:3,power:3,hp:3,skill:"haste",picture:null});
const currentHero=()=>team.heroes[team.selected];
const skills={
  A:{haste:"모두 같은 속도와 생명으로 도전해요.",guard:"모두 같은 속도와 생명으로 도전해요.",boost:"모두 같은 속도와 생명으로 도전해요."},
  C:{haste:"두 선수의 크기와 힘은 같아요.",guard:"두 선수의 크기와 힘은 같아요.",boost:"두 선수의 크기와 힘은 같아요."},
  D:{haste:"이동 속도 20% 증가",guard:"방해물 한 번 막기",boost:"모든 간식 2점 추가"},
  B:{haste:"이동 속도 20% 증가",guard:"방어막 하나 추가",boost:"발사 속도 20% 증가"},
  E:{haste:"한 칸 이동 시간 20% 감소",guard:"첫 오답의 시간 차감 방지",boost:"정답마다 5초 추가"}
};
function pngData(bytes,max){
  if(bytes.length<24)throw Error("PNG를 확인하세요.");
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(data.getUint32(0)!==0x89504e47||data.getUint32(4)!==0x0d0a1a0a||
    data.getUint32(12)!==0x49484452||Math.max(data.getUint32(16),data.getUint32(20))>max)
    throw Error("크기 또는 파일 형식을 확인하세요.");
}
async function decodePng(src){
  const im=new Image();im.src=src;await im.decode();return im;
}
function canvasOf(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;return c;
}
async function photo(file){
  if(file.size>5*1024*1024)throw Error("5MB 이하의 그림을 골라 주세요.");
  pngData(new Uint8Array(await file.slice(0,24).arrayBuffer()),4096);
  const u=URL.createObjectURL(file);
  try{
    const img=await decodePng(u),s=Math.min(1,512/Math.max(img.width,img.height));
    const c=canvasOf(Math.max(1,Math.round(img.width*s)),Math.max(1,Math.round(img.height*s)));
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    return c.toDataURL();
  }finally{URL.revokeObjectURL(u);}
}
// 선택 색과 비슷하고 가장자리에 연결된 픽셀만 지웁니다.
function trim(data,w,h,hero){
  if(hero.cut){
    const rgb=[1,3,5].map(start=>parseInt(hero.color.slice(start,start+2),16));
    const seen=new Uint8Array(w*h),stack=[];
    function mark(i){
      if(seen[i])return;
      seen[i]=1;
      const p=i*4;
      if(data[p+3]<12||rgb.every((v,j)=>Math.abs(data[p+j]-v)<=hero.tolerance)){
        data[p+3]=0;stack.push(i);
      }
    }
    for(let x=0;x<w;x++){mark(x);mark(w*(h-1)+x);}
    for(let y=0;y<h;y++){mark(y*w);mark(y*w+w-1);}
    while(stack.length){
      const i=stack.pop();
      if(i%w)mark(i-1);if(i%w<w-1)mark(i+1);
      if(i>=w)mark(i-w);if(i<w*(h-1))mark(i+w);
    }
    // 배경과 섞인 테두리가 남지 않게 경계 두 픽셀만 더 너그럽게 지웁니다. 연한 색 몸은 남습니다.
    const clear=(i,inside)=>inside&&data[i*4+3]<12;
    for(let n=0;n<2;n++){
      const edge=[];
      for(let i=0;i<w*h;i++)
        if(data[i*4+3]>=12&&(clear(i-1,i%w)||clear(i+1,i%w<w-1)||clear(i-w,i>=w)||clear(i+w,i<w*(h-1)))&&
          rgb.every((v,j)=>Math.abs(data[i*4+j]-v)<=110))edge.push(i);
      for(const i of edge)data[i*4+3]=0;
    }
  }
  let l=w,r=-1,t=h,b=-1;
  for(let i=0;i<w*h;i++)if(data[i*4+3]>=12){
    const x=i%w,y=Math.floor(i/w);
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  if(r<0)throw Error("보이는 그림이 없어요. 배경 지우기를 끄거나 허용 범위를 줄여 주세요.");
  return [l,t,r-l+1,b-t+1];
}
function processImage(im,hero){
  const c=canvasOf(im.width,im.height),q=c.getContext("2d");
  q.drawImage(im,0,0);
  const pixels=q.getImageData(0,0,c.width,c.height);
  const [x,y,w,h]=trim(pixels.data,c.width,c.height,hero);
  q.putImageData(pixels,0,0);
  const ratio=256/Math.max(w,h),d=canvasOf(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)));
  d.getContext("2d").drawImage(c,x,y,w,h,0,0,d.width,d.height);
  return d;
}
// 네 모서리가 같은 불투명한 색이면 배경으로 보고 지우기를 켭니다. 몸까지 사라질 그림은 그대로 둡니다.
async function autoCut(hero){
  const im=await decodePng(hero.source),w=im.width,h=im.height,q=canvasOf(w,h).getContext("2d");
  q.drawImage(im,0,0);
  const {data}=q.getImageData(0,0,w,h);
  const [first,...rest]=[0,w-1,w*(h-1),w*h-1].map(i=>[...data.subarray(i*4,i*4+4)]);
  if(first[3]<250||rest.some(p=>p.some((v,j)=>Math.abs(v-first[j])>12)))return "";
  const color="#"+first.slice(0,3).map(v=>v.toString(16).padStart(2,"0")).join("");
  try{trim(data,w,h,{...hero,cut:true,color});}catch{return "blend";}
  let left=0;
  for(let i=3;i<data.length;i+=4)if(data[i]>=12)left++;
  if(left<w*h*.03)return "blend";
  Object.assign(hero,{cut:true,color});return "cut";
}
async function readyHero(hero){
  if(hero.source){
    const pic=await decodePng(hero.source);
    hero.picture=processImage(pic,hero);
  }
  return hero;
}
function sprite(q,hero,x,y,r,dir=1,walk=false,t=0,hurt=false){
  const v=walk?Math.abs(Math.sin(t*10)):Math.sin(t*3)*.14;
  q.save();q.translate(x,y-v*r*.2);q.scale(dir*(1-v*.08),1+v*.08);
  if(hurt&&Math.floor(t*9)%2===0)q.globalAlpha=.55;
  if(hero.picture){
    const img=hero.picture,k=2*r/Math.max(img.width,img.height),w=img.width*k,h=img.height*k;
    q.drawImage(img,-w/2,-h/2,w,h);
  }else if(hero.id==="bot-2"||hero.id==="guest"){
    q.save();q.scale(r/26,r/26);
    circle(-13,-14,10,"#ee9363",q);circle(13,-14,10,"#ee9363",q);
    box(-17,8,12,15,6,"#f08544",q);box(5,8,12,15,6,"#f08544",q);
    box(-23,-17,46,36,16,"#ffcc75",q);box(-17,-10,34,23,10,"#472a42",q);
    for(const x of [-7,7])circle(x,0,3,"#ffeb9a",q);
    q.restore();
  }else mascot(q,0,0,r);
  q.restore();
}
function avatar(g,r){
  if(g.safe>0)ring(g.p.x,g.p.y,r+2,"#ff7369",3);
  else if(g.shield)ring(g.p.x,g.p.y,r+2,"#3ddac7",3);
  sprite(ctx,currentHero(),g.p.x,g.p.y,r,g.dir,g.walk,g.elapsed,g.safe>0);
}
