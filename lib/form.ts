// Server Action 입력값 검증 공통 도구
// PHP에서 $_POST 값을 하나씩 꺼내 검사하던 부분을 함수로 모아둔 것이다.

// 모든 폼 Server Action이 돌려주는 상태
// - error: 화면에 보여줄 오류 메시지
// - values: 실패 시 사용자가 입력했던 값 (폼이 초기화되어도 다시 채워 넣기 위함)
export type ActionState = {
  error: string | null;
  values?: Record<string, string>;
};

export const initialActionState: ActionState = { error: null };

// 사용자에게 보여줄 검증 오류
export class FormError extends Error {}

// 검증 오류면 메시지를 돌려주고, 예상하지 못한 오류는 그대로 다시 던진다.
export function formErrorMessage(error: unknown): string {
  if (error instanceof FormError) {
    return error.message;
  }

  throw error;
}

// DB·Storage 등 서버 오류를 사용자용 문구로 바꾼다.
// - 원문은 console.error로 서버 로그에 남긴다.
// - 개발 중(npm run dev)에는 원인 확인을 위해 원문을 괄호로 덧붙인다.
//   예: serverErrorMessage("저장하지 못했습니다.", error)
//     → 운영: "저장하지 못했습니다. 잠시 후 다시 시도해주세요."
export function serverErrorMessage(
  summary: string,
  error: { message: string }
): string {
  console.error(summary, error);

  const message = `${summary} 잠시 후 다시 시도해주세요.`;

  if (process.env.NODE_ENV === "development") {
    return `${message} (${error.message})`;
  }

  return message;
}

// 실패했을 때 폼에 다시 채워 넣을 값 (파일 제외)
export function formValues(formData: FormData) {
  const values: Record<string, string> = {};

  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$")) {
      values[key] = value;
    }
  });

  return values;
}

export function failure(
  formData: FormData,
  error: string
): ActionState {
  return { error, values: formValues(formData) };
}

type FieldOptions = {
  label: string;
  required?: boolean;
};

export function readText(
  formData: FormData,
  key: string,
  { label, required = false, max = 200 }: FieldOptions & { max?: number }
): string | null {
  const value = formData.get(key)?.toString().trim() ?? "";

  if (!value) {
    if (required) {
      throw new FormError(`${label}을(를) 입력해주세요.`);
    }

    return null;
  }

  if (value.length > max) {
    throw new FormError(`${label}은(는) ${max}자 이내로 입력해주세요.`);
  }

  return value;
}

export function readEnum<T extends string>(
  formData: FormData,
  key: string,
  allowed: readonly T[],
  { label, required = false }: FieldOptions
): T | null {
  const value = formData.get(key)?.toString() ?? "";

  if (!value) {
    if (required) {
      throw new FormError(`${label}을(를) 선택해주세요.`);
    }

    return null;
  }

  if (!(allowed as readonly string[]).includes(value)) {
    throw new FormError(`${label} 값이 올바르지 않습니다.`);
  }

  return value as T;
}

export function readBoolean(
  formData: FormData,
  key: string
): boolean | null {
  const value = formData.get(key)?.toString();

  if (value === "true") return true;
  if (value === "false") return false;

  return null;
}

// YYYY-MM-DD 형식 + 실제 존재하는 날짜인지 확인
export function readDate(
  formData: FormData,
  key: string,
  { label, required = false }: FieldOptions
): string | null {
  const value = formData.get(key)?.toString().trim() ?? "";

  if (!value) {
    if (required) {
      throw new FormError(`${label}을(를) 입력해주세요.`);
    }

    return null;
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new FormError(`${label} 날짜 형식이 올바르지 않습니다.`);
  }

  return value;
}

export function readNumber(
  formData: FormData,
  key: string,
  {
    label,
    required = false,
    min = 0,
    max = Number.MAX_SAFE_INTEGER,
    integer = false,
  }: FieldOptions & { min?: number; max?: number; integer?: boolean }
): number | null {
  const raw = formData.get(key)?.toString().trim().replaceAll(",", "") ?? "";

  if (!raw) {
    if (required) {
      throw new FormError(`${label}을(를) 입력해주세요.`);
    }

    return null;
  }

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new FormError(`${label}은(는) 숫자로 입력해주세요.`);
  }

  if (integer && !Number.isInteger(value)) {
    throw new FormError(`${label}은(는) 정수로 입력해주세요.`);
  }

  if (value < min || value > max) {
    throw new FormError(`${label}은(는) ${min} ~ ${max} 사이로 입력해주세요.`);
  }

  return value;
}

// URL의 id가 UUID 형식이 아니면 DB 오류 대신 404로 처리하기 위함
export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

// 오늘 날짜 (한국 시간 기준, YYYY-MM-DD)
export function todayInKorea() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}
