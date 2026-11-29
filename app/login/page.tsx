"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import LegalLinks from "@/app/components/LegalLinks";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setIsLoading(false);

    if (error) {
      setErrorMessage(authErrorMessage(error));
      return;
    }

    router.push("/");
    router.refresh();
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

            <p className="mt-3 text-sm text-zinc-500">
              반려동물과 함께하는 소중한 일상을 기록하세요.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleLogin}>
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

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                비밀번호
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="비밀번호를 입력해주세요"
                className="h-12 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-zinc-400"
              />
            </div>

            {errorMessage && (
              <p className="text-sm text-red-500">{errorMessage}</p>
            )}

            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-sm text-zinc-500 hover:text-zinc-900 hover:underline"
              >
                비밀번호를 잊으셨나요?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-xs text-zinc-400">또는</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          {/* Google 로그인은 아직 연동 전이라 비활성화 (MVP 이후 연동) */}
          <button
            type="button"
            disabled
            className="h-12 w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-400"
          >
            Google로 로그인 (준비 중)
          </button>

          <p className="mt-8 text-center text-sm text-zinc-500">
            아직 계정이 없으신가요?{" "}
            <a
              href="/signup"
              className="font-semibold text-zinc-900 hover:underline"
            >
              회원가입
            </a>
          </p>

          <LegalLinks className="mt-10" />
        </div>
      </section>
    </main>
  );
}