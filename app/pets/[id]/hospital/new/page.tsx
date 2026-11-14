import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { createHospitalRecord } from "../actions";
import HospitalForm from "../HospitalForm";

type NewHospitalRecordPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewHospitalRecordPage({
  params,
}: NewHospitalRecordPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <Link href={`/pets/${pet.id}/hospital`} className={backLinkClass}>
          ← 진료 기록
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          {pet.name} 진료 기록 추가
        </h1>

        <HospitalForm
          action={createHospitalRecord.bind(null, pet.id)}
          defaultVisitDate={todayInKorea()}
          submitLabel="저장하기"
        />
      </section>
    </main>
  );
}
