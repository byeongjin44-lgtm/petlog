import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass, primaryButtonClass } from "@/lib/ui";

type HospitalPageProps = {
  params: Promise<{ id: string }>;
};

export default async function HospitalPage({ params }: HospitalPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  const { data: records, error } = await supabase
    .from("hospital_records")
    .select("id, visit_date, hospital_name, reason, diagnosis, cost, next_visit_date")
    .eq("pet_id", pet.id)
    .order("visit_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`진료 기록 조회 실패: ${error.message}`);
  }

  const today = todayInKorea();

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-2xl px-6 py-12">
        <Link href={`/pets/${pet.id}`} className={backLinkClass}>
          ← {pet.name}
        </Link>

        <div className="mt-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-zinc-900">진료 기록</h1>

          <Link
            href={`/pets/${pet.id}/hospital/new`}
            className={`shrink-0 ${primaryButtonClass}`}
          >
            기록 추가
          </Link>
        </div>

        {records.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-zinc-200 px-6 py-12 text-center text-sm text-zinc-500">
            아직 진료 기록이 없습니다.
          </p>
        ) : (
          <ul className="mt-8 space-y-3">
            {records.map((record) => (
              <li key={record.id}>
                <Link
                  href={`/pets/${pet.id}/hospital/${record.id}`}
                  className="block rounded-2xl border border-zinc-200 p-5 transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-zinc-900">
                      {record.hospital_name}
                    </p>
                    <p className="shrink-0 text-sm text-zinc-500">
                      {record.visit_date}
                    </p>
                  </div>

                  {(record.reason || record.diagnosis) && (
                    <p className="mt-2 truncate text-sm text-zinc-600">
                      {[record.reason, record.diagnosis]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-zinc-500">
                    {record.cost !== null && (
                      <span>{record.cost.toLocaleString("ko-KR")}원</span>
                    )}
                    {record.next_visit_date && (
                      <span
                        className={
                          record.next_visit_date >= today
                            ? "font-semibold text-amber-600"
                            : ""
                        }
                      >
                        다음 진료 {record.next_visit_date}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
