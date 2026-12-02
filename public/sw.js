// petLog 서비스 워커 (최소 버전)
// - 목적: 앱 설치 조건 충족 + 인터넷이 끊겼을 때 안내 페이지 표시
// - 개인정보 보호: 로그인 사용자 데이터, API, Supabase 응답, 사진은 절대 캐시하지 않는다.
//   캐시에는 정적 오프라인 안내 페이지 한 개만 넣는다.

const CACHE_NAME = "petlog-offline-v2";
const OFFLINE_URL = "/offline.html";
// 아이콘은 offline.html 안에 직접 들어 있으므로 이 한 파일만 저장한다.
const PRECACHE_URLS = [OFFLINE_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("petlog-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  // 페이지 이동(주소 열기)만 다룬다. 그 외 요청(API, 사진, Supabase 등)은
  // 서비스 워커가 손대지 않고 브라우저가 평소처럼 처리한다.
  if (request.mode !== "navigate") return;

  event.respondWith(
    fetch(request).catch(async () => {
      // 네트워크가 실패했을 때만 오프라인 안내 페이지를 보여 준다.
      const cached = await caches.match(OFFLINE_URL);
      return (
        cached ||
        new Response("인터넷 연결을 확인해 주세요.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        })
      );
    })
  );
});
