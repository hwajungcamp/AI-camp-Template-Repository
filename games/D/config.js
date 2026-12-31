// D팀은 이 파일에서 목표와 점수를 바꿉니다.
games.D={
  name:"급식실",title:"급식실 대소동",field:"목표 점수",unit:"점",
  min:50,max:500,increment:10,value:180,seconds:60,
  special:"세 번 연속 받으면 20점 추가",
  guide:"좌우 방향키로 이동하거나 화면을 누른 채 움직여요.",
  tip:"사과 10점, 햄버거 20점, 별 30점! 회색 쓰레기는 피하세요. 시계는 3초를 더 줘요.",
  statNote:"속도는 이동, 힘은 별 점수, 체력은 방해물을 맞았을 때 잃는 점수에 영향을 줘요.",
  hit:21,radius:28,
  goal:s=>games.D.seconds+"초 안에 간식을 받아 "+s.target+"점을 모으세요."
};
