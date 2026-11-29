import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "새 비밀번호 설정 | petLog",
};

// 비밀번호 재설정 메일의 링크(/auth/callback)를 거치면 로그인된 상태로 이 화면에 온다.
// 로그인한 사용자가 "계정 설정 → 비밀번호 변경"으로 들어와도 같은 화면을 쓴다.
export default async function ResetPasswordPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-white">
      <section className="flex min-h-screen flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="mb-10 text-center">
            <Link
              href="/"
              className="text-3xl font-bold tracking-tight text-zinc-900"
            >
              petLog
            </Link>

            <p className="mt-3 text-sm text-zinc-500">새 비밀번호 설정</p>
          </div>

          {user ? (
            <ResetPasswordForm />
          ) : (
            <div className="text-center text-sm leading-6 text-zinc-600">
              <p>
                링크가 만료되었거나 로그인 정보가 없습니다.
                <br />
                비밀번호 재설정 메일을 다시 받아주세요.
              </p>

              <Link
                href="/forgot-password"
                className="mt-6 flex h-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
              >
                재설정 메일 다시 받기
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
