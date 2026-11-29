import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import { requireUser } from "@/lib/auth";
import { todayInKorea } from "@/lib/form";
import { imageUrl } from "@/lib/images";
import { genderLabel, getPetOrNotFound, speciesLabel } from "@/lib/pets";
import { backLinkClass, primaryButtonClass } from "@/lib/ui";
import { deletePet } from "../actions";

type PetDetailPageProps = {
  params: Promise<{ id: string }>;
};

const SECTIONS = [
  { href: "photos", title: "앨범", description: "사진 기록" },
  { href: "hospital", title: "진료 기록", description: "병원 방문·진단·처방" },
  { href: "vaccinations", title: "예방접종", description: "접종일·다음 예정일" },
  { href: "health", title: "건강 기록", description: "체중·컨디션 메모" },
];

export default async function PetDetailPage({ params }: PetDetailPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const profileUrl = await imageUrl(supabase, pet.profile_image_path);
  const today = todayInKorea();

  // 다가오는 일정: 다음 진료 예정일 / 다음 접종 예정일 (오늘 이후 가장 빠른 것)
  const [nextVisit, nextVaccination] = await Promise.all([
    supabase
      .from("hospital_records")
      .select("id, hospital_name, next_visit_date")
      .eq("pet_id", pet.id)
      .gte("next_visit_date", today)
      .order("next_visit_date", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("vaccinations")
      .select("id, vaccine_name, next_due_on")
      .eq("pet_id", pet.id)
      .gte("next_due_on", today)
      .order("next_due_on", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const scheduleError = nextVisit.error ?? nextVaccination.error;

  if (scheduleError) {
    console.error("다가오는 일정 조회 실패:", scheduleError);
  }

  const rows = [
    { label: "성별", value: genderLabel(pet.gender) },
    {
      label: "중성화",
      value:
        pet.neutered === null ? "미등록" : pet.neutered ? "완료" : "안 함",
    },
    { label: "생년월일", value: pet.birth_date ?? "미등록" },
    {
      label: "현재 체중",
      value: pet.weight !== null ? `${pet.weight} kg` : "미등록",
    },
  ];

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <div className="flex items-center justify-between">
          <Link href="/pets" className={backLinkClass}>
            ← 내 반려동물
          </Link>

          <Link href={`/pets/${pet.id}/edit`} className={primaryButtonClass}>
            정보 수정
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-zinc-200">
          {profileUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profileUrl}
              alt={pet.name}
              className="aspect-square w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center bg-zinc-100 text-zinc-400">
              등록된 사진 없음
            </div>
          )}

          <div className="p-6">
            <h1 className="text-3xl font-bold text-zinc-900">{pet.name}</h1>

            <p className="mt-2 text-zinc-500">
              {speciesLabel(pet.species)}
              {pet.breed ? ` · ${pet.breed}` : ""}
            </p>

            <div className="mt-8 space-y-4 border-t border-zinc-100 pt-6">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-sm text-zinc-500">{row.label}</span>
                  <span className="text-sm font-medium text-zinc-900">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-zinc-50 p-5">
          <h2 className="text-sm font-semibold text-zinc-900">다가오는 일정</h2>

          {scheduleError ? (
            <p className="mt-3 text-sm text-red-600">
              일정을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-zinc-700">
              <li>
                다음 진료:{" "}
                {nextVisit.data ? (
                  <Link
                    href={`/pets/${pet.id}/hospital/${nextVisit.data.id}`}
                    className="font-medium underline"
                  >
                    {nextVisit.data.next_visit_date} ·{" "}
                    {nextVisit.data.hospital_name}
                  </Link>
                ) : (
                  <span className="text-zinc-400">없음</span>
                )}
              </li>
              <li>
                다음 접종:{" "}
                {nextVaccination.data ? (
                  <Link
                    href={`/pets/${pet.id}/vaccinations`}
                    className="font-medium underline"
                  >
                    {nextVaccination.data.next_due_on} ·{" "}
                    {nextVaccination.data.vaccine_name}
                  </Link>
                ) : (
                  <span className="text-zinc-400">없음</span>
                )}
              </li>
            </ul>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={`/pets/${pet.id}/${section.href}`}
              className="rounded-2xl border border-zinc-200 p-5 transition hover:shadow-md"
            >
              <p className="font-semibold text-zinc-900">{section.title}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {section.description}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <DeleteButton
            action={deletePet.bind(null, pet.id)}
            label="반려동물 삭제"
            confirmMessage={
              "정말 이 반려동물을 삭제하시겠습니까?\n앨범·진료·접종·건강 기록도 모두 삭제되며 복구할 수 없습니다."
            }
          />
        </div>
      </section>
    </main>
  );
}
