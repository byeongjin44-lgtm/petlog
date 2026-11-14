"use client";

import { ReactNode, useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/form";
import { initialActionState } from "@/lib/form";
import { labelClass, primaryButtonClass } from "@/lib/ui";

// 라벨 + 입력칸 묶음
export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>

      {children}

      {hint && <p className="mt-2 text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}

// Server Action이 돌려준 오류 메시지 표시
export function FormErrorMessage({ error }: { error: string | null }) {
  if (!error) {
    return null;
  }

  return (
    <p
      role="alert"
      className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
    >
      {error}
    </p>
  );
}

// 전송 중에는 버튼을 막아 중복 저장을 방지
export function SubmitButton({
  children,
  pendingText = "저장 중...",
  className = `w-full ${primaryButtonClass}`,
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}

// 삭제 버튼 (확인창 + 실패 시 오류 표시)
export function DeleteButton({
  action,
  confirmMessage,
  label = "삭제",
  className = "w-full rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  confirmMessage: string;
  label?: string;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <SubmitButton pendingText="삭제 중..." className={className}>
        {label}
      </SubmitButton>

      <FormErrorMessage error={state.error} />
    </form>
  );
}
