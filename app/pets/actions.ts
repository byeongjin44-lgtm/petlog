"use server";

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  ActionState,
  failure,
  formErrorMessage,
  serverErrorMessage,
  isUuid,
  readBoolean,
  readDate,
  readEnum,
  readNumber,
  readText,
} from "@/lib/form";
import { readImage, removeImages, uploadImage } from "@/lib/images";
import { GENDERS, SPECIES } from "@/lib/pets";

// 등록/수정 공통 입력값 검증
function readPetInput(formData: FormData) {
  return {
    name: readText(formData, "name", { label: "이름", required: true, max: 30 })!,
    species: readEnum(formData, "species", SPECIES, {
      label: "종류",
      required: true,
    })!,
    breed: readText(formData, "breed", { label: "품종", max: 50 }),
    gender: readEnum(formData, "gender", GENDERS, { label: "성별" }),
    neutered: readBoolean(formData, "neutered"),
    birth_date: readDate(formData, "birth_date", { label: "생년월일" }),
    weight: readNumber(formData, "weight", {
      label: "체중",
      min: 0.01,
      max: 200,
    }),
  };
}

export async function createPet(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  let input;
  let image;

  try {
    input = readPetInput(formData);
    image = await readImage(formData, "profile_image");
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  let profileImagePath: string | null = null;

  if (image) {
    const uploaded = await uploadImage(supabase, user.id, image);

    if (uploaded.error !== null) {
      return failure(formData, uploaded.error);
    }

    profileImagePath = uploaded.path;
  }

  const { error: insertError } = await supabase.from("pets").insert({
    user_id: user.id,
    ...input,
    profile_image_path: profileImagePath,
  });

  if (insertError) {
    // DB 등록에 실패했다면 방금 업로드한 이미지 정리
    await removeImages(supabase, [profileImagePath]);

    return failure(formData, serverErrorMessage("반려동물을 등록하지 못했습니다.", insertError));
  }

  redirect("/pets");
}

export async function updatePet(
  petId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  if (!isUuid(petId)) {
    notFound();
  }

  // 수정 직전 DB 상태 다시 조회 (RLS로 본인 것만)
  const { data: currentPet, error: currentPetError } = await supabase
    .from("pets")
    .select("id, profile_image_path")
    .eq("id", petId)
    .maybeSingle();

  if (currentPetError) {
    return failure(formData, serverErrorMessage("반려동물 정보를 불러오지 못했습니다.", currentPetError));
  }

  if (!currentPet) {
    notFound();
  }

  let input;
  let image;

  try {
    input = readPetInput(formData);
    image = await readImage(formData, "profile_image");
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  let newImagePath: string | null = null;

  if (image) {
    const uploaded = await uploadImage(supabase, user.id, image);

    if (uploaded.error !== null) {
      return failure(formData, uploaded.error);
    }

    newImagePath = uploaded.path;
  }

  const { error: updateError } = await supabase
    .from("pets")
    .update({
      ...input,
      profile_image_path: newImagePath ?? currentPet.profile_image_path,
      updated_at: new Date().toISOString(),
    })
    .eq("id", petId);

  if (updateError) {
    // 새 이미지는 올라갔는데 DB 수정이 실패했다면 새 이미지 정리
    await removeImages(supabase, [newImagePath]);

    return failure(formData, serverErrorMessage("반려동물 정보를 저장하지 못했습니다.", updateError));
  }

  // DB 수정까지 성공한 경우에만 이전 이미지 삭제
  if (newImagePath && currentPet.profile_image_path !== newImagePath) {
    await removeImages(supabase, [currentPet.profile_image_path]);
  }

  redirect(`/pets/${petId}`);
}

// DeleteButton에서 deletePet.bind(null, petId) 형태로 사용
export async function deletePet(petId: string): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId)) {
    notFound();
  }

  const { data: currentPet, error: currentPetError } = await supabase
    .from("pets")
    .select("id, profile_image_path")
    .eq("id", petId)
    .maybeSingle();

  if (currentPetError) {
    return {
      error: serverErrorMessage(
        "반려동물 정보를 불러오지 못했습니다.",
        currentPetError
      ),
    };
  }

  if (!currentPet) {
    notFound();
  }

  // 반려동물을 지우면 앨범 사진 기록도 DB에서 함께 지워지므로(cascade)
  // Storage 파일 경로를 먼저 모아둔다.
  const { data: photos, error: photosError } = await supabase
    .from("pet_photos")
    .select("image_path")
    .eq("pet_id", petId);

  if (photosError) {
    return { error: serverErrorMessage("앨범 사진을 확인하지 못해 삭제를 멈췄습니다.", photosError) };
  }

  // DB 데이터를 먼저 삭제 (진료·접종·건강·앨범 기록은 cascade로 함께 삭제)
  const { error: deleteError } = await supabase
    .from("pets")
    .delete()
    .eq("id", petId);

  if (deleteError) {
    return { error: serverErrorMessage("반려동물을 삭제하지 못했습니다.", deleteError) };
  }

  // DB 삭제가 성공한 후 Storage 이미지 정리
  await removeImages(supabase, [
    currentPet.profile_image_path,
    ...(photos ?? []).map((photo) => photo.image_path as string),
  ]);

  redirect("/pets");
}
