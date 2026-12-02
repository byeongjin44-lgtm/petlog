import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { imageUrls } from "@/lib/images";
import { speciesLabel } from "@/lib/pets";
import InstallGuide from "@/app/components/InstallGuide";
import { backLinkClass, primaryButtonClass } from "@/lib/ui";

export default async function PetsPage() {
  const { supabase } = await requireUser();

  const { data: pets, error } = await supabase
    .from("pets")
    .select("id, name, species, breed, profile_image_path, created_at")
    .order("created_at", { ascending: false });

  // 조회 실패는 "등록된 반려동물 없음"과 구분해서 오류 화면으로 보낸다.
  if (error) {
    throw new Error(`반려동물 목록 조회 실패: ${error.message}`);
  }

  const urls = await imageUrls(
    supabase,
    pets.map((pet) => pet.profile_image_path)
  );

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <Link href="/" className={backLinkClass}>
          ← 처음으로
        </Link>

        <InstallGuide className="mt-6" />

        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">내 반려동물</h1>

            <p className="mt-2 text-sm text-zinc-500">
              등록한 반려동물을 확인하고 관리할 수 있어요.
            </p>
          </div>

          <Link href="/pets/new" className={`shrink-0 ${primaryButtonClass}`}>
            반려동물 등록
          </Link>
        </div>

        {pets.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-zinc-200 px-6 py-12 text-center">
            <p className="text-zinc-600">아직 등록된 반려동물이 없습니다.</p>

            <Link
              href="/pets/new"
              className="mt-4 inline-block text-sm font-semibold text-zinc-900 underline"
            >
              첫 반려동물 등록하기
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {pets.map((pet) => {
              const url = pet.profile_image_path
                ? urls[pet.profile_image_path]
                : null;

              return (
                <Link
                  key={pet.id}
                  href={`/pets/${pet.id}`}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:shadow-md"
                >
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={pet.name}
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center bg-zinc-100 text-sm text-zinc-400">
                      등록된 사진 없음
                    </div>
                  )}

                  <div className="p-5">
                    <h2 className="text-xl font-bold text-zinc-900">
                      {pet.name}
                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">
                      {speciesLabel(pet.species)}
                      {pet.breed ? ` · ${pet.breed}` : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
