import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 로그인이 필요한 페이지/Server Action 공통 처리
// 로그인하지 않았으면 /login 으로 보내고,
// 로그인했으면 supabase client와 user를 함께 돌려준다.
export async function requireUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export type ServerSupabase = Awaited<ReturnType<typeof createClient>>;
