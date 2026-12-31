# 화정 AI 캠프 · 게임 공방

**첫 실행**　[전체 ZIP 받기](https://github.com/hwajungcamp/AI-camp-Template-Repository/archive/refs/heads/main.zip) → 압축 풀기 → 맨 위의 `index.html`을 Chrome 또는 Edge에서 열기

기본 캐릭터 **별이**와 **달이**로 지금 바로 수업을 연습할 수 있습니다. 학생 그림은 캠프 첫날에 추가합니다. 수업용 HTML 한 파일에 그림, 게임 코드, 효과음이 들어 있습니다. 실행에는 로그인, 인터넷 연결, Node.js 또는 AI 계정이 필요하지 않습니다. 저장소에서 자료를 받는 교사에게는 GitHub 접근 권한이 필요합니다.

## 어떤 파일을 열까요?

| 상황 | 열거나 나눠 줄 파일 | 할 일 |
|---|---|---|
| 교사 리허설과 작품 취합 | [index.html](index.html) | 세 팀의 JSON을 함께 열고 축제 파일 만들기 |
| 1일차 A팀 | [dist/A.html](dist/A.html) | **등굣길 무한 질주** · 2단 점프와 슬라이드로 장애물을 피하고 코인 모으기 |
| 1일차 B팀 | [dist/B.html](dist/B.html) | **운동장 몬스터 생존기** · 이동과 자동 공격, 보석을 모아 스킬 8종 중 제시된 3장에서 한 장 선택 |
| 1일차 C팀 | [dist/C.html](dist/C.html) | **별빛 밀어내기 대전** · 한 키보드로 둘이 겨루고 두 판 먼저 이기기 |
| 더 쉬운 조작이 필요할 때 | [dist/D.html](dist/D.html) | **급식실 대소동** · 간식 받기와 콤보 |
| 문제를 만들고 싶을 때 | [dist/E.html](dist/E.html) | **학교 탈출 대작전** · 미로 속 친구의 퀴즈를 풀고 열쇠 모으기 |
| 2일차 시연과 비상용 | [dist/festival.html](dist/festival.html) | 기본 캐릭터로 A·B·C 체험. 학생 작품을 담은 파일은 아래 순서로 따로 저장 |

GitHub에서 HTML 링크를 누르면 소스가 보일 수 있습니다. ZIP을 풀고 **내 컴퓨터의 파일**을 더블클릭하세요. 교사가 학생들에게는 해당 팀 HTML만 전달해도 됩니다.

## 1일차에서 2일차로

1. 각 팀은 대표 컴퓨터 한 대에서 **캔바 PNG 불러오기**로 팀 그림을 추가합니다. 공통 명단은 기본 2명과 학생 그림 최대 48장입니다. 별명만 사용하세요.
2. 제목, 난이도, 목표, 특별 규칙을 바꾸고 플레이합니다. **저장 · 내보내기 → 팀 프로젝트 저장**으로 팀당 최종 JSON 한 개를 제출합니다. 자동 저장되지 않습니다.
3. 교사는 새 `index.html`에서 **프로젝트 열기**를 누르고 세 팀의 JSON을 **한꺼번에 선택**합니다. 따로 열면 마지막에 연 명단으로 바뀝니다.
4. **전체 프로젝트 저장**으로 백업합니다. 세 게임과 캐릭터를 확인한 뒤 **축제 오락실 저장**을 누릅니다. 예비 D·E를 포함해 원하는 세 게임을 고를 수 있습니다.
5. 새로 받은 `camp-ABC-festival.html`을 다른 PC에서 시험하고 학교가 허용한 경로로 공유합니다. 캐릭터 그림과 별명이 파일에 포함됩니다. 학생 파일은 교사 전용 폴더에 보관하고 이 저장소에는 올리지 마세요.

## 수업 자료

- [교사용 운영안과 문제 해결](docs/TEACHER_GUIDE.md) · 4시간 시간표, 교사 후속 작업, 2일차 체험
- [학생 캔바 안내](docs/CANVA_GUIDE.md) · [그림 보정 도구](tools/character-prep.html) · [인쇄용 팀 설계 카드](docs/mission.html) · [체험 기록지](docs/festival-card.html)
- [AI 요청문과 소스 안내](docs/PROMPT_GUIDE.md) · [계정 사용량 리허설](docs/usage.html)
- [그림과 소리 목록](docs/ASSETS_LIST.md) · [아이콘 48개 보기](tools/icon-catalog.html) · [외부 자료 원본과 라이선스](vendor/README.md)

## 교사가 코드를 수정할 때

`games/A`부터 `games/E`까지 각 팀 폴더에 설정 `config.js`, 난이도와 배치 `levels.js`, 동작 `rules.js`가 있습니다. B의 카드는 `skills.js`, E의 문제는 `dialogues.js`에 있습니다. 공통 동작은 `core/`, 화면은 `ui/`, 배경과 오브젝트는 `assets/`에 있습니다.

Node.js 20 이상이 있는 교사 PC에서 프로젝트 최상위 폴더를 열고 다음 명령을 실행합니다. 패키지 설치 과정은 없습니다.

```sh
node build.mjs
npm test
```

학생 프로젝트에는 그림과 설정이 저장됩니다. 코드를 바꿨다면 새로 빌드한 `index.html`에서 백업 JSON을 다시 열고 축제 파일을 새로 내보내세요. 자세한 점검 방법은 [교사용 운영안](docs/TEACHER_GUIDE.md)을 참고하세요.
