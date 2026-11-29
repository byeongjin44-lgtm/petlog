"use server";

import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser, type ServerSupabase } from "@/lib/auth";
import {
  ActionState,
  failure,
  FormError,
  formErrorMessage,
  serverErrorMessage,
  isUuid,
  readDate,
  readNumber,
  readText,
} from "@/lib/form";

// 가장 최근 날짜의 체중 기록을 반려동물의 "현재 체중"에 반영한다.
// (과거 날짜 기록을 추가해도 현재 체중이 덮어써지지 않도록)
async function syncCurrentWeight(supabase: ServerSupabase, petId: string) {
  const { data: latest, error } = await supabase
    .from("health_records")
    .select("weight")
    .eq("pet_id", petId)
    .not("weight", "is", null)
    .order("recorded_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("최근 체중 조회 실패:", error);
    return;
  }

  if (!latest) {
    return;
  }

  const { error: updateError } = await supabase
    .from("pets")
    .update({ weight: latest.weight, updated_at: new Date().toISOString() })
    .eq("id", petId);

  if (updateError) {
    console.error("현재 체중 반영 실패:", updateError);
  }
}

export async function createHealthRecord(
  petId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  if (!isUuid(petId)) {
    notFound();
  }

  let input;

  try {
    input = {
      recorded_on: readDate(formData, "recorded_on", {
        label: "기록일",
        required: true,
      })!,
      weight: readNumber(formData, "weight", {
        label: "체중",
        min: 0.01,
        max: 200,
      }),
      memo: readText(formData, "memo", { label: "메모", max: 1000 }),
    };

    if (input.weight === null && input.memo === null) {
      throw new FormError("체중이나 메모 중 하나는 입력해주세요.");
    }
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  const { error } = await supabase
    .from("health_records")
    .insert({ user_id: user.id, pet_id: petId, ...input });

  if (error) {
    return failure(formData, serverErrorMessage("건강 기록을 저장하지 못했습니다.", error));
  }

  if (input.weight !== null) {
    await syncCurrentWeight(supabase, petId);
  }

  revalidatePath(`/pets/${petId}/health`);

  return { error: null };
}

export async function deleteHealthRecord(
  petId: string,
  recordId: string
): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId) || !isUuid(recordId)) {
    notFound();
  }

  const { error } = await supabase
    .from("health_records")
    .delete()
    .eq("id", recordId)
    .eq("pet_id", petId);

  if (error) {
    return { error: serverErrorMessage("건강 기록을 삭제하지 못했습니다.", error) };
  }

  await syncCurrentWeight(supabase, petId);

  revalidatePath(`/pets/${petId}/health`);

  return { error: null };
}
