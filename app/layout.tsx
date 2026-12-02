import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from "@/app/components/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "petLog",
  description: "반려동물의 소중한 일상을 기록하세요.",
  applicationName: "petLog",
  // 아이폰 "홈 화면에 추가" 시 앱처럼 열리도록 (아이콘은 app/apple-icon.png)
  appleWebApp: {
    capable: true,
    title: "petLog",
    statusBarStyle: "default",
  },
};

// 브라우저 상단(주소창·상태바) 색
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}