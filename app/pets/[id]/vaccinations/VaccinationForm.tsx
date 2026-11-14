"use client";

import { useActionState } from "react";
import DateInput from "@/app/components/DateInput";
import { Field, FormErrorMessage, SubmitButton } from "@/app/components/form";
import { ActionState, initialActionState } from "@/lib/form";
import { inputClass } from "@/lib/ui";

export type VaccinationRow = {
  id: string;
  vaccine_name: string;
  vaccinated_on: string;
  next_due_on: string | null;
  hospital_name: string | null;
  memo: string | null;
};

// 자주 쓰는 접종 이름 (직접 입력도 가능)
const VACCINE_SUGGESTIONS = [
  "종합백신 (DHPPL)",
  "코로나 장염",
  "켄넬코프",
  "인플루엔자",
  "광견병",
  "고양이 종합백신 (FVRCP)",
  "고양이 백혈병 (FeLV)",
  "심장사상충 예방",
  "외부기생충 예방",
];

type VaccinationFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  record?: VaccinationRow;
  defaultDate?: string;
  submitLabel: string;
};

export default function VaccinationForm({
  action,
  record,
  defaultDate = "",
  submitLabel,
}: VaccinationFormProps) {
  const [state, formAction] = useActionState(action, initialActionState);

  const value = (key: keyof VaccinationRow, fallback = "") =>
    state.values?.[key] ?? record?.[key] ?? fallback;

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <Field
        label="접종 이름 *"
        htmlFor="vaccine_name"
        hint="목록에서 고르거나 직접 입력하세요."
      >
        <input
          id="vaccine_name"
          name="vaccine_name"
          type="text"
          required
          maxLength={50}
          list="vaccine-suggestions"
          defaultValue={value("vaccine_name")}
          className={inputClass}
        />
        <datalist id="vaccine-suggestions">
          {VACCINE_SUGGESTIONS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="접종일 *" htmlFor="vaccinated_on">
          <DateInput
            id="vaccinated_on"
            name="vaccinated_on"
            defaultValue={value("vaccinated_on", defaultDate)}
            className={inputClass}
          />
        </Field>

        <Field label="다음 접종 예정일" htmlFor="next_due_on">
          <DateInput
            id="next_due_on"
            name="next_due_on"
            defaultValue={value("next_due_on")}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="병원 이름" htmlFor="hospital_name">
        <input
          id="hospital_name"
          name="hospital_name"
          type="text"
          maxLength={50}
          defaultValue={value("hospital_name")}
          className={inputClass}
        />
      </Field>

      <Field label="메모" htmlFor="memo">
        <textarea
          id="memo"
          name="memo"
          rows={3}
          maxLength={1000}
          defaultValue={value("memo")}
          className={inputClass}
        />
      </Field>

      <FormErrorMessage error={state.error} />

      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
