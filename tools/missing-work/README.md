# Missing Work 조회 (Apps Script 웹앱)

학생이 Class Hub에서 반을 고르고 **6자리 학생 번호**를 넣으면, 이 웹앱이 **비공개** 트래커 시트를 읽어
그 학생의 과제만 돌려줘요: 과제 이름, week, 상태(완료 / 미제출 / 면제).
이름, 다른 학생 줄, "# Missing" 칸은 절대 보내지 않아요. 트래커 시트는 공유하지 않아도 돼요.

## 트래커 시트 모양 (반마다 탭 하나, 예: `Period 1`)
- 첫 칸이 `Student` 인 제목 줄, 그다음 `# Missing`, 그다음 과제마다 한 칸
- 제목 줄 어딘가에 **`Student #`** 칸 (학생마다 6자리 번호)
- 제목 줄 **바로 위 줄** = 각 과제의 week (`13` 또는 `Week 13`). 비어 있으면 과제 이름 속 week를 씀 (`POD Week 13`)
- 체크 = 제출, 체크 안 됨/빈칸 = 미제출, `EX` = 면제

## 설치 (한 번만)
1. script.google.com → **새 프로젝트** → 이름 `Class Hub Missing Work`
2. `Code.gs` 내용을 지우고 `missing-work.gs` 를 통째로 붙여넣고 저장
3. ⚙️ **프로젝트 설정 → 스크립트 속성** → `TRACKER_ID` = 트래커 시트의 파일 ID (주소의 `/d/` 와 `/edit` 사이)
4. `testLookup` 실행 → 권한 허용 ("확인되지 않은 앱" → 고급 → 이동 → 허용) → 로그에 `{"ok":false,"err":"nf"}` 나 과제 목록이 나오면 OK.
   **이 단계를 안 하면 웹앱이 "Page Not Found"를 보여요.**
5. 오른쪽 위 **배포 → 새 배포** → 유형 **웹 앱**
   - 실행 계정: **나**
   - 액세스 권한: **모든 사용자**
   - **배포** → 나온 **웹 앱 URL**(`https://script.google.com/macros/s/.../exec`)을 Claude에게 주기
6. 코드를 고친 뒤에는 **배포 관리 → 수정(연필) → 버전: 새 버전 → 배포** (URL은 그대로)

## 업데이트 방법 (새 성적이 들어올 때마다)
사이트와 웹앱은 손대지 않아요. **트래커 시트만** 바뀌면 학생 화면도 바로 바뀌어요.

1. Canvas → 각 반 **성적(Grades) → 내보내기(Export) → CSV**. Canvas는 반(섹션)마다 따로 내보내요. 6개 반이면 파일 6개예요.
2. CSV 파일들을 Claude에게 보내고 "Missing Work 업데이트해줘"라고 하기.
3. Claude가 하는 일:
   - 각 탭의 체크를 새 점수로 바꿔요 (점수 0보다 큼 = 체크, 0점이나 빈칸 = 미제출, `EX` = 면제).
   - 새로 들어온 학생은 줄을 추가해요. `Student #` = CSV의 **SIS User ID** 숫자 6자리 (`STU_905277` → `905277`).
   - 새 과제는 칸을 추가하고, 수학이면 제목 줄 위에 week를 적어요.
   - 2번째 줄 메모의 날짜를 바꿔요 → 학생 화면의 **"Updated …"** 날짜가 돼요.
   - 결과를 먼저 보여 주고 확인을 받아요.
4. CSV는 대화에서만 쓰고 저장소에는 절대 올리지 않아요 (학생 이름·성적이 들어 있어요).

**넣지 않는 과제:** Group Project, Extra Credit, 0점 만점 과제(Math Response, Task Model 등), 아직 아무도 점수가 없는 과제.

**직접 고칠 때:** 시트에서 체크박스를 켜고 끄거나 `EX`를 적으면 바로 반영돼요. 학생 줄을 지우거나 `Student #` 칸을 지우지만 않으면 돼요.

## 반과 탭
| 사이트 반 | 시트 탭 | 화면 |
|---|---|---|
| Math P1 / P4 | `Period 1` / `Period 4` | week별로 묶어서 (최신 week 먼저) |
| Social Studies P3 / P5 | `Period 3 Social Studies` / `Period 5 Social Studies` | week 없이 목록만 |
| Intervention P6 / P7 | `Period 6 Intervention` / `Period 7 Intervention` | week 없이 목록만 |

탭 이름을 바꾸면 `site/data/settings.js` 의 `MISSING.tabs` 도 같이 바꿔야 해요.
새 학기(Trimester)에 새 시트를 쓰면 Apps Script의 `TRACKER_ID` 만 새 시트 ID로 바꾸면 돼요 (재배포 필요 없음).

## 문제가 생기면
- 학생 화면에 "Could not connect" → 웹앱 주소나 배포 확인. 시크릿 창에서
  `…/exec?k=Period%201&id=111111` 을 열어 `{"ok":false,"err":"nf"}` 가 나오면 웹앱은 정상이에요.
- 반 이름은 `k=` 로 보내요. **`c` 는 Apps Script가 따로 쓰는 이름이라 쓰면 안 돼요** ("Page Not Found"가 나와요).
- "The list is not ready yet" → 스크립트 속성 `TRACKER_ID` 이름과 값 확인.

## 알아둘 것
- 번호만 알면 그 학생의 목록을 볼 수 있어요 (선생님 결정, 2026-12-30). 이름은 안 보여요.
- 모든 조회를 합쳐 1분에 120번까지만 받아요 (번호를 마구 넣어 보는 것을 늦추기 위해).
