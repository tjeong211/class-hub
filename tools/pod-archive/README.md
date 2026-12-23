# POD 자동 아카이브 (Google Apps Script)

매일 오후 3시쯤(LA 시간), POD 날짜로부터 **8일 지난 슬라이드**를
`POD - Problem of the Day 2026-27` → `POD Archive 2026-27 (Teacher Only)` 로 옮깁니다.

- 발표자 노트(정답)도 같이 옮겨집니다.
- 아카이브는 **최신 주가 맨 앞**이에요 (Week 17 → 16 → 15 …). 주 안에서는 월 → 목 순서예요.
  새 주는 제목 슬라이드 바로 뒤에, 같은 주의 다음 날은 그 주 끝에 들어갑니다.
- **주가 바뀌면** 아카이브에 "Week N" 구분 슬라이드가 그 주의 첫 슬라이드 앞에 들어갑니다.
  - live 덱에 그 주 구분 슬라이드가 있으면 그것을 복사하고,
  - 없으면 아카이브의 마지막 구분 슬라이드와 똑같은 모양으로 새로 만듭니다:
    `Week 18` / `December 14 – 17` (그 주 월~목) / `Dividing Fractions (6.NS.1)` (POD 슬라이드의 `Week 18 · ...` 줄에서).
- live 덱의 구분 슬라이드는 그 주 슬라이드가 다 옮겨지면 빠집니다. 미리 만들어 둔 다음 주 구분 슬라이드는 그대로 둡니다.
- 제목 슬라이드와 TEMPLATE 슬라이드는 옮기지 않습니다.
- 사이트의 "Today's Problem / Past Problems" 버튼은 "웹에 게시" 링크라서 자동으로 바뀝니다.

슬라이드는 지금처럼 만들면 됩니다: 날짜 줄은 `Monday, January 4` 형식, 그 밑 줄은 `Week 20 · ...` 형식.

## 스크립트 속성 (파일 ID 넣기)
코드는 공개 저장소에 있어서 **파일 ID를 코드에 쓰지 않아요.** 대신 Apps Script에 한 번 넣어 둡니다.
값이 없으면 실행할 때 "Script Properties에 LIVE_ID를 넣어주세요" 오류가 나고 멈춰요.

1. Apps Script 프로젝트 왼쪽 메뉴의 **⚙️ 프로젝트 설정(Project Settings)**
2. 맨 아래 **스크립트 속성(Script Properties)** → **스크립트 속성 추가**
3. 아래 표대로 **속성**과 **값**을 넣고 → **스크립트 속성 저장**

| 속성 | 값 |
|---|---|
| `LIVE_ID` | `POD - Problem of the Day 2026-27` 덱의 파일 ID |
| `ARCHIVE_ID` | `POD Archive 2026-27 (Teacher Only)` 덱의 파일 ID |

파일 ID는 Google 파일 주소의 `/d/` 와 `/edit` 사이 글자예요: `https://docs.google.com/.../d/`**여기**`/edit`
(스크립트 속성은 프로젝트마다 따로예요. **"6th Grade Math POD Slideshow"** 프로젝트에 `LIVE_ID`, `ARCHIVE_ID` 두 개를 넣어요.)

## 설치 (한 번만, 5분)

1. 개인 계정(덱 주인)으로 https://script.google.com 을 열고 **새 프로젝트**를 만듭니다.
2. 프로젝트 이름: `POD Auto Archive`.
3. `Code.gs` 안의 내용을 모두 지우고, `pod-archive.gs` 내용을 통째로 붙여넣고 저장(💾)합니다.
   그다음 위 **스크립트 속성**에 `LIVE_ID`, `ARCHIVE_ID` 를 넣습니다.
4. 위쪽 함수 목록에서 **`previewPOD`** 를 고르고 **실행**을 누릅니다.
   - 처음 한 번 권한 확인 창이 나옵니다: 계정 선택 → "고급" → "POD Auto Archive(으)로 이동" → 허용.
   - 아래 "실행 로그"에 무엇을 옮길지만 나옵니다. **아무것도 바뀌지 않습니다.**
5. 로그가 맞으면 **`setupDailyTrigger`** 를 고르고 **실행**합니다. 이제 매일 오후 3시쯤 저절로 돌아갑니다.

## 확인 / 끄기

- 실행 기록: 왼쪽 메뉴 **실행(Executions)**.
- 끄기: 왼쪽 메뉴 **트리거(Triggers)** → `archivePOD` 옆 ⋮ → 삭제.
- 지금 바로 옮기기: `archivePOD` 를 골라 실행.
- 덱을 새 학년도 덱으로 바꾸면 **스크립트 속성**의 `LIVE_ID`, `ARCHIVE_ID` 값만 새 파일 ID로 바꿉니다 (코드는 그대로).
- `previewReorder` / `reorderArchiveNewestFirst` (한 번만): 예전(오래된 주가 앞) 아카이브를 최신 주가 앞으로 바꿉니다. preview는 로그만.
- `lockLiveDeck` (한 번만): live 덱의 "링크가 있는 모든 사용자" 공유를 끕니다. 사이트 버튼은 "웹에 게시" 링크라 계속 열려요.
