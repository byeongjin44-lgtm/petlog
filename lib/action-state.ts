// Server Action과 Client Form이 주고받는 결과 상태
export type ActionState = {
  error: string | null;
};

export const initialActionState: ActionState = {
  error: null,
};

// 개발 환경에서는 실제 error.message를 함께 보여주고,
// 배포 환경에서는 내부 오류 내용을 숨긴다.
export function formatErrorMessage(
  summary: string,
  error: { message: string }
) {
  if (process.env.NODE_ENV === "development") {
    return `${summary} (${error.message})`;
  }

  return `${summary} 잠시 후 다시 시도해주세요.`;
}
