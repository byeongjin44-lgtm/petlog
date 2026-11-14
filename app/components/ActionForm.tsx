"use client";

import {
  FormEvent,
  ReactNode,
  startTransition,
  useActionState,
} from "react";
import {
  ActionState,
  initialActionState,
} from "@/lib/action-state";

type ActionFormProps = {
  action: (
    prevState: ActionState,
    formData: FormData
  ) => Promise<ActionState>;
  submitLabel: string;
  pendingLabel: string;
  confirmMessage?: string;
  className?: string;
  submitClassName?: string;
  children?: ReactNode;
};

// Server Action 실행 중 버튼 비활성화 + 실패 메시지 표시를 담당하는 form
export default function ActionForm({
  action,
  submitLabel,
  pendingLabel,
  confirmMessage,
  className,
  submitClassName,
  children,
}: ActionFormProps) {
  const [state, formAction, isPending] =
    useActionState(action, initialActionState);

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    // <form action>으로 실행하면 React가 완료 후 입력값을 초기화하므로
    // 직접 실행해서 실패 시에도 입력값(선택한 파일 포함)을 유지한다.
    event.preventDefault();

    if (isPending) {
      return;
    }

    if (
      confirmMessage &&
      !window.confirm(confirmMessage)
    ) {
      return;
    }

    const formData = new FormData(
      event.currentTarget
    );

    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className={className}
    >
      {children}

      <div aria-live="polite">
        {state.error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`${submitClassName ?? ""} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {isPending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
