import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { imageUrl } from "@/lib/images";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { updatePet } from "../../actions";
import PetForm from "../../PetForm";

type EditPetPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPetPage({ params }: EditPetPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const currentImageUrl = await imageUrl(supabase, pet.profile_image_path);

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-md px-6 py-12">
        <Link href={`/pets/${pet.id}`} className={backLinkClass}>
          ← 상세로 돌아가기
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          반려동물 정보 수정
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          반려동물의 정보를 수정해주세요.
        </p>

        <PetForm
          action={updatePet.bind(null, pet.id)}
          pet={pet}
          currentImageUrl={currentImageUrl}
          submitLabel="수정 완료"
        />
      </section>
    </main>
  );
}
