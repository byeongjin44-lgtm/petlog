import Link from "next/link";

type LoadErrorProps = {
  message: string;
  backHref?: string;
  backLabel?: string;
};

// 조회 오류 표시 (데이터 없음 / 404와 구분)
export default function LoadError({
  message,
  backHref,
  backLabel,
}: LoadErrorProps) {
  return (
    <div
      role="alert"
      className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <p className="text-sm text-red-600">
        {message}
      </p>

      {backHref && (
        <Link
          href={backHref}
          className="mt-4 inline-block text-sm font-semibold text-zinc-900 underline"
        >
          {backLabel ?? "돌아가기"}
        </Link>
      )}
    </div>
  );
}
