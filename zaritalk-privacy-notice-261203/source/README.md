# 개인정보 처리방침 개정 안내 팝업

## 화면 및 노출

- 앱 웹뷰·모바일 웹은 Bottom Sheet, PC 웹은 가운데 Dialog를 씁니다. 자리톡 디자인 시스템 v1의 겹침 규칙에서 모바일의 짧은 안내와 행동에 Bottom Sheet를 지정합니다.
- 공통 딤은 `bg-overlay`(#222 50%)입니다. 시트는 모바일 콘텐츠 최대 폭 360px, 상단 모서리 20px, 좌우 16px, 하단 16px + 안전 영역입니다. PC Dialog는 최대 폭 312px, 모서리 16px, 위 24px·나머지 안 여백 16px입니다.
- 왼쪽 [닫기]는 Secondary, 오른쪽 [자세히 보기]는 Primary입니다. 같은 폭으로 나누고 간격은 8px, 높이는 시트 52px / Dialog 48px입니다. 시행일은 `text-caption-1 text-secondary`입니다.
- 로그인한 임대인·세입자에게만 실제 배포 시각부터 2026년 12월 31일 23:59:59.999(한국 시간)까지 표시합니다. [닫기], [자세히 보기], 딤, Esc, 시트의 ×로 닫으면 확인 상태를 저장합니다. [자세히 보기]는 저장 후 `PRIVACY_POLICY_URL`로 이동합니다.
- `privacy_notice_20261210_seen`에 확인한 회원 식별자 목록을 저장합니다. 같은 브라우저·웹뷰 저장소에서 계정을 구분하며, 기기·브라우저·origin 간 공유가 필요하면 서버에서 확인 상태를 관리해야 합니다.

## 파일과 연결 위치

- `PrivacyNoticeModal.tsx` — 공용 컴포넌트와 `usePrivacyNotice()`. 웹·웹뷰의 로그인 완료 후 공통 레이아웃에 한 번 마운트하세요. 로그인 상태, 안정적인 비개인 계정 ID, 회원 유형(`LESSOR` / `LESSEE`), 모바일 여부, 시간대가 포함된 실제 배포 시각, 운영 `PRIVACY_POLICY_URL`을 연결합니다.
- `preview/index.html` — 세입자 앱·임대인 앱·PC 웹·닫은 뒤 상태의 정적 미리보기. 배경은 예시 데이터이며 자세히 보기 링크에는 지정한 Notion 주소를 사용합니다. `preview/shot_mobile.png`와 `preview/shot_all.png`는 Chrome 캡처입니다.
- 운영 빌드에서 `Popup.Container`, `Popup.SmallSizeContents`, `Popup.SmallSizeNoSpaceContents`, `Popup.CloseIcon`을 확인했습니다. 디자인 시스템 문서는 서비스 시트의 `BottomSheet.Container` / `BottomSheet.Contents`를 소개합니다. 시드가 실제 UI import를 확인하고 v1 시트의 제목·설명·하단 버튼 슬롯을 서비스 컴포넌트에 연결해야 합니다.

## 스테이지 체크리스트

- [ ] 비로그인·대상 외 역할에는 숨김. 임대인·세입자는 배포 전 숨김, 배포 시각부터 표시, 1월 1일 00:00(KST)부터 숨김.
- [ ] 갱신·재로그인 후 닫힘 유지. 같은 저장소에서 다른 회원으로 전환하면 그 회원의 저장 상태 적용. iOS·Android 웹뷰 저장소 유지 확인.
- [ ] 자세히 보기 → 운영 정책 URL 이동 → 복귀 후 숨김. 웹뷰의 기기 뒤로 가기를 시트의 `onClose`에 연결하고 확인.
- [ ] 390px 이하와 PC에서 문구·버튼 잘림, iOS 하단 안전 영역, 배경 스크롤 잠금, 포커스 이동·복귀 확인. 공용 컴포넌트에 v1 치수 반영 여부 확인.
