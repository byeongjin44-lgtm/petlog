import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass, primaryButtonClass } from "@/lib/ui";
import type { VaccinationRow } from "./VaccinationForm";

type VaccinationsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function VaccinationsPage({
  params,
}: VaccinationsPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  const { data, error } = await supabase
    .from("vaccinations")
    .select("id, vaccine_name, vaccinated_on, next_due_on, hospital_name, memo")
    .eq("pet_id", pet.id)
    .order("vaccinated_on", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`예방접종 조회 실패: ${error.message}`);
  }

  const records = data as VaccinationRow[];
  const today = todayInKorea();

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-2xl px-6 py-12">
        <Link href={`/pets/${pet.id}`} className={backLinkClass}>
          ← {pet.name}
        </Link>

        <div className="mt-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-zinc-900">예방접종</h1>

          <Link
            href={`/pets/${pet.id}/vaccinations/new`}
            className={`shrink-0 ${primaryButtonClass}`}
          >
            접종 추가
          </Link>
        </div>

        {records.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-zinc-200 px-6 py-12 text-center text-sm text-zinc-500">
            아직 예방접종 기록이 없습니다.
          </p>
        ) : (
          <ul className="mt-8 space-y-3">
            {records.map((record) => (
              <li key={record.id}>
                <Link
                  href={`/pets/${pet.id}/vaccinations/${record.id}/edit`}
                  className="block rounded-2xl border border-zinc-200 p-5 transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-zinc-900">
                      {record.vaccine_name}
                    </p>
                    <p className="shrink-0 text-sm text-zinc-500">
                      {record.vaccinated_on}
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-zinc-500">
                    {record.hospital_name && <span>{record.hospital_name}</span>}
                    {record.next_due_on && (
                      <span
                        className={
                          record.next_due_on >= today
                            ? "font-semibold text-amber-600"
                            : ""
                        }
                      >
                        다음 접종 {record.next_due_on}
                      </span>
                    )}
                  </div>

                  {record.memo && (
                    <p className="mt-2 truncate text-sm text-zinc-600">
                      {record.memo}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-6 text-xs text-zinc-400">
          기록을 누르면 수정하거나 삭제할 수 있습니다.
        </p>
      </section>
    </main>
  );
}
