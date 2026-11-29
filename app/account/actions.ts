"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ActionState, serverErrorMessage } from "@/lib/form";
import { IMAGE_BUCKET } from "@/lib/images";

// 한 번에 지울 파일 수 (요청이 너무 커지지 않도록 나눠서 삭제)
const REMOVE_CHUNK_SIZE = 100;

// 회원탈퇴
// 1) DB에서 내 사진 경로(프로필·앨범)를 모아 Storage 파일 삭제
// 2) delete_my_account() 함수로 계정 삭제 → 반려동물·기록은 cascade로 함께 삭제
// 3) 로그아웃 후 메인으로
// 사진 삭제나 계정 삭제가 실패하면 중간에 멈추고 오류를 보여준다.
// (계정을 먼저 지우면 남은 사진 파일을 지울 방법이 없어지므로 사진부터 지운다.)
export async function deleteAccount(): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const [pets, photos] = await Promise.all([
    supabase
      .from("pets")
      .select("profile_image_path")
      .eq("user_id", user.id),
    supabase.from("pet_photos").select("image_path").eq("user_id", user.id),
  ]);

  const lookupError = pets.error ?? photos.error;

  if (lookupError) {
    return {
      error: serverErrorMessage(
        "회원탈퇴를 진행하지 못했습니다. (사진 확인 실패)",
        lookupError
      ),
    };
  }

  const paths = [
    ...(pets.data ?? []).map((pet) => pet.profile_image_path as string | null),
    ...(photos.data ?? []).map((photo) => photo.image_path as string | null),
  ].filter((path): path is string => Boolean(path));

  for (let index = 0; index < paths.length; index += REMOVE_CHUNK_SIZE) {
    const chunk = paths.slice(index, index + REMOVE_CHUNK_SIZE);
    const { data: removed, error: removeError } = await supabase.storage
      .from(IMAGE_BUCKET)
      .remove(chunk);

    // Storage 권한(select/delete 정책)이 없으면 오류 없이 빈 결과가 온다.
    // 한 장도 지워지지 않았다면 사진이 남은 채 계정만 지워지지 않도록 멈춘다.
    // (일부만 빠진 경우는 이미 없는 파일일 수 있으므로 기록만 남기고 진행)
    if (!removeError && (removed?.length ?? 0) === 0) {
      return {
        error: serverErrorMessage(
          "회원탈퇴를 진행하지 못했습니다. (사진 삭제 실패)",
          new Error(`Storage remove returned 0 of ${chunk.length} files`)
        ),
      };
    }

    if (!removeError && (removed?.length ?? 0) < chunk.length) {
      console.error(
        "탈퇴 중 일부 사진 파일을 찾지 못함:",
        chunk.length - (removed?.length ?? 0)
      );
    }

    if (removeError) {
      return {
        error: serverErrorMessage(
          "회원탈퇴를 진행하지 못했습니다. (사진 삭제 실패)",
          removeError
        ),
      };
    }
  }

  // supabase/migrations/20261129000000_delete_my_account.sql 의 함수
  const { error: deleteError } = await supabase.rpc("delete_my_account");

  if (deleteError) {
    return {
      error: serverErrorMessage("회원탈퇴를 완료하지 못했습니다.", deleteError),
    };
  }

  // 계정이 이미 지워졌으므로 서버에 요청하지 않고 이 브라우저의 로그인 cookie만 지운다.
  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });

  if (signOutError) {
    console.error("탈퇴 후 로그아웃 실패:", signOutError);
  }

  redirect("/");
}
