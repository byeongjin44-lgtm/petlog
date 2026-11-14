import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { createVaccination } from "../actions";
import VaccinationForm from "../VaccinationForm";

type NewVaccinationPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewVaccinationPage({
  params,
}: NewVaccinationPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <Link href={`/pets/${pet.id}/vaccinations`} className={backLinkClass}>
          ← 예방접종
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          {pet.name} 예방접종 추가
        </h1>

        <VaccinationForm
          action={createVaccination.bind(null, pet.id)}
          defaultDate={todayInKorea()}
          submitLabel="저장하기"
        />
      </section>
    </main>
  );
}
