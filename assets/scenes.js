// 원본 도형으로 그린 교실, 운동장, 캐릭터와 소품. 외부 리소스가 필요 없습니다.
function food(kind,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20);
  if(kind==="burger"){
    box(-20,3,40,14,8,"#d88040");box(-21,-2,42,10,4,"#80422b");
    box(-23,-6,46,7,3,"#59ac4b");box(-21,-18,42,15,[13,13,3,3],"#ffb649");
    for(const i of [-10,0,10])circle(i,i?-10:-14,1.7,"#fff2ae");
  }else if(kind==="apple"){
    box(-2,-22,5,12,2,"#703b2e");box(1,-22,14,8,[7,2,7,2],"#31975e");
    circle(-6,0,14,"#e63d4e");circle(6,0,14,"#e63d4e");box(-16,0,32,17,9,"#e63d4e");
    circle(-10,-6,4,"#ffac8d");circle(-5,4,2,ink);circle(5,4,2,ink);
  }else if(kind==="trash"){
    box(-14,-9,28,28,4,"#455365");box(-18,-15,36,6,3,ink);box(-6,-20,12,6,3,ink);
    ctx.strokeStyle="#ffd4cc";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-2);ctx.lineTo(6,10);
    ctx.moveTo(6,-2);ctx.lineTo(-6,10);ctx.stroke();
  }else if(kind==="clock"){
    circle(0,0,19,"#159889");circle(0,0,15,"#edfff9");box(-2,-11,4,14,2,ink);box(-2,-1,11,4,2,ink);
  }else star(0,0,19);
  ctx.restore();
}
function monster(x,y,r,boss=false){
  ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20);
  const c=boss?"#ff9081":"#ba91ff";
  box(-20,-14,40,31,[15,15,7,7],c);box(-12,-18,24,18,8,c);
  for(let i=-1;i<=1;i++)circle(i*13,15,6,c);
  for(const i of [-1,1]){
    circle(i*8,-1,6,"white");circle(i*7,0,3,ink);box(i*13-4,6,8,3,2,"#ec628a");
    if(boss)box(i*11-5,-12,11,4,1,ink);
  }
  if(boss){box(-12,-24,24,7,2,gold);for(const i of [-10,0,10])box(i-2,-29,4,8,2,gold);}
  ctx.restore();
}
function backdrop(mode){
  const c=canvasOf(W,H),q=c.getContext("2d");
  const rect=(x,y,w,h,color,r=0)=>box(x,y,w,h,r,color,q);
  const dot=(x,y,r,color)=>circle(x,y,r,color,q);
  const grad=q.createLinearGradient(0,0,0,H);
  if(mode==="A"||mode==="C")return sportsScene(mode);
  if(mode==="B"){
    grad.addColorStop(0,"#182448");grad.addColorStop(1,"#4a478d");rect(0,0,W,H,grad);
    dot(666,74,39,"#fff0a5");dot(650,60,35,"#252c56");
    for(let i=0;i<92;i++)dot((31*i*i+27*i)%800,(17*i*i+11*i)%300,1+i%3*.5,"#dcd7ff9c");
    for(let i=0;i<18;i++){
      const h=40+(i*i*29)%93;
      rect(i*47,330-h,46,h,"#202f54");
      for(let j=0;j<3;j++)for(let k=0;k<h-20;k+=22)rect(i*47+6+j*12,338-h+k,6,9,(i+j+k)%4?"#374373":"#ffe296");
    }
    for(const x of [61,739]){
      rect(x,161,6,167,"#7a84a9");rect(x-23,134,52,30,"#727998",5);
      for(const a of [-13,0,13])for(const b of [143,155])dot(x+a+3,b,5,"#ffebb5");
    }
    rect(0,320,W,160,"#27566b");
    for(let y=335;y<480;y+=40)rect(0,y,W,18,"#2b5c71");
    q.strokeStyle="#a6ebdd44";q.lineWidth=3;
    q.beginPath();q.ellipse(400,425,348,85,0,0,tau);q.stroke();
    rect(399,341,2,140,"#a6ebdd44");
  }else{
    const meal=mode==="D";
    grad.addColorStop(0,meal?"#fff2cc":"#c6efe4");grad.addColorStop(1,meal?"#ffe7ad":"#91d4be");
    rect(0,0,W,H,grad);
    for(let x=0;x<800;x+=48)for(let y=0;y<370;y+=48)rect(x,y,46,46,"#ffffff27");
    for(const x of [15,621]){
      rect(x-4,68,172,206,"#dcab7a",12);rect(x,62,164,205,"#fff9e4",10);
      rect(x+9,73,146,182,"#92d8e4",6);
      for(const k of [0,65]){dot(x+35+k,133-k*.44,22,"#fff");rect(x+14+k,132-k*.44,58,13,"#fff",6);}
      for(let i=0;i<4;i++){dot(x+35+i*32,213+i%2*8,26,"#73c79e");rect(x+31+i*32,226,7,30,"#46897d");}
      rect(x+7,157,147,8,"#fff9e4");rect(x+78,70,8,188,"#fff9e4");
      if(!meal){
        rect(x,242,164,114,"#885139",5);
        for(let row=0;row<2;row++)for(let j=0;j<10;j++){
          const bh=25+(j*7+row*5)%17;
          rect(x+8+j*15,291+row*52-bh,12,bh,["#ffc555","#a1e7c6","#c69bd9","#ef895c"][j%4],2);
        }
      }else{
        for(let i=0;i<6;i++)rect(x-2+i*28,52,28,38,i%2?"#fff6df":"#f07c59",[2,2,13,13]);
        rect(x-10,278,181,82,"#7bcdbd",8);rect(x-12,273,186,13,"#389689",5);
        for(const k of [23,73,123])rect(x+k,294,22,6,"#36867e",3);
      }
    }
    rect(0,353,W,130,meal?"#f6b675":"#da9c69");
    for(let j=0;j<4;j++)for(let i=-1;i<16;i++)
      rect(i*62+(j%2)*31,356+j*33,60,31,"#ffda9b",2);
    for(let i=0;i<17;i++){
      const x=i*50,y=10+22*Math.sin(i*Math.PI/16);
      q.beginPath();q.moveTo(x-18,y);q.lineTo(x+18,y);q.lineTo(x,y+27);q.fillStyle=["#ef745a","#43ae9c","#ffc549","#7f91e2"][i%4];q.fill();
    }
  }
  return c;
}
function poster(mode){
  if(mode==="D"){
    food("burger",118,316,36);food("apple",672,295,32);star(244,98,20);star(560,349,18);
  }else if(mode==="A"||mode==="C")return sportsPoster(mode);
  else if(mode==="B"){
    monster(110,295,43);monster(687,304,44,true);star(260,70,17);star(604,365,18);
  }else{
    keyIcon(125,122);keyIcon(688,159);star(216,318,20);star(570,100,17);
  }
  ctx.save();ctx.scale(1,.24);circle(400,1812,51,"#142c4633");ctx.restore();
  sprite(ctx,currentHero(),400,390,46,1,false,performance.now()/1000);
}
