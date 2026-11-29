"use client";

import Link from "next/link";

// 페이지에서 예상하지 못한 오류(DB 조회 실패 등)가 나면 이 화면이 보인다.
// 사용자에게는 안내 문구만 보여주고, 실제 오류 메시지는 개발 중에만 보여준다.
// (운영 빌드에서는 Next.js도 서버 오류 메시지를 숨기고 digest(오류 코드)만 전달한다.
//  같은 digest가 서버 로그에 남으므로 문의가 오면 이 코드로 원인을 찾을 수 있다.)
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">
          문제가 발생했습니다
        </h1>

        <p className="mt-4 text-sm leading-6 text-zinc-600">
          일시적인 문제로 화면을 불러오지 못했습니다.
          <br />
          잠시 후 다시 시도해주세요.
        </p>

        {/* 개발 중(npm run dev)에만 실제 오류 내용을 보여준다. */}
        {process.env.NODE_ENV === "development" && (
          <p className="mt-4 break-all text-xs text-red-600">
            {error.message}
          </p>
        )}

        {error.digest && (
          <p className="mt-2 text-xs text-zinc-400">오류 코드: {error.digest}</p>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-700"
          >
            다시 시도
          </button>

          <Link
            href="/"
            className="rounded-xl border border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            처음으로
          </Link>
        </div>
      </section>
    </main>
  );
}
