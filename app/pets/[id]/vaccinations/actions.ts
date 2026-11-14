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
  readText,
} from "@/lib/form";

function readVaccinationInput(formData: FormData) {
  const input = {
    vaccine_name: readText(formData, "vaccine_name", {
      label: "접종 이름",
      required: true,
      max: 50,
    })!,
    vaccinated_on: readDate(formData, "vaccinated_on", {
      label: "접종일",
      required: true,
    })!,
    next_due_on: readDate(formData, "next_due_on", {
      label: "다음 접종 예정일",
    }),
    hospital_name: readText(formData, "hospital_name", {
      label: "병원 이름",
      max: 50,
    }),
    memo: readText(formData, "memo", { label: "메모", max: 1000 }),
  };

  if (input.next_due_on && input.next_due_on < input.vaccinated_on) {
    throw new FormError("다음 접종 예정일은 접종일 이후여야 합니다.");
  }

  return input;
}

export async function createVaccination(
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
    input = readVaccinationInput(formData);
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  const { error } = await supabase
    .from("vaccinations")
    .insert({ user_id: user.id, pet_id: petId, ...input });

  if (error) {
    console.error("예방접종 등록 실패:", error);
    return failure(formData, `예방접종 등록 실패: ${error.message}`);
  }

  redirect(`/pets/${petId}/vaccinations`);
}

export async function updateVaccination(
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
    input = readVaccinationInput(formData);
  } catch (error) {
    return failure(formData, formErrorMessage(error));
  }

  const { data, error } = await supabase
    .from("vaccinations")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", recordId)
    .eq("pet_id", petId)
    .select("id");

  if (error) {
    console.error("예방접종 수정 실패:", error);
    return failure(formData, `예방접종 수정 실패: ${error.message}`);
  }

  if (data.length === 0) {
    notFound();
  }

  redirect(`/pets/${petId}/vaccinations`);
}

export async function deleteVaccination(
  petId: string,
  recordId: string
): Promise<ActionState> {
  const { supabase } = await requireUser();

  if (!isUuid(petId) || !isUuid(recordId)) {
    notFound();
  }

  const { error } = await supabase
    .from("vaccinations")
    .delete()
    .eq("id", recordId)
    .eq("pet_id", petId);

  if (error) {
    return { error: `예방접종 삭제 실패: ${error.message}` };
  }

  redirect(`/pets/${petId}/vaccinations`);
}
