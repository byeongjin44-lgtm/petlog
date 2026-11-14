"use client";

import { useActionState } from "react";
import DateInput from "@/app/components/DateInput";
import { Field, FormErrorMessage, SubmitButton } from "@/app/components/form";
import { ActionState, initialActionState } from "@/lib/form";
import { inputClass } from "@/lib/ui";

type PhotoUploadFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

export default function PhotoUploadForm({ action }: PhotoUploadFormProps) {
  const [state, formAction] = useActionState(action, initialActionState);
  const succeeded = state !== initialActionState && !state.error;

  // 참고: React 19는 form action이 끝나면 입력칸을 자동으로 초기화한다.
  // 실패 시에는 state.values로 입력했던 값을 다시 채운다. (파일은 다시 선택 필요)

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-zinc-200 p-5"
    >
      <Field
        label="사진 선택"
        htmlFor="photos"
        hint="여러 장 선택 가능 · 한 장 5MB, 한 번에 합계 9MB / 10장까지"
      >
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          required
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="촬영일 (선택)" htmlFor="taken_on">
          <DateInput
            id="taken_on"
            name="taken_on"
            defaultValue={state.values?.taken_on ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="설명 (선택)" htmlFor="caption">
          <input
            id="caption"
            name="caption"
            type="text"
            maxLength={200}
            placeholder="예: 첫 산책"
            defaultValue={state.values?.caption ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <FormErrorMessage error={state.error} />

      {succeeded && (
        <p className="text-sm text-emerald-600">사진을 올렸습니다.</p>
      )}

      <SubmitButton pendingText="올리는 중...">사진 올리기</SubmitButton>
    </form>
  );
}
