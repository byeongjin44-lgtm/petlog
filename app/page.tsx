import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import LogoutButton from "@/app/components/LogoutButton";
import LegalLinks from "@/app/components/LegalLinks";
import InstallGuide from "@/app/components/InstallGuide";
 
export default async function Home() {
   const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-white">
      <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <InstallGuide className="mb-10 max-w-xs" />

        <div className="mb-12">
          <p className="mb-4 text-sm font-medium tracking-[0.3em] text-zinc-400">
            PET + LOG
          </p>

          <h1 className="text-5xl font-bold tracking-tight text-zinc-900 sm:text-6xl">
            petLog
          </h1>

          <p className="mt-6 text-xl font-medium text-zinc-700">

            {user ? `로그인됨: ${user.email}` : "로그인되지 않음"}

          </p>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            사진부터 병원기록, 건강기록까지
            <br />
            반려동물의 소중한 일상을 한 곳에.
          </p>
        </div>

        <div className="flex w-full max-w-xs flex-col gap-3">
          {user ? (
            <>
              <Link
                href="/pets"
                className="flex h-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
              >
                내 반려동물
              </Link>

              <Link
                href="/account"
                className="flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                계정 설정
              </Link>

              <LogoutButton />
            </>
          ) : (
            <>
              <a
                href="/login"
                className="flex h-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
              >
                로그인
              </a>

              <a
                href="/signup"
                className="flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                회원가입
              </a>
            </>
          )}
        </div>

        <LegalLinks className="mt-12" />
      </section>
    </main>
  );
}