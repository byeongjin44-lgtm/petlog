import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 메일 링크(회원가입 인증, 비밀번호 재설정)를 누르면 Supabase가 이 주소로 보낸다.
//   /auth/callback?code=...&next=/reset-password
// code를 로그인 세션으로 바꾼 뒤 next 경로로 이동한다.

// 다른 사이트로 보내는 것을 막기 위해 우리 사이트 안의 경로만 허용한다.
// ("//evil.com", "/\\evil.com", 탭·줄바꿈을 끼운 "/\t/evil.com" 등은
//  최종 주소의 origin이 달라지므로 거부된다)
function safeNextUrl(next: string | null, origin: string) {
  const fallback = new URL("/pets", origin);

  if (!next || !next.startsWith("/") || /[\x00-\x1F\\]/.test(next)) {
    return fallback;
  }

  const target = new URL(next, origin);

  return target.origin === origin ? target : fallback;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextUrl(searchParams.get("next"), origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(next);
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
