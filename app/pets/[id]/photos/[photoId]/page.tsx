import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import { requireUser } from "@/lib/auth";
import { imageUrl } from "@/lib/images";
import { getPetOrNotFound, getRecordOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { deletePhoto } from "../actions";

type PhotoDetailPageProps = {
  params: Promise<{ id: string; photoId: string }>;
};

type PhotoRow = {
  id: string;
  image_path: string;
  caption: string | null;
  taken_on: string | null;
  created_at: string;
};

export default async function PhotoDetailPage({
  params,
}: PhotoDetailPageProps) {
  const { id, photoId } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const photo = await getRecordOrNotFound<PhotoRow>(
    supabase,
    "pet_photos",
    "id, image_path, caption, taken_on, created_at",
    pet.id,
    photoId
  );

  const url = await imageUrl(supabase, photo.image_path);

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-2xl px-6 py-12">
        <Link href={`/pets/${pet.id}/photos`} className={backLinkClass}>
          ← {pet.name}의 앨범
        </Link>

        <div className="mt-6 overflow-hidden rounded-3xl bg-zinc-100">
          {url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={photo.caption ?? `${pet.name} 사진`}
              className="max-h-[75vh] w-full object-contain"
            />
          )}
        </div>

        <div className="mt-4 space-y-1">
          {photo.caption && (
            <p className="text-lg font-medium text-zinc-900">{photo.caption}</p>
          )}
          <p className="text-sm text-zinc-500">
            {photo.taken_on
              ? `촬영일 ${photo.taken_on}`
              : `올린 날 ${photo.created_at.slice(0, 10)}`}
          </p>
        </div>

        <div className="mt-8 flex gap-3">
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-xl border border-zinc-200 py-3 text-center text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              원본 보기
            </a>
          )}

          <div className="flex-1">
            <DeleteButton
              action={deletePhoto.bind(null, pet.id, photo.id)}
              label="사진 삭제"
              confirmMessage="이 사진을 삭제하시겠습니까?"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
