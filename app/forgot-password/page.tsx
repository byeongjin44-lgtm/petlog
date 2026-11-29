"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!email) {
      setErrorMessage("가입한 이메일을 입력해주세요.");
      return;
    }

    setIsLoading(true);

    // 메일의 링크 → /auth/callback (로그인 처리) → /reset-password (새 비밀번호 입력)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    });

    setIsLoading(false);

    if (error) {
      setErrorMessage(authErrorMessage(error));
      return;
    }

    setIsSent(true);
  }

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

            <p className="mt-3 text-sm text-zinc-500">비밀번호 재설정</p>
          </div>

          {isSent ? (
            <div className="rounded-xl bg-zinc-50 px-5 py-6 text-center text-sm leading-6 text-zinc-700">
              <p className="font-semibold text-zinc-900">메일을 보냈습니다.</p>
              <p className="mt-2">
                {email} 으로 비밀번호 재설정 링크를 보냈습니다.
                <br />
                메일의 링크를 눌러 새 비밀번호를 입력해주세요.
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                가입된 이메일일 때만 메일이 도착합니다. 몇 분이 지나도 메일이
                없다면 스팸함을 확인해주세요.
              </p>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <p className="text-sm leading-6 text-zinc-600">
                가입한 이메일을 입력하면 비밀번호를 다시 설정할 수 있는 링크를
                보내드립니다.
              </p>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-zinc-700"
                >
                  이메일
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="이메일을 입력해주세요"
                  className="h-12 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-zinc-400"
                />
              </div>

              {errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "보내는 중..." : "재설정 메일 받기"}
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-zinc-500">
            <Link
              href="/login"
              className="font-semibold text-zinc-900 hover:underline"
            >
              로그인으로 돌아가기
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
