# 화정 AI 캠프 저장소 작업 안내

- 답변과 학생용 문구는 쉬운 한국어로 씁니다. 먼저 요청받은 팀 폴더만 살핍니다.
- A 무한 질주, B 서바이벌, C 2인 밀어내기, D 급식실, E 학교 탈출입니다.
- 제목·목표·힌트는 games/<팀>/config.js, 난이도·배치는 levels.js, 동작은 rules.js에서 수정합니다. B의 카드와 E의 문항은 각각 skills.js와 dialogues.js에 있습니다.
- config의 increment는 목표 조절 간격입니다. step은 게임 진행 함수입니다. 기존 프로젝트가 열리도록 설정 범위와 형식을 유지하세요.
- 공통 문제일 때만 core/, ui/, assets/를 확인하고 영향받는 게임을 모두 검사하세요. 팀 간 작업을 덮어쓰지 마세요.
- 게임 인터페이스는 init(settings, hero), step(state, settings, dt, controls, hero), draw(state, settings)입니다. step은 계속할 때 값을 반환하지 않습니다. 종료 때 [성공 여부, 설명, 선택 제목], 선택 때 {message, tag, options, choose}를 반환합니다.
- 통합 명단과 JSON v2 호환, 모든 HTML의 오프라인 실행, 무음 시작, 키보드·터치, C의 두 선수 동등한 충돌 조건을 유지합니다. 파일 안에 외부 자원 호출을 추가하지 마세요.
- 학생 이름, 사진, 원본 그림, 저장된 작품, 계정 정보는 채팅·커밋·로그에 넣지 마세요. 테스트는 가상 데이터로 합니다.
- 생성된 index.html, dist/*.html, tools/*.html 전체를 읽거나 직접 편집하지 마세요. vendor/의 고지와 라이선스를 유지합니다.
- 수정 뒤 node build.mjs와 npm test를 실행합니다. 가능하면 python tests/browser.py도 실행합니다. 변경한 소스와 다시 생성된 파일, 확인 결과만 요약합니다.
