"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import LegalLinks from "@/app/components/LegalLinks";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [nickname, setNickname] = useState("");

  // [필수] 동의 항목
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeAge, setAgreeAge] = useState(false);

  // 가입 확인 메일을 보낸 뒤 안내 화면으로 바꾸기 위함
  const [sentEmail, setSentEmail] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!email || !password || !passwordConfirm || !nickname) {
      setErrorMessage("모든 항목을 입력해주세요.");
      return;
    }

    if (password !== passwordConfirm) {
      setErrorMessage("비밀번호가 일치하지 않습니다.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("비밀번호는 6자 이상 입력해주세요.");
      return;
    }

    if (!agreeTerms || !agreePrivacy || !agreeAge) {
      setErrorMessage("필수 항목에 모두 동의해주세요.");
      return;
    }

    setIsLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // 가입 확인 메일의 링크 → /auth/callback (로그인 처리) → /pets
        emailRedirectTo: `${location.origin}/auth/callback?next=/pets`,
        data: {
          nickname,
          // 필수 약관(이용약관·개인정보 수집·이용·만 14세 이상) 동의 일시
          terms_agreed_at: new Date().toISOString(),
        },
      },
    });

    setIsLoading(false);

    if (error) {
      setErrorMessage(authErrorMessage(error));
      return;
    }

    // 이메일 인증이 켜져 있으면 이미 가입된 이메일도 오류 없이 돌아오고,
    // 이때 identities가 빈 배열이다.
    if (data.user && data.user.identities?.length === 0) {
      setErrorMessage("이미 가입된 이메일입니다.");
      return;
    }

    // 이메일 인증이 꺼져 있으면 바로 로그인된다.
    if (data.session) {
      router.push("/pets");
      router.refresh();
      return;
    }

    setSentEmail(email);
  }

  if (sentEmail) {
    return (
      <main className="min-h-screen bg-white">
        <section className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm text-center">
            <Link
              href="/"
              className="text-3xl font-bold tracking-tight text-zinc-900"
            >
              petLog
            </Link>

            <div className="mt-10 rounded-xl bg-zinc-50 px-5 py-6 text-sm leading-6 text-zinc-700">
              <p className="font-semibold text-zinc-900">
                가입 확인 메일을 보냈습니다.
              </p>
              <p className="mt-2">
                {sentEmail} 으로 보낸 메일의 링크를 누른 뒤 로그인해주세요.
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                몇 분이 지나도 메일이 없다면 스팸함을 확인해주세요.
              </p>
            </div>

            <Link
              href="/login"
              className="mt-6 flex h-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              로그인으로 이동
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 text-center">
            <Link
              href="/"
              className="text-3xl font-bold tracking-tight text-zinc-900"
            >
              petLog
            </Link>

            <p className="mt-3 text-sm text-zinc-500">
              반려동물과 함께하는 일상을 기록해보세요.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSignup}>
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

            <div>
              <label
                htmlFor="passwordConfirm"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                비밀번호 확인
              </label>

              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                value={passwordConfirm}
                onChange={(event) => setPasswordConfirm(event.target.value)}
                placeholder="비밀번호를 다시 입력해주세요"
                className="h-12 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-zinc-400"
              />
            </div>

            <div>
              <label
                htmlFor="nickname"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                닉네임
              </label>

              <input
                id="nickname"
                name="nickname"
                type="text"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                placeholder="닉네임을 입력해주세요"
                className="h-12 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-zinc-400"
              />
            </div>

            <fieldset className="space-y-3 rounded-xl border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-medium text-zinc-700">
                약관 동의
              </legend>

              <label className="flex items-start gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={agreeTerms}
                  onChange={(event) => setAgreeTerms(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0"
                />
                <span>
                  [필수]{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="underline hover:text-zinc-900"
                  >
                    이용약관
                  </Link>{" "}
                  동의
                </span>
              </label>

              <label className="flex items-start gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  name="agreePrivacy"
                  checked={agreePrivacy}
                  onChange={(event) => setAgreePrivacy(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0"
                />
                <span>
                  [필수]{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="underline hover:text-zinc-900"
                  >
                    개인정보 수집·이용
                  </Link>{" "}
                  동의
                </span>
              </label>

              {/* 개인정보보호법 제15조: 동의 받을 때 알려야 할 4가지 요약 */}
              <ul className="ml-6 space-y-1 rounded-lg bg-zinc-50 p-3 text-xs leading-5 text-zinc-500">
                <li>목적: 회원 식별, 반려동물 기록 저장·조회 서비스 제공</li>
                <li>항목: 이메일, 비밀번호(암호화), 닉네임, 반려동물 정보·사진·기록, 접속기록·쿠키</li>
                <li>보유기간: 회원탈퇴 시 즉시 삭제</li>
                <li>동의를 거부할 수 있으나, 거부하면 회원가입을 할 수 없습니다.</li>
              </ul>

              <label className="flex items-start gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  name="agreeAge"
                  checked={agreeAge}
                  onChange={(event) => setAgreeAge(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0"
                />
                <span>[필수] 만 14세 이상입니다</span>
              </label>
            </fieldset>

            {errorMessage && (
              <p className="text-sm text-red-500">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 h-12 w-full rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "가입 중..." : "회원가입"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-zinc-500">
            이미 계정이 있으신가요?{" "}
            <a
              href="/login"
              className="font-semibold text-zinc-900 hover:underline"
            >
              로그인
            </a>
          </p>

          <LegalLinks className="mt-10" />
        </div>
      </section>
    </main>
  );
}