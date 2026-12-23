# 주간 스케줄 이메일 (Apps Script)

매주 일요일 저녁 7시쯤 Gmail로 "이번 주 Math 스케줄" 이메일이 와요.
버튼을 누르면 Class Hub Planner의 **This Week** 탭이 열려요. 레슨 칸(노란색)에 `U5 L6`처럼 적으면 끝.

- 지난주 내용은 **Log** 탭으로 옮겨져서 언제든 다시 볼 수 있어요.
- 방학 주에는 이메일이 오지 않아요 (날짜는 **Breaks** 탭을 봐요).
- Claude가 월요일 새벽에 This Week를 읽고, 그날 시간에 Slides를 올린 뒤 **Posted** 칸에 적어요.

## 설치 (한 번만)
1. script.google.com → **"6th Grade Math This Week"** 프로젝트 열기 (POD와 따로 있는 프로젝트)
2. 파일 `weekly-email` 열기 (없으면 왼쪽 **파일 +** → 스크립트 → 이름 `weekly-email`) → `weekly-email.gs` 내용 전체 붙여넣기 → 저장
   그다음 아래 **스크립트 속성**에 `PLANNER_ID` 를 넣기
3. 위쪽 함수 목록에서 `previewWeeklyEmail` 선택 → 실행 → 권한 허용 → 실행 로그 확인
4. `setupWeeklyEmail` 실행 → "Done" 이 나오면 끝

## 스크립트 속성 (파일 ID 넣기)
코드는 공개 저장소에 있어서 **파일 ID를 코드에 쓰지 않아요.** 대신 Apps Script에 한 번 넣어 둡니다.
값이 없으면 실행할 때 "Script Properties에 PLANNER_ID를 넣어주세요" 오류가 나고 멈춰요.

1. Apps Script 프로젝트 왼쪽 메뉴의 **⚙️ 프로젝트 설정(Project Settings)**
2. 맨 아래 **스크립트 속성(Script Properties)** → **스크립트 속성 추가**
3. 아래 표대로 **속성**과 **값**을 넣고 → **스크립트 속성 저장**

| 속성 | 값 |
|---|---|
| `PLANNER_ID` | `Class Hub Planner` 시트의 파일 ID |

파일 ID는 Google 파일 주소의 `/d/` 와 `/edit` 사이 글자예요: `https://docs.google.com/.../d/`**여기**`/edit`
(스크립트 속성은 프로젝트마다 따로예요. 이 프로젝트에는 `PLANNER_ID` 하나만 넣어요.)
