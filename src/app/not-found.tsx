/**
 * 404 페이지 - 존재하지 않는 견적서 접근 시 표시
 * F010: 오류 처리 및 안내
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-2xl font-bold">견적서를 찾을 수 없습니다</h1>
      <p className="text-muted-foreground mt-2">
        유효하지 않은 링크이거나 만료된 견적서입니다.
      </p>
    </main>
  )
}
