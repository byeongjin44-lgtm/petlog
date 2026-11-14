import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { createHealthRecord, deleteHealthRecord } from "./actions";
import HealthRecordForm from "./HealthRecordForm";

type HealthPageProps = {
  params: Promise<{ id: string }>;
};

type HealthRecordRow = {
  id: string;
  recorded_on: string;
  weight: number | null;
  memo: string | null;
};

export default async function HealthPage({ params }: HealthPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  const { data, error } = await supabase
    .from("health_records")
    .select("id, recorded_on, weight, memo")
    .eq("pet_id", pet.id)
    .order("recorded_on", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`건강 기록 조회 실패: ${error.message}`);
  }

  const records = data as HealthRecordRow[];

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-2xl px-6 py-12">
        <Link href={`/pets/${pet.id}`} className={backLinkClass}>
          ← {pet.name}
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">건강 기록</h1>

        <p className="mt-2 text-sm text-zinc-500">
          현재 체중:{" "}
          {pet.weight !== null ? `${pet.weight} kg` : "미등록"} · 가장 최근
          날짜의 체중이 현재 체중으로 반영됩니다.
        </p>

        <div className="mt-8">
          <HealthRecordForm
            action={createHealthRecord.bind(null, pet.id)}
            today={todayInKorea()}
          />
        </div>

        {records.length === 0 ? (
          <p className="mt-12 text-center text-sm text-zinc-500">
            아직 건강 기록이 없습니다.
          </p>
        ) : (
          <ul className="mt-10 divide-y divide-zinc-100 rounded-2xl border border-zinc-200">
            {records.map((record) => (
              <li key={record.id} className="flex items-start gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-zinc-500">{record.recorded_on}</p>
                  {record.weight !== null && (
                    <p className="mt-1 font-semibold text-zinc-900">
                      {record.weight} kg
                    </p>
                  )}
                  {record.memo && (
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-700">
                      {record.memo}
                    </p>
                  )}
                </div>

                <div className="w-16 shrink-0">
                  <DeleteButton
                    action={deleteHealthRecord.bind(null, pet.id, record.id)}
                    label="삭제"
                    confirmMessage="이 건강 기록을 삭제하시겠습니까?"
                    className="w-full rounded-lg border border-red-200 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
