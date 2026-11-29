import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "링크를 열 수 없습니다 | petLog",
};

// 메일 링크(가입 인증·비밀번호 재설정) 처리에 실패했을 때 보이는 화면
export default function AuthErrorPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-sm px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">
          링크를 열 수 없습니다
        </h1>

        <p className="mt-4 text-sm leading-6 text-zinc-600">
          링크가 만료되었거나 이미 사용되었습니다.
          <br />
          메일을 요청한 기기·브라우저와 다른 곳에서 열었을 때도 이 화면이 보일 수
          있습니다.
        </p>

        <p className="mt-4 text-sm leading-6 text-zinc-500">
          회원가입 인증 메일이었다면 인증이 이미 끝났을 수 있으니 먼저 로그인해
          보세요.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            로그인
          </Link>

          <Link
            href="/forgot-password"
            className="flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            비밀번호 재설정 메일 다시 받기
          </Link>
        </div>
      </section>
    </main>
  );
}
