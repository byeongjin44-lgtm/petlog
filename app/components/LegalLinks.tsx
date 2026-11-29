import Link from "next/link";

// 화면 하단의 개인정보처리방침 · 이용약관 링크
export default function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav
      aria-label="약관 및 정책"
      className={`flex justify-center gap-4 text-xs text-zinc-400 ${className}`}
    >
      <Link href="/privacy" className="hover:text-zinc-700 hover:underline">
        개인정보처리방침
      </Link>
      <Link href="/terms" className="hover:text-zinc-700 hover:underline">
        이용약관
      </Link>
    </nav>
  );
}
