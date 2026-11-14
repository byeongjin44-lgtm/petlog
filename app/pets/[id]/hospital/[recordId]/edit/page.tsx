import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getPetOrNotFound, getRecordOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { updateHospitalRecord } from "../../actions";
import { HOSPITAL_COLUMNS } from "../../columns";
import HospitalForm, { type HospitalRecordRow } from "../../HospitalForm";

type EditHospitalRecordPageProps = {
  params: Promise<{ id: string; recordId: string }>;
};

export default async function EditHospitalRecordPage({
  params,
}: EditHospitalRecordPageProps) {
  const { id, recordId } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const record = await getRecordOrNotFound<HospitalRecordRow>(
    supabase,
    "hospital_records",
    HOSPITAL_COLUMNS,
    pet.id,
    recordId
  );

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <Link
          href={`/pets/${pet.id}/hospital/${record.id}`}
          className={backLinkClass}
        >
          ← 상세로 돌아가기
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          진료 기록 수정
        </h1>

        <HospitalForm
          action={updateHospitalRecord.bind(null, pet.id, record.id)}
          record={record}
          submitLabel="수정 완료"
        />
      </section>
    </main>
  );
}
