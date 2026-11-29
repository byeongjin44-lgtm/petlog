// Supabase 인증(로그인·회원가입·비밀번호) 오류를 사용자용 한국어 문구로 바꾼다.
// 원문은 개발자 확인용으로 console.error에 남긴다.
// error.code 목록: node_modules/@supabase/auth-js/dist/module/lib/error-codes.d.ts

type AuthErrorLike = {
  code?: string;
  name?: string;
  status?: number;
  message?: string;
};

const MESSAGES: Record<string, string> = {
  invalid_credentials: "이메일 또는 비밀번호가 올바르지 않습니다.",
  email_not_confirmed:
    "이메일 인증이 아직 완료되지 않았습니다. 가입 확인 메일의 링크를 먼저 눌러주세요.",
  user_already_exists: "이미 가입된 이메일입니다.",
  email_exists: "이미 가입된 이메일입니다.",
  weak_password: "비밀번호가 너무 쉽습니다. 6자 이상으로 더 복잡하게 입력해주세요.",
  same_password: "기존 비밀번호와 다른 비밀번호를 입력해주세요.",
  over_email_send_rate_limit:
    "메일 발송 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
  email_address_invalid: "이메일 주소 형식이 올바르지 않습니다.",
  validation_failed: "입력한 값이 올바르지 않습니다. 다시 확인해주세요.",
  signup_disabled: "현재 회원가입을 받을 수 없습니다.",
  email_provider_disabled: "현재 이메일 로그인을 사용할 수 없습니다.",
  email_address_not_authorized:
    "이 이메일 주소로는 메일을 보낼 수 없습니다. 관리자에게 문의해주세요.",
  user_banned: "이용이 제한된 계정입니다.",
  user_not_found: "가입되지 않은 계정입니다.",
  session_not_found:
    "로그인 정보가 만료되었습니다. 비밀번호 재설정 메일을 다시 요청해주세요.",
  session_expired:
    "로그인 정보가 만료되었습니다. 다시 로그인해주세요.",
  otp_expired: "링크가 만료되었습니다. 다시 요청해주세요.",
  flow_state_expired: "링크가 만료되었습니다. 다시 요청해주세요.",
  flow_state_not_found: "링크가 만료되었습니다. 다시 요청해주세요.",
  bad_code_verifier:
    "메일을 요청한 브라우저에서 링크를 열어주세요.",
  reauthentication_needed: "보안을 위해 다시 로그인한 뒤 시도해주세요.",
  request_timeout: "응답이 늦어지고 있습니다. 잠시 후 다시 시도해주세요.",
};

export const DEFAULT_AUTH_ERROR = "잠시 후 다시 시도해주세요.";

export function authErrorMessage(error: AuthErrorLike | null | undefined) {
  if (!error) {
    return DEFAULT_AUTH_ERROR;
  }

  console.error("인증 오류:", error);

  if (error.code && MESSAGES[error.code]) {
    return MESSAGES[error.code];
  }

  // code가 없는 경우 (오래된 서버 응답, 브라우저 쪽 오류)
  if (error.name === "AuthSessionMissingError") {
    return MESSAGES.session_not_found;
  }

  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return "인터넷 연결을 확인한 뒤 다시 시도해주세요.";
  }

  if (error.status === 429) {
    return MESSAGES.over_request_rate_limit;
  }

  return DEFAULT_AUTH_ERROR;
}
