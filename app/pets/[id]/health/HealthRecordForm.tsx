"use client";

import { useActionState } from "react";
import DateInput from "@/app/components/DateInput";
import { Field, FormErrorMessage, SubmitButton } from "@/app/components/form";
import { ActionState, initialActionState } from "@/lib/form";
import { inputClass } from "@/lib/ui";

type HealthRecordFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  today: string;
};

export default function HealthRecordForm({
  action,
  today,
}: HealthRecordFormProps) {
  const [state, formAction] = useActionState(action, initialActionState);
  const succeeded = state !== initialActionState && !state.error;

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-zinc-200 p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="기록일 *" htmlFor="recorded_on">
          <DateInput
            id="recorded_on"
            name="recorded_on"
            defaultValue={state.values?.recorded_on ?? today}
            className={inputClass}
          />
        </Field>

        <Field label="체중 (kg)" htmlFor="weight">
          <input
            id="weight"
            name="weight"
            type="number"
            step="0.01"
            min="0"
            placeholder="예: 4.5"
            defaultValue={state.values?.weight ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="메모" htmlFor="memo">
        <textarea
          id="memo"
          name="memo"
          rows={2}
          maxLength={1000}
          placeholder="예: 식욕 좋음, 묽은 변 1회"
          defaultValue={state.values?.memo ?? ""}
          className={inputClass}
        />
      </Field>

      <FormErrorMessage error={state.error} />

      {succeeded && <p className="text-sm text-emerald-600">기록했습니다.</p>}

      <SubmitButton>기록하기</SubmitButton>
    </form>
  );
}
