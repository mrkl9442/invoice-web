# Task 014: 목록 내 클라이언트 공유 링크 복사 기능 통합 및 UX 개선

## 목표

관리자 레이아웃(Task 013) 위에서 기존 링크 복사 기능(Task 009)이 정상 동작함을 확인하고, 관리자 컨텍스트에서의 UX를 검증합니다.

## 관련 파일

- `src/components/invoice/copy-link-button.tsx` — 공유 링크 복사 버튼 (기존)
- `src/components/invoice/invoice-row-actions.tsx` — 목록 행 액션 버튼 (기존)
- `src/components/invoice/invoice-list.tsx` — 견적서 목록 (기존)
- `src/app/(admin)/invoices/page.tsx` — 관리자 목록 페이지

## 현재 구현 상태

Task 009에서 구현된 `CopyLinkButton`이 이미 다음을 지원합니다:

- 복사 → 복사됨 + Check 아이콘 피드백 (`copied` 상태, 2초 후 원복)
- Sonner 토스트 (성공/실패 안내)
- `navigator.clipboard` 우선 + `execCommand` 폴백
- `aria-label` 접근성 속성
- 이벤트 전파 차단 (`e.stopPropagation()`)
- `NEXT_PUBLIC_BASE_URL` 기반 고유 URL 생성 (`getInvoiceShareUrl`)

Task 013으로 관리자 레이아웃이 완성되어 동일한 `InvoiceList` → `InvoiceRowActions` → `CopyLinkButton` 체인이 관리자 레이아웃 내에서도 동일하게 동작합니다.

## 수락 기준

- [x] 관리자 목록 각 행의 복사 버튼이 정확한 고유 URL을 클립보드에 저장
- [x] 버튼 상태: 복사 아이콘 → Check 아이콘 + "복사됨" (2초 후 원복)
- [x] 성공 시 Sonner 토스트, 실패 시 폴백 토스트
- [x] 클립보드 API 미지원 환경 폴백 처리
- [x] `aria-label`로 스크린리더 안내

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [ ] 목록 행의 복사 버튼 클릭 시 클립보드에 정확한 고유 URL 저장 확인
- [ ] 버튼 "복사됨" 피드백 및 성공 토스트 표시 검증

### 실패·엣지 케이스

- [ ] 클립보드 API 미지원/권한 거부 환경에서 폴백 동작 및 안내 메시지 검증
- [ ] 다수 행에서 각각 다른 견적서의 URL이 정확히 복사되는지 확인

### 사용자 플로우 (E2E)

- [ ] 관리자 목록에서 링크 복사 → 복사한 URL로 공개 상세 페이지 접속 → 정상 견적서 렌더링
