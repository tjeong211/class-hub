# 주간 스케줄 이메일 (Apps Script)

매주 일요일 저녁 7시쯤 Gmail로 "이번 주 Math 스케줄" 이메일이 와요.
버튼을 누르면 Class Hub Planner의 **This Week** 탭이 열려요. 레슨 칸(노란색)에 `U5 L6`처럼 적으면 끝.

- 지난주 내용은 **Log** 탭으로 옮겨져서 언제든 다시 볼 수 있어요.
- 방학 주에는 이메일이 오지 않아요 (날짜는 **Breaks** 탭을 봐요).
- Claude가 월요일 새벽에 This Week를 읽고, 그날 시간에 Slides를 올린 뒤 **Posted** 칸에 적어요.

## 설치 (한 번만)
1. script.google.com → 이미 있는 "6th Grade Math POD Slideshow" 프로젝트 열기
2. 왼쪽 **파일 +** → 스크립트 → 이름 `weekly-email` → `weekly-email.gs` 내용 전체 붙여넣기 → 저장
3. 위쪽 함수 목록에서 `previewWeeklyEmail` 선택 → 실행 → 권한 허용 → 실행 로그 확인
4. `setupWeeklyEmail` 실행 → "Done" 이 나오면 끝
