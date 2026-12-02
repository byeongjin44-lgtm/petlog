"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// 앱 설치 안내
// - 이미 앱(홈 화면 아이콘, 구글 플레이 앱)으로 열었으면 아무것도 보이지 않는다.
// - 안드로이드 Chrome 등: "앱으로 설치" 버튼 → 브라우저 설치 창
// - 아이폰 Safari: 공유 버튼 → "홈 화면에 추가" 안내
// - 아이폰 인앱 브라우저(카카오톡 등)·iOS Chrome: Safari로 열도록 안내 + 주소 복사
// - 안드로이드 인앱 브라우저(카카오톡 등): Chrome으로 열도록 안내 + 주소 복사
// - 닫으면 14일 동안 보이지 않는다.
// 서버 렌더링과 화면이 어긋나지 않도록, 화면에 붙은(마운트) 뒤에만 판단한다.

const DISMISS_KEY = "petlog-install-guide-dismissed-until";
const DISMISS_DAYS = 14;
// 구글 플레이 앱(TWA)으로 열렸는지 기억 (다른 페이지로 이동해도 계속 숨기기 위해)
const TWA_KEY = "petlog-opened-in-twa";

// 브라우저 환경으로 정해지는 안내 종류 ("server" = 서버 렌더링·하이드레이션 중)
type EnvMode =
  | "server"
  | "hidden"
  | "ios-safari"
  | "ios-other"
  | "android-inapp"
  | "other";

// Chrome 등이 보내는 설치 이벤트 (TypeScript 기본 타입에 없음)
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// 구글 플레이 앱(TWA)으로 열면 첫 화면의 referrer가 android-app://<패키지명> 이 된다.
// 다른 앱(카카오톡·Gmail 등)에서 Chrome으로 넘어와도 android-app://com.kakao.talk 처럼 채워지므로
// 반드시 우리 앱 패키지명과 정확히 비교한다. 패키지명이 정해지기 전(빈 값)에는 이 판별을 쓰지 않는다.
// (앱 안에서는 display-mode: standalone 판별로도 숨겨진다)
// 다음 페이지부터는 referrer가 바뀌므로, 처음 판별한 결과를 sessionStorage에 기억한다.
const TWA_PACKAGE_NAME = ""; // 구글 플레이 앱을 만들면 패키지명 입력 (예: "app.petlog.twa")

function isTwa() {
  if (!TWA_PACKAGE_NAME) return false;

  const referrer = document.referrer.replace(/\/$/, "");
  if (referrer === `android-app://${TWA_PACKAGE_NAME}`) {
    try {
      window.sessionStorage.setItem(TWA_KEY, "1");
    } catch {
      // 저장이 막혀 있으면 이번 페이지에서만 숨긴다.
    }
    return true;
  }

  try {
    return window.sessionStorage.getItem(TWA_KEY) === "1";
  } catch {
    return false;
  }
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    isTwa()
  );
}

function isIos(ua: string) {
  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    // iPadOS는 데스크톱(Mac)처럼 보이므로 터치 지원 여부로 구분
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

// 카카오톡·네이버·인스타그램·페이스북·라인 등 앱 안의 브라우저, iOS용 Chrome/Firefox/Edge 등
function isIosNonSafari(ua: string) {
  return (
    /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|everytimeApp|CriOS|FxiOS|EdgiOS|Whale|SamsungBrowser|GSA\//i.test(
      ua
    ) ||
    // 앱 안의 브라우저는 대부분 UA에 "Safari/"가 없다 (Safari·iOS Chrome 등에는 있음)
    !/Safari\//.test(ua)
  );
}

// 안드로이드 앱 안의 브라우저 (카카오톡·네이버·인스타그램·페이스북·라인 등)
// "; wv)"는 안드로이드 앱 안에 들어간 웹 화면(WebView) 표시
function isAndroidInApp(ua: string) {
  return (
    /Android/i.test(ua) &&
    /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|everytimeApp|; wv\)/i.test(
      ua
    )
  );
}

function isKakaoTalk(ua: string) {
  return /KAKAOTALK/i.test(ua);
}

function isDismissed() {
  try {
    const until = Number(window.localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function saveDismiss() {
  try {
    window.localStorage.setItem(
      DISMISS_KEY,
      String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000)
    );
  } catch {
    // 저장이 막힌 환경(사생활 보호 모드 등)에서는 이번 화면에서만 닫는다.
  }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 일부 인앱 브라우저는 clipboard API를 막아 두므로 예전 방식으로 한 번 더 시도
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

function getEnvMode(): EnvMode {
  if (isStandalone() || isDismissed()) return "hidden";
  const ua = navigator.userAgent;
  if (isIos(ua)) return isIosNonSafari(ua) ? "ios-other" : "ios-safari";
  if (isAndroidInApp(ua)) return "android-inapp";
  return "other";
}

// 환경 정보는 바뀌지 않으므로 구독할 것이 없다.
function subscribeNothing() {
  return () => {};
}

export default function InstallGuide({ className = "" }: { className?: string }) {
  // 서버에서는 "server"(아무것도 안 보임), 화면에 붙은 뒤 실제 브라우저 기준으로 다시 판단
  const envMode = useSyncExternalStore(
    subscribeNothing,
    getEnvMode,
    () => "server" as const
  );
  const [closed, setClosed] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    if (envMode !== "other") return;

    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    }

    function handleInstalled() {
      setInstallEvent(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [envMode]);

  const mode = closed
    ? "hidden"
    : envMode === "ios-safari" ||
        envMode === "ios-other" ||
        envMode === "android-inapp"
      ? envMode
      : envMode === "other" && installEvent
        ? "prompt"
        : "hidden";

  if (mode === "hidden") return null;

  function handleClose() {
    saveDismiss();
    setClosed(true);
  }

  async function handleInstall() {
    if (!installEvent) return;

    try {
      await installEvent.prompt();
      await installEvent.userChoice;
    } catch (error) {
      console.error("앱 설치 창 열기 실패:", error);
    }

    // 설치 창은 한 번만 쓸 수 있으므로 설치했든 취소했든 안내를 닫는다.
    setInstallEvent(null);
    setClosed(true);
  }

  async function handleCopy() {
    const ok = await copyText(window.location.href);
    const browserName = mode === "android-inapp" ? "Chrome" : "Safari";
    setCopyMessage(
      ok
        ? `주소를 복사했어요. ${browserName} 주소창에 붙여넣어 주세요.`
        : "복사하지 못했어요. 주소창의 주소를 길게 눌러 복사해 주세요."
    );
  }

  return (
    <div
      role="region"
      aria-label="앱 설치 안내"
      className={`relative w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 text-left ${className}`}
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="설치 안내 닫기"
        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-lg text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700"
      >
        ×
      </button>

      <p className="pr-6 text-sm font-semibold text-zinc-900">
        petLog를 앱처럼 쓰세요
      </p>

      {mode === "prompt" && (
        <>
          <p className="mt-1 text-sm leading-6 text-zinc-500">
            홈 화면에 아이콘이 생겨서 바로 열 수 있어요.
          </p>
          <button
            type="button"
            onClick={handleInstall}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            앱으로 설치
          </button>
        </>
      )}

      {mode === "ios-safari" && (
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-zinc-600">
          <li>
            화면 하단의 <span className="font-semibold">공유 버튼(□↑)</span>을
            누르세요. 안 보이면 하단{" "}
            <span className="font-semibold">··· 버튼 → 공유</span>를 누르세요.
            (아이패드는 공유 버튼이 오른쪽 위에 있어요)
          </li>
          <li>
            목록에서 <span className="font-semibold">&apos;홈 화면에 추가&apos;</span>를
            누르세요.
          </li>
          <li>
            오른쪽 위 <span className="font-semibold">&apos;추가&apos;</span>를 누르면
            완료!
          </li>
        </ol>
      )}

      {mode === "ios-other" && (
        <>
          <p className="mt-1 text-sm leading-6 text-zinc-600">
            아이폰에서는 <span className="font-semibold">Safari</span>로 열어야
            앱으로 설치할 수 있어요. 아래 버튼으로 주소를 복사한 뒤 Safari에
            붙여넣어 주세요.
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            주소 복사
          </button>
          {copyMessage && (
            <p className="mt-2 text-xs text-zinc-500" role="status">
              {copyMessage}
            </p>
          )}
        </>
      )}

      {mode === "android-inapp" && (
        <>
          <p className="mt-1 text-sm leading-6 text-zinc-600">
            <span className="font-semibold">Chrome</span>으로 열어야 앱으로
            설치할 수 있어요.
            {isKakaoTalk(navigator.userAgent)
              ? " 아래 'Chrome 등 다른 브라우저로 열기'를 누르거나, 주소를 복사해 Chrome에 붙여넣어 주세요."
              : " 아래 버튼으로 주소를 복사한 뒤 Chrome에 붙여넣어 주세요."}
          </p>
          {isKakaoTalk(navigator.userAgent) && (
            // 카카오톡 전용 외부 브라우저 열기 주소. 지원하지 않으면 아무 일도 일어나지 않는다.
            <a
              href={`kakaotalk://web/openExternal?url=${encodeURIComponent(
                window.location.href
              )}`}
              className="mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Chrome 등 다른 브라우저로 열기
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className={`mt-3 flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition ${
              isKakaoTalk(navigator.userAgent)
                ? "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                : "bg-zinc-900 text-white hover:bg-zinc-700"
            }`}
          >
            주소 복사
          </button>
          {copyMessage && (
            <p className="mt-2 text-xs text-zinc-500" role="status">
              {copyMessage}
            </p>
          )}
        </>
      )}
    </div>
  );
}
