"use server";

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  ActionState,
  failure,
  FormError,
  formErrorMessage,
  isUuid,
  readDate,
  readNumber,
  readText,
} from "@/lib/form";

function readHospitalInput(formData: FormData) {
  const input = {
    visit_date: readDate(formData, "visit_date", {
      label: "진료일",
      required: true,
    })!,
    hospital_name: readText(formData, "hospital_name", {
      label: "병원 이름",
      required: true,
      max: 50,
    })!,
    reason: readText(formData, "reason", { label: "방문 사유", max: 500 }),
    diagnosis: readText(formData, "diagnosis", { label: "진단", max: 500 }),
    treatment: readText(formData, "treatment", {
      label: "처치/처방",
      max: 1000,
    }),
    cost: readNumber(formData, "cost", {
      label: "진료비",
      min: 0,
      max: 100_000_000,
      integer: true,
    }),
    next_visit_date: readDate(formData, "next_visit_date", {
      label: "다음 진료 예정일",
    }),
    memo: readText(formData, "memo", { label: "메모", max: 2000 }),
  };

  if (input.next_visit_date && input.next_visit_date < input.visit_date) {
    throw new FormError("다음 진료 예정일은 진료일 이후여야 합니다.");
  }

  return input;
}

export async function createHospitalRecord(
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
    input = readHospitalInput(formData);
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  // RLS가 pet_id가 본인 반려동물인지 확인한다.
  const { data, error } = await supabase
    .from("hospital_records")
    .insert({ user_id: user.id, pet_id: petId, ...input })
    .select("id")
    .single();

  if (error) {
    console.error("진료 기록 등록 실패:", error);
    return failure(formData, `진료 기록 등록 실패: ${error.message}`);
  }

  redirect(`/pets/${petId}/hospital/${data.id}`);
}

export async function updateHospitalRecord(
  petId: string,
  recordId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId) || !isUuid(recordId)) {
    notFound();
  }

  let input;

  try {
    input = readHospitalInput(formData);
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  // RLS로 본인 기록만 수정됨. 0건이면 없는 기록으로 본다.
  const { data, error } = await supabase
    .from("hospital_records")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", recordId)
    .eq("pet_id", petId)
    .select("id");

  if (error) {
    console.error("진료 기록 수정 실패:", error);
    return failure(formData, `진료 기록 수정 실패: ${error.message}`);
  }

  if (data.length === 0) {
    notFound();
  }

  redirect(`/pets/${petId}/hospital/${recordId}`);
}

export async function deleteHospitalRecord(
  petId: string,
  recordId: string
): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId) || !isUuid(recordId)) {
    notFound();
  }

  const { error } = await supabase
    .from("hospital_records")
    .delete()
    .eq("id", recordId)
    .eq("pet_id", petId);

  if (error) {
    return { error: `진료 기록 삭제 실패: ${error.message}` };
  }

  redirect(`/pets/${petId}/hospital`);
}
