"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  ActionState,
  failure,
  formErrorMessage,
  isUuid,
  readDate,
  readText,
} from "@/lib/form";
import { readImages, removeImages, uploadImage } from "@/lib/images";

// 앨범 사진 올리기 (여러 장 가능)
export async function uploadPhotos(
  petId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  if (!isUuid(petId)) {
    notFound();
  }

  let input;
  let images;

  try {
    input = {
      caption: readText(formData, "caption", { label: "설명", max: 200 }),
      taken_on: readDate(formData, "taken_on", { label: "촬영일" }),
    };
    images = await readImages(formData, "photos");
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  // 1) Storage에 먼저 올리고
  const uploadedPaths: string[] = [];

  for (const image of images) {
    const uploaded = await uploadImage(supabase, user.id, image, "album");

    if (uploaded.error !== null) {
      await removeImages(supabase, uploadedPaths);
      return failure(formData, uploaded.error);
    }

    uploadedPaths.push(uploaded.path);
  }

  // 2) DB에 한 번에 기록 (RLS가 본인 반려동물인지 확인)
  const { error: insertError } = await supabase.from("pet_photos").insert(
    uploadedPaths.map((path) => ({
      user_id: user.id,
      pet_id: petId,
      image_path: path,
      ...input,
    }))
  );

  if (insertError) {
    console.error("앨범 사진 등록 실패:", insertError);
    // DB 기록 실패 시 방금 올린 파일 정리
    await removeImages(supabase, uploadedPaths);
    return failure(formData, `앨범 사진 등록 실패: ${insertError.message}`);
  }

  // 같은 화면에 머무르므로 목록을 새로 그리도록 알린다.
  revalidatePath(`/pets/${petId}/photos`);

  return { error: null };
}

// 사진 1장 삭제: DB 먼저, 성공하면 Storage 파일 정리
export async function deletePhoto(
  petId: string,
  photoId: string
): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId) || !isUuid(photoId)) {
    notFound();
  }

  const { data: photo, error: photoError } = await supabase
    .from("pet_photos")
    .select("id, image_path")
    .eq("id", photoId)
    .eq("pet_id", petId)
    .maybeSingle();

  if (photoError) {
    return { error: `사진 조회 실패: ${photoError.message}` };
  }

  if (!photo) {
    notFound();
  }

  const { error: deleteError } = await supabase
    .from("pet_photos")
    .delete()
    .eq("id", photoId);

  if (deleteError) {
    return { error: `사진 삭제 실패: ${deleteError.message}` };
  }

  await removeImages(supabase, [photo.image_path]);

  redirect(`/pets/${petId}/photos`);
}
