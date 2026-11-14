// 여러 화면에서 같이 쓰는 Tailwind class 모음
// (서버/클라이언트 컴포넌트 모두에서 import 가능하도록 일반 파일로 둔다)

export const inputClass =
  "w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-zinc-400";

export const selectClass =
  "w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 outline-none focus:border-zinc-400";

export const labelClass = "mb-2 block text-sm font-medium text-zinc-700";

export const primaryButtonClass =
  "rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50";

export const backLinkClass =
  "text-sm font-medium text-zinc-500 hover:text-zinc-900";

export const cardClass = "rounded-2xl border border-zinc-200 bg-white";
