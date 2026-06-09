# Task 012: 성능 최적화 및 Vercel 배포

> **Phase 4: 고급 기능 및 최적화**
> 관련 기능: 전 기능 (배포 및 운영 환경 구성)
> 선행: Task 011 (UX/접근성 완료), `npm run build` 통과

## 고수준 명세

개발 환경에서 완성된 서비스를 Vercel 프로덕션 환경에 배포하고 운영 준비 상태를 갖춘다.
주요 작업은 세 영역이다:

1. **캐싱/재검증 튜닝**: 현재 `revalidate = 60` 고정값을 검토하고, 목록·상세 페이지에
   적절한 ISR 주기를 설정한다. 불필요한 중복 API 호출이 없는지 점검한다.
2. **Vercel 배포**: Vercel 프로젝트 생성, 환경변수(`NOTION_API_KEY`,
   `NOTION_DATABASE_ID`, `NEXT_PUBLIC_BASE_URL`, `SUPPLIER_*`) 설정,
   `npm run build` 프로덕션 빌드 검증 후 배포한다.
3. **스모크 테스트**: 배포된 프로덕션 URL에서 주요 기능(목록 조회, 상세 조회,
   PDF 다운로드, 링크 복사, 오류 분기)이 정상 동작하는지 확인한다.

> **최소 변경 원칙**: 배포를 위한 환경 설정·캐싱 튜닝에 집중하고, 기능 코드 변경은
> 빌드 오류 수정에 한정한다.

## 관련 파일

### 신규/확장

- `vercel.json` — 필요 시 리전/환경 설정 (필수 아님, Vercel 대시보드로 대체 가능)

### 수정

- `src/app/invoice/[id]/page.tsx` — `revalidate` 값 재검토 (현재 60초)
- `src/app/invoices/page.tsx` — `revalidate` 값 재검토 (현재 60초)
- 빌드 오류 발생 시 해당 파일 수정

### 참조

- `src/lib/env.ts` — 환경변수 스키마 (Vercel에 동일 키 등록 필요)
- `.env.local` — 로컬 환경변수 참조 (Vercel 대시보드에 동일 값 입력)
- `package.json` — `build` 스크립트

## 수락 기준

- [ ] `npm run build` 오류 없이 통과
- [ ] Vercel 프로젝트에 모든 환경변수가 등록되어 있음
- [ ] 배포된 URL에서 견적서 목록 페이지가 정상 로딩됨
- [ ] 배포된 URL에서 견적서 상세 페이지가 Notion 실데이터로 정상 렌더링됨
- [ ] 배포된 URL에서 존재하지 않는 ID 접속 시 not-found 화면이 표시됨
- [ ] 배포된 URL에서 PDF 다운로드가 정상 동작함
- [ ] 배포된 URL에서 링크 복사 버튼이 정상 동작하고 URL이 프로덕션 도메인을 포함함

## 구현 단계

- [x] 1. `npm run build` 로컬 프로덕션 빌드 검증 및 오류 수정
- [x] 2. `revalidate` 값 재검토 및 적절한 값으로 조정 (목록: 300초, 상세: 60초 등)
- [ ] 3. Vercel 프로젝트 생성 및 Git 레포지토리 연결
- [ ] 4. Vercel 환경변수 등록 (`NOTION_API_KEY`, `NOTION_DATABASE_ID`,
     `NEXT_PUBLIC_BASE_URL`, `SUPPLIER_NAME`, `SUPPLIER_BUSINESS_NUMBER`,
     `SUPPLIER_ADDRESS`, `SUPPLIER_CONTACT_NAME`, `SUPPLIER_CONTACT_EMAIL`,
     `SUPPLIER_CONTACT_PHONE`)
- [ ] 5. `NEXT_PUBLIC_BASE_URL`을 Vercel 배포 도메인으로 업데이트
- [ ] 6. Vercel 배포 실행 및 빌드 로그 확인
- [ ] 7. 배포 환경 스모크 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 배포 환경 스모크 테스트

- [ ] 프로덕션 URL 접속 시 목록 페이지가 정상 로딩되고 Notion 데이터가 표시됨
- [ ] 프로덕션 URL에서 견적서 상세 페이지가 정상 렌더링됨 (공급자/품목/합계)
- [ ] 존재하지 않는 UUID로 접속 시 not-found 화면 표시 확인
- [ ] 비 UUID ID 접속 시 not-found 즉시 분기 확인

### 핵심 기능 동작 확인

- [ ] PDF 다운로드 버튼 클릭 시 PDF 파일 생성/다운로드 동작 확인
- [ ] 링크 복사 버튼 클릭 시 클립보드에 프로덕션 도메인 기반 URL이 복사됨 확인
- [ ] 복사된 URL이 `NEXT_PUBLIC_BASE_URL`(프로덕션 도메인) 포함 여부 확인

### 성능·캐싱

- [ ] 상세 페이지 재로딩 시 ISR 캐싱이 동작하여 Notion API 중복 호출 없는지 확인
      (네트워크 탭 또는 서버 로그 기준)
