"use client";

import { useEffect } from "react";

// 서비스 워커(public/sw.js) 등록
// - 실제 사이트(production)에서만 등록한다. 개발 중에는 캐시 문제를 막기 위해 등록하지 않는다.
// - 등록에 실패해도 앱 사용에는 영향이 없도록 오류는 콘솔에만 남긴다.
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => {
        console.error("서비스 워커 등록 실패:", error);
      });
  }, []);

  return null;
}
