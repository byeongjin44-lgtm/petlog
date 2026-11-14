import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import { requireUser } from "@/lib/auth";
import { getPetOrNotFound, getRecordOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { deleteVaccination, updateVaccination } from "../../actions";
import VaccinationForm, { type VaccinationRow } from "../../VaccinationForm";

type EditVaccinationPageProps = {
  params: Promise<{ id: string; recordId: string }>;
};

export default async function EditVaccinationPage({
  params,
}: EditVaccinationPageProps) {
  const { id, recordId } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const record = await getRecordOrNotFound<VaccinationRow>(
    supabase,
    "vaccinations",
    "id, vaccine_name, vaccinated_on, next_due_on, hospital_name, memo",
    pet.id,
    recordId
  );

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <Link href={`/pets/${pet.id}/vaccinations`} className={backLinkClass}>
          ← 예방접종
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          예방접종 수정
        </h1>

        <VaccinationForm
          action={updateVaccination.bind(null, pet.id, record.id)}
          record={record}
          submitLabel="수정 완료"
        />

        <div className="mt-10">
          <DeleteButton
            action={deleteVaccination.bind(null, pet.id, record.id)}
            label="접종 기록 삭제"
            confirmMessage="이 예방접종 기록을 삭제하시겠습니까?"
          />
        </div>
      </section>
    </main>
  );
}
