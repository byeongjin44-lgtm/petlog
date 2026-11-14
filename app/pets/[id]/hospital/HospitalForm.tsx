"use client";

import { useActionState } from "react";
import DateInput from "@/app/components/DateInput";
import { Field, FormErrorMessage, SubmitButton } from "@/app/components/form";
import { ActionState, initialActionState } from "@/lib/form";
import { inputClass } from "@/lib/ui";

export type HospitalRecordRow = {
  id: string;
  visit_date: string;
  hospital_name: string;
  reason: string | null;
  diagnosis: string | null;
  treatment: string | null;
  cost: number | null;
  next_visit_date: string | null;
  memo: string | null;
};

type HospitalFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  record?: HospitalRecordRow;
  defaultVisitDate?: string;
  submitLabel: string;
};

export default function HospitalForm({
  action,
  record,
  defaultVisitDate = "",
  submitLabel,
}: HospitalFormProps) {
  const [state, formAction] = useActionState(action, initialActionState);

  const value = (key: keyof HospitalRecordRow, fallback = "") => {
    const saved = record?.[key];
    return (
      state.values?.[key] ??
      (saved === null || saved === undefined ? fallback : String(saved))
    );
  };

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="진료일 *" htmlFor="visit_date">
          <DateInput
            id="visit_date"
            name="visit_date"
            defaultValue={value("visit_date", defaultVisitDate)}
            className={inputClass}
          />
        </Field>

        <Field label="병원 이름 *" htmlFor="hospital_name">
          <input
            id="hospital_name"
            name="hospital_name"
            type="text"
            required
            maxLength={50}
            placeholder="예: 행복동물병원"
            defaultValue={value("hospital_name")}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="방문 사유 / 증상" htmlFor="reason">
        <input
          id="reason"
          name="reason"
          type="text"
          maxLength={500}
          placeholder="예: 구토, 정기 검진"
          defaultValue={value("reason")}
          className={inputClass}
        />
      </Field>

      <Field label="진단" htmlFor="diagnosis">
        <input
          id="diagnosis"
          name="diagnosis"
          type="text"
          maxLength={500}
          placeholder="예: 장염"
          defaultValue={value("diagnosis")}
          className={inputClass}
        />
      </Field>

      <Field label="처치 / 처방" htmlFor="treatment">
        <textarea
          id="treatment"
          name="treatment"
          rows={3}
          maxLength={1000}
          placeholder="예: 수액, 3일치 약 처방"
          defaultValue={value("treatment")}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="진료비 (원)" htmlFor="cost">
          <input
            id="cost"
            name="cost"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="예: 55000"
            defaultValue={value("cost")}
            className={inputClass}
          />
        </Field>

        <Field label="다음 진료 예정일" htmlFor="next_visit_date">
          <DateInput
            id="next_visit_date"
            name="next_visit_date"
            defaultValue={value("next_visit_date")}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="메모" htmlFor="memo">
        <textarea
          id="memo"
          name="memo"
          rows={3}
          maxLength={2000}
          defaultValue={value("memo")}
          className={inputClass}
        />
      </Field>

      <FormErrorMessage error={state.error} />

      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
