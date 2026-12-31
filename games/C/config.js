games.C={
  name:"2인 밀어내기",title:"별빛 밀어내기 대전",field:"한 판 시간",unit:"초",min:15,max:60,increment:5,value:30,
  special:"시간이 갈수록 경기장 축소",hit:23,radius:24,
  guide:"1P 이동 WASD · 대시 F　/　2P 이동 방향키 · 대시 오른쪽 Shift 또는 Enter",
  tip:"두 판 먼저 이기면 승리! 시간 종료 시 중앙에 가까운 선수가 이겨요. 동시에 나가면 무승부예요.",
  statNote:"공정한 대결을 위해 모든 캐릭터의 질량, 크기, 대시 속도가 같아요.",
  goal:s=>"한 판 "+s.target+"초 · 친구를 원 밖으로 밀어내세요!"
};
