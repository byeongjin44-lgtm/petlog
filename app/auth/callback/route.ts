import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 메일 링크(회원가입 인증, 비밀번호 재설정)를 누르면 Supabase가 이 주소로 보낸다.
//   /auth/callback?code=...&next=/reset-password
// code를 로그인 세션으로 바꾼 뒤 next 경로로 이동한다.

// 다른 사이트로 보내는 것을 막기 위해 "/"로 시작하는 내부 경로만 허용한다.
// ("//evil.com", "/\evil.com" 처럼 브라우저가 외부 주소로 해석하는 값은 거부)
function safeNextPath(next: string | null) {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  ) {
    return "/pets";
  }

  return next;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }

    console.error("메일 링크 로그인 처리 실패:", error);
  } else {
    // 링크가 만료된 경우 Supabase가 code 대신 error 값을 붙여 보낸다.
    console.error(
      "메일 링크 오류:",
      searchParams.get("error_code") ?? searchParams.get("error")
    );
  }

  return NextResponse.redirect(new URL("/auth/error", origin));
}
