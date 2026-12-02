import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16에서는 middleware.ts 대신 proxy.ts를 사용한다.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // 정적 파일과 이미지 요청은 제외
    // (앱 설치용 파일: 서비스 워커 sw.js, 오프라인 안내 offline.html, 앱 정보 manifest,
    //  구글 플레이 앱 연결용 /.well-known/ 도 로그인 확인 없이 그대로 보낸다)
    "/((?!_next/static|_next/image|favicon.ico|sw\\.js|offline\\.html|manifest\\.webmanifest|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
