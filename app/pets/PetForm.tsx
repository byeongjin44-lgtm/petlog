"use client";

import { useActionState } from "react";
import DateInput from "@/app/components/DateInput";
import { Field, FormErrorMessage, SubmitButton } from "@/app/components/form";
import ProfileImageInput from "./ProfileImageInput";
import { ActionState, initialActionState } from "@/lib/form";
import type { PetRow } from "@/lib/pets";
import { inputClass, selectClass } from "@/lib/ui";

type PetFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  pet?: PetRow;
  currentImageUrl?: string | null;
  submitLabel: string;
};

// 반려동물 등록/수정 공통 폼
// 실패하면 Server Action이 돌려준 오류를 보여주고, 입력했던 값을 다시 채운다.
export default function PetForm({
  action,
  pet,
  currentImageUrl = null,
  submitLabel,
}: PetFormProps) {
  const [state, formAction] = useActionState(action, initialActionState);

  // 실패 후에는 사용자가 방금 입력한 값, 처음에는 DB 값
  const value = (key: string, fallback: string) =>
    state.values?.[key] ?? fallback;

  const neuteredDefault =
    pet?.neutered === true ? "true" : pet?.neutered === false ? "false" : "";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <Field
        label={pet ? "프로필 사진 변경" : "프로필 사진"}
        htmlFor="profile_image"
        hint={
          pet
            ? "새 사진을 선택하지 않으면 기존 사진이 유지됩니다. (5MB 이하)"
            : "JPG, PNG, GIF, WEBP / 5MB 이하"
        }
      >
        <ProfileImageInput
          currentImageUrl={currentImageUrl}
          alt={pet?.name ?? "프로필 사진"}
        />
      </Field>

      <Field label="이름" htmlFor="name">
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={30}
          placeholder="반려동물 이름"
          defaultValue={value("name", pet?.name ?? "")}
          className={inputClass}
        />
      </Field>

      <Field label="종류" htmlFor="species">
        <select
          id="species"
          name="species"
          required
          defaultValue={value("species", pet?.species ?? "")}
          className={selectClass}
        >
          <option value="" disabled>
            선택해주세요
          </option>
          <option value="dog">강아지</option>
          <option value="cat">고양이</option>
          <option value="other">기타</option>
        </select>
      </Field>

      <Field label="품종" htmlFor="breed">
        <input
          id="breed"
          name="breed"
          type="text"
          maxLength={50}
          placeholder="예: 말티즈"
          defaultValue={value("breed", pet?.breed ?? "")}
          className={inputClass}
        />
      </Field>

      <Field label="성별" htmlFor="gender">
        <select
          id="gender"
          name="gender"
          defaultValue={value("gender", pet?.gender ?? "")}
          className={selectClass}
        >
          <option value="">선택해주세요</option>
          <option value="male">수컷</option>
          <option value="female">암컷</option>
        </select>
      </Field>

      <Field label="중성화 여부" htmlFor="neutered">
        <select
          id="neutered"
          name="neutered"
          defaultValue={value("neutered", neuteredDefault)}
          className={selectClass}
        >
          <option value="">선택해주세요</option>
          <option value="true">중성화 완료</option>
          <option value="false">중성화 안 함</option>
        </select>
      </Field>

      <Field label="생년월일" htmlFor="birth_date">
        <DateInput
          id="birth_date"
          name="birth_date"
          defaultValue={value("birth_date", pet?.birth_date ?? "")}
          className={inputClass}
        />
      </Field>

      <Field label="현재 체중 (kg)" htmlFor="weight">
        <input
          id="weight"
          name="weight"
          type="number"
          step="0.01"
          min="0"
          placeholder="예: 4.5"
          defaultValue={value(
            "weight",
            pet?.weight !== null && pet?.weight !== undefined
              ? String(pet.weight)
              : ""
          )}
          className={inputClass}
        />
      </Field>

      <FormErrorMessage error={state.error} />

      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
