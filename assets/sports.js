// 운동장과 등굣길. 고정 레이어와 달리는 도로를 분리합니다.
function sportsScene(k){
  const c=canvasOf(W,H),q=c.getContext("2d");
  const rect=(x,y,w,h,color,r=0)=>box(x,y,w,h,r,color,q);
  const dot=(x,y,r,color)=>circle(x,y,r,color,q);
  const grad=q.createLinearGradient(0,0,0,H);
  if(k==="C"){
    grad.addColorStop(0,"#255783");grad.addColorStop(1,"#142748");
    rect(0,0,W,H,grad);
    for(let i=0;i<78;i++)dot((i*i*41)%800,(31*i)%480,i%3+1,"#83eeff6b");
    for(let i=0;i<10;i++){
      q.save();q.translate(i*95,402+i%2*30);q.rotate(.785);
      rect(-36,-36,72,72,"#326192",4);q.restore();
    }
    return c;
  }
  grad.addColorStop(0,"#77d4f2");grad.addColorStop(.62,"#d4f8ed");grad.addColorStop(1,"#ffeea0");
  rect(0,0,W,H,grad);
  dot(682,80,52,"#fff6ba5e");dot(682,80,41,"#ffed99");
  for(const [x,y] of [[36,89],[216,52],[561,108],[727,146],[304,208]]){
    for(const [a,b,r] of [[16,-10,19],[41,-22,26],[69,-12,19]])dot(x+a,y+b,r,"#fafdff");
    rect(x-10,y-14,111,21,"#fafdff",11);
  }
  for(let i=0;i<10;i++)dot(i*98,333+Math.sin(i*3)*13,108+i%2*12,"#83d6b1");
  for(let i=0;i<14;i++){
    const y=258+(19*i)%53;
    rect(i*62,y,52,120,["#abcddd","#b2ded3","#c3d6dd"][i%3],4);
    for(let j=0;j<3;j++)for(let m=0;m<4;m++)rect(i*62+7+j*14,y+10+m*19,8,11,"#fff6",2);
  }
  for(const x of [-68,598]){
    rect(x,209,248,153,"#ffe6b5");rect(x-5,196,258,16,"#ca5e47",4);
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)rect(x+8+i*40,225+j*46,26,29,"#5f9bad",3);
    rect(x+84,163,80,200,"#ffb58e");rect(x+79,154,90,12,"#cb5c41",4);
    dot(x+124,207,29,"#c85645");dot(x+124,207,24,"#fff5da");
    rect(x+122,191,4,18,"#255266",2);rect(x+122,205,14,4,"#255266",2);
    rect(x+101,298,46,59,"#507d95",3);
  }
  for(let i=0;i<17;i++)dot(i*52,356+(i%2)*5,30+i%3*5,"#37a681");
  rect(0,363,800,25,"#a2dd67");rect(0,387,800,93,"#ea8e64");
  for(let y=394;y<480;y+=39)rect(0,y,800,3,"#ffe3bb");
  return c;
}
function runnerScene(g){
  const t=g.travel;
  for(let i=0;i<9;i++)box(i*110-t%110,411,48,5,3,"#fff8dd");
  for(let i=0;i<7;i++){
    const x=i*154-(t*.45)%154;
    box(x,352,6,28,2,"#fff");box(x,354,154,5,2,"#fefce3");
  }
}
function obstacle(o){
  const x=o.x,w=o.width,y=387-o.height-(o.above||0);
  if(o.kind==="drone"){
    for(const i of [-1,1]){box(x+i*22-14,y,28,5,2,ink);box(x+i*22-2,y,4,18,2,ink);}
    box(x-32,y+12,64,24,10,"#6449a5");circle(x,y+23,8,"white");circle(x,y+23,5,"#e94c52");
  }else if(o.kind==="bush"){
    circle(x,y+25,24,"#186f62");circle(x-10,y+42,18,"#269371");circle(x+9,y+42,18,"#269371");
    circle(x-6,y+16,6,"#ef5e45");
  }else if(o.kind==="cone"){
    ctx.fillStyle="#ef552f";ctx.beginPath();ctx.moveTo(x-17,386);ctx.lineTo(x,y);ctx.lineTo(x+17,386);ctx.fill();
    box(x-10,y+21,20,7,2,"white");box(x-22,381,44,6,2,ink);
  }else{
    box(x-w/2,y,w,o.height,5,"#9b482e");box(x-w/2+4,y+4,w-8,o.height-10,3,"#feb13d");
    label(o.kind==="fence"?"××":"!",x,y+o.height/2,27,ink);
  }
}
function arenaScene(g){
  const {x,y}=pit;
  circle(x,y+10,g.r+5,"#087a98");circle(x,y,g.r+4,"#99f2fa");circle(x,y,g.r,"#c9f7f5");
  for(const v of [.35,.68,.96])ring(x,y,g.r*v,"#89dadb",2);
  box(x-1,y-g.r,2,g.r*2,1,"#83d1da");
}
function sportsPoster(k){
  if(k==="A"){
    star(94,125,18);star(553,61,15);star(597,325,19);
    obstacle({kind:"cone",x:160,height:45,width:36});
    obstacle({kind:"drone",x:678,height:36,width:66,above:106});
    for(const [x,y] of [[206,295],[246,271],[289,265]]){circle(x,y,13,"#d58720");circle(x,y,10,gold);label("★",x,y,13,"#ce771b");}
    sprite(ctx,currentHero(),401,350,39,1,true,.38);
  }else{
    for(const i of [0,1]){
      const x=i?652:148;
      circle(x,310,61,i?"#ff8597":"#6da5ff");circle(x,310,54,"#ebfaff");
      sprite(ctx,team.heroes[i?team.second:team.selected],x,310,46,i?-1:1);
      label((i+1)+"P",x,402,25);
    }
    star(188,107,18);star(590,93,13);
  }
}
