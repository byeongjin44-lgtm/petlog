import type { MetadataRoute } from "next";

// 홈 화면에 추가(설치)할 때 쓰이는 앱 정보 → /manifest.webmanifest
// 아이콘 원본: public/icons/icon.svg (PNG는 이 SVG를 렌더링해서 만든 것)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "petLog",
    short_name: "petLog",
    description:
      "사진부터 병원기록, 건강기록까지 반려동물의 소중한 일상을 한 곳에 기록하세요.",
    lang: "ko",
    start_url: "/pets",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
