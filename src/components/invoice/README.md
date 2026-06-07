# 견적서 도메인 컴포넌트

견적서 상세/목록 페이지에서 사용하는 도메인 전용 컴포넌트를 배치하는 디렉토리입니다.

> shadcn/ui 범용 컴포넌트는 `@/components/ui`에, 레이아웃 컴포넌트는 `@/components/layout`에 위치합니다. 견적서 비즈니스 로직과 결합된 컴포넌트만 이 디렉토리에 둡니다.

## 배치된 컴포넌트 (Phase 2 완료)

| 파일                        | export                | 설명                                                          |
| --------------------------- | --------------------- | ------------------------------------------------------------- |
| `status-badge.tsx`          | `StatusBadge`         | 견적 상태(대기/승인/거절) 배지 (F011)                         |
| `invoice-meta.tsx`          | `InvoiceMeta`         | 견적 번호/작성일/유효기간/상태, 만료 표기 (F011)              |
| `supplier-section.tsx`      | `SupplierSection`     | 공급자 정보(상호/사업자번호/주소/담당자/이메일) (F002)        |
| `client-section.tsx`        | `ClientSection`       | 클라이언트명 (F002)                                           |
| `item-table.tsx`            | `ItemTable`           | 품목 테이블(품명/수량/단가/금액) (F002)                       |
| `invoice-summary-total.tsx` | `InvoiceSummaryTotal` | 총액 (부가세 미적용) (F002)                                   |
| `invoice-actions.tsx`       | `InvoiceActions`      | PDF 다운로드/링크 복사 버튼 (UI, 동작은 Phase 3) (F003, F005) |
| `invoice-detail.tsx`        | `InvoiceDetail`       | 상세 뷰 조합 컨테이너                                         |
| `invoice-list.tsx`          | `InvoiceList`         | 목록(데스크톱 테이블/모바일 카드) (F004)                      |
| `invoice-row-actions.tsx`   | `InvoiceRowActions`   | 행별 링크 복사 버튼 (UI, 동작은 Phase 3) (F005)               |
| `invoice-list-empty.tsx`    | `InvoiceListEmpty`    | 빈 목록 상태                                                  |
| `error-state.tsx`           | `ErrorState`          | 오류 유형별 안내/오류 코드 (F010)                             |

> 동작(PDF 생성·클립보드 복사·Notion 실데이터)은 Phase 3에서 연결됩니다.
> 포맷 유틸은 `@/lib/format`, 더미 데이터는 `@/lib/mock/invoice`를 사용합니다.

## 규칙

- 경로 별칭 `@/components/invoice` 사용
- 클래스 병합은 `cn()` (`@/lib/utils`)
- 기본은 Server Component, 상호작용(클립보드/PDF) 필요 시에만 `'use client'`
- 도메인 타입은 `@/lib/types`에서 import
