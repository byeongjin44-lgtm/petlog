import Link from "next/link";
import { ReactNode } from "react";
import { backLinkClass } from "@/lib/ui";

// 개인정보처리방침 · 이용약관 · 계정 삭제 안내 공통 틀 (로그인 없이 열림)
export default function LegalPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white">
      <article className="mx-auto max-w-2xl px-6 py-12 text-sm leading-7 text-zinc-700">
        <Link href="/" className={backLinkClass}>
          ← petLog 처음으로
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-zinc-900">{title}</h1>

        {description && <div className="mt-3 text-zinc-500">{description}</div>}

        <div className="mt-8 space-y-8">{children}</div>
      </article>
    </main>
  );
}

// 조항 하나 (제목 + 본문)
export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 text-base font-semibold text-zinc-900">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
