/**
 * 견적서 PDF 생성 유틸리티 (클라이언트 전용)
 *
 * 견적서 DOM 영역을 html2canvas로 캡처한 뒤 jsPDF로 A4 규격 PDF로 변환·저장합니다.
 * - 내용이 한 페이지(A4)를 넘으면 다중 페이지로 분할합니다.
 * - `no-print` 클래스를 가진 요소(액션 버튼 등)는 캡처에서 제외합니다.
 *
 * html2canvas-pro/jsPDF는 브라우저 전용이므로 동적 import로 로드하여 SSR 번들에서 분리합니다.
 *
 * html2canvas(원본) 대신 html2canvas-pro를 사용합니다:
 * Tailwind CSS v4 / shadcn 테마는 lab()·oklch() 등 최신 CSS 색상 함수를 사용하는데,
 * html2canvas 1.x는 이를 파싱하지 못해 캡처가 실패합니다(unsupported color function).
 * html2canvas-pro는 동일 API를 유지하면서 이 색상 함수들을 지원합니다.
 */

/**
 * 대상 요소를 A4 PDF로 변환하여 다운로드합니다.
 *
 * @param element - 캡처할 DOM 요소 (견적서 본문 영역)
 * @param fileName - 저장할 파일명 (예: "견적서_INV-2026-001.pdf")
 * @throws 캡처/변환 실패 시 에러를 그대로 전파 (호출부에서 토스트 처리)
 */
export async function generateInvoicePdf(
  element: HTMLElement,
  fileName: string
): Promise<void> {
  // 브라우저 전용 라이브러리 — 동적 import로 로드하여 서버 번들에서 분리
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ])

  const canvas = await html2canvas(element, {
    scale: 2, // 고해상도 캡처
    useCORS: true,
    backgroundColor: '#ffffff',
    // 액션 버튼 등 인쇄 제외 요소는 캡처에서 제거
    ignoreElements: el => el.classList?.contains('no-print') ?? false,
  })

  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  // 캡처 이미지를 페이지 폭에 맞춰 스케일
  const imgWidth = pageWidth
  const imgHeight = (canvas.height * imgWidth) / canvas.width

  let heightLeft = imgHeight
  let position = 0

  // 첫 페이지
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight

  // 남은 높이가 있으면 페이지를 추가하며 이미지를 위로 이동시켜 분할
  while (heightLeft > 0) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  pdf.save(fileName)
}
