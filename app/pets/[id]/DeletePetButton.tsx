"use client";

import ActionForm from "@/app/components/ActionForm";
import { ActionState } from "@/lib/action-state";

type DeletePetButtonProps = {
  deleteAction: () => Promise<ActionState>;
};

export default function DeletePetButton({
  deleteAction,
}: DeletePetButtonProps) {
  return (
    <ActionForm
      action={deleteAction}
      submitLabel="반려동물 삭제"
      pendingLabel="삭제 중..."
      confirmMessage={
        "정말 이 반려동물을 삭제하시겠습니까?\n삭제한 정보는 복구할 수 없습니다."
      }
      className="space-y-3"
      submitClassName="w-full rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
    />
  );
}
