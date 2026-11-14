import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { backLinkClass } from "@/lib/ui";
import { createPet } from "../actions";
import PetForm from "../PetForm";

export default async function NewPetPage() {
  await requireUser();

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-md px-6 py-12">
        <Link href="/pets" className={backLinkClass}>
          ← 내 반려동물
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          반려동물 등록
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          함께하는 반려동물의 정보를 등록해주세요.
        </p>

        <PetForm action={createPet} submitLabel="등록하기" />
      </section>
    </main>
  );
}
