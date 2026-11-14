import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 모든 요청 전에 실행되어 만료가 가까운 로그인 토큰을 갱신하고,
// 갱신된 cookie를 브라우저 응답에 실어 보낸다.
// (Server Component는 cookie를 쓸 수 없기 때문에 이 단계가 필요하다.)
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // getUser()가 호출되어야 토큰 갱신이 일어난다. 이 줄을 지우지 않는다.
  await supabase.auth.getUser();

  return response;
}
