import { notFound } from "next/navigation";
import { isUuid } from "@/lib/form";
import type { ServerSupabase } from "@/lib/auth";

export const SPECIES = ["dog", "cat", "other"] as const;
export const GENDERS = ["male", "female"] as const;

export type Species = (typeof SPECIES)[number];
export type Gender = (typeof GENDERS)[number];

export function speciesLabel(species: string | null) {
  if (species === "dog") return "강아지";
  if (species === "cat") return "고양이";
  return "기타";
}

export function genderLabel(gender: string | null) {
  if (gender === "male") return "수컷";
  if (gender === "female") return "암컷";
  return "미등록";
}

export type PetRow = {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  gender: string | null;
  neutered: boolean | null;
  birth_date: string | null;
  weight: number | null;
  profile_image_path: string | null;
};

const PET_COLUMNS =
  "id, name, species, breed, gender, neutered, birth_date, weight, profile_image_path";

// 본인 반려동물 1건 조회 (RLS로 본인 것만 보임)
// - id 형식이 틀리거나 없으면 404
// - DB 오류는 오류 화면(app/error.tsx)으로 보낸다 (404와 구분)
export async function getPetOrNotFound(
  supabase: ServerSupabase,
  id: string
): Promise<PetRow> {
  if (!isUuid(id)) {
    notFound();
  }

  const { data, error } = await supabase
    .from("pets")
    .select(PET_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`반려동물 조회 실패: ${error.message}`);
  }

  if (!data) {
    notFound();
  }

  return data as PetRow;
}

// 같은 방식으로 하위 기록 1건 조회 (pet_id까지 일치해야 함)
export async function getRecordOrNotFound<T>(
  supabase: ServerSupabase,
  table: string,
  columns: string,
  petId: string,
  recordId: string
): Promise<T> {
  if (!isUuid(recordId)) {
    notFound();
  }

  const { data, error } = await supabase
    .from(table)
    .select(columns)
    .eq("id", recordId)
    .eq("pet_id", petId)
    .maybeSingle();

  if (error) {
    throw new Error(`기록 조회 실패: ${error.message}`);
  }

  if (!data) {
    notFound();
  }

  return data as T;
}
