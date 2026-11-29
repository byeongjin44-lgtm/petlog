import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import LegalLinks from "@/app/components/LegalLinks";
import { requireUser } from "@/lib/auth";
import { backLinkClass, cardClass } from "@/lib/ui";
import { deleteAccount } from "./actions";

export const metadata: Metadata = {
  title: "계정 설정 | petLog",
};

export default async function AccountPage() {
  const { user } = await requireUser();

  const nickname =
    typeof user.user_metadata?.nickname === "string"
      ? user.user_metadata.nickname
      : null;

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-md px-6 py-12">
        <Link href="/" className={backLinkClass}>
          ← 처음으로
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">계정 설정</h1>

        <div className={`mt-8 space-y-4 p-6 ${cardClass}`}>
          <div className="flex justify-between gap-4">
            <span className="text-sm text-zinc-500">이메일</span>
            <span className="break-all text-sm font-medium text-zinc-900">
              {user.email}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-sm text-zinc-500">닉네임</span>
            <span className="text-sm font-medium text-zinc-900">
              {nickname ?? "미등록"}
            </span>
          </div>
        </div>

        <Link
          href="/reset-password"
          className="mt-4 flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
        >
          비밀번호 변경
        </Link>

        <div className="mt-12 border-t border-zinc-100 pt-8">
          <h2 className="text-sm font-semibold text-zinc-900">회원탈퇴</h2>

          <p className="mt-2 text-sm leading-6 text-zinc-500">
            탈퇴하면 계정과 모든 반려동물·사진·기록이 즉시 삭제되며 복구할 수
            없습니다.
          </p>

          <div className="mt-4">
            <DeleteButton
              action={deleteAccount}
              label="회원탈퇴"
              confirmMessage={
                "정말 탈퇴하시겠습니까?\n모든 반려동물·사진·기록이 삭제되며 복구할 수 없습니다."
              }
            />
          </div>
        </div>

        <LegalLinks className="mt-12" />
      </section>
    </main>
  );
}
