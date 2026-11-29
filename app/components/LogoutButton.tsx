"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("로그아웃 실패:", error);
      alert("로그아웃하지 못했습니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex h-12 w-full items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
    >
      로그아웃
    </button>
  );
}