import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { imageUrls } from "@/lib/images";
import { getPetOrNotFound } from "@/lib/pets";
import { backLinkClass } from "@/lib/ui";
import { uploadPhotos } from "./actions";
import PhotoUploadForm from "./PhotoUploadForm";

type PhotosPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PhotosPage({ params }: PhotosPageProps) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);

  const { data: photos, error } = await supabase
    .from("pet_photos")
    .select("id, image_path, caption, taken_on, created_at")
    .eq("pet_id", pet.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`앨범 조회 실패: ${error.message}`);
  }

  const urls = await imageUrls(
    supabase,
    photos.map((photo) => photo.image_path)
  );

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <Link href={`/pets/${pet.id}`} className={backLinkClass}>
          ← {pet.name}
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          {pet.name}의 앨범
        </h1>

        <p className="mt-2 text-sm text-zinc-500">사진 {photos.length}장</p>

        <div className="mt-8">
          <PhotoUploadForm action={uploadPhotos.bind(null, pet.id)} />
        </div>

        {photos.length === 0 ? (
          <p className="mt-12 text-center text-sm text-zinc-500">
            아직 올린 사진이 없습니다.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href={`/pets/${pet.id}/photos/${photo.id}`}
                className="group relative overflow-hidden rounded-xl bg-zinc-100"
              >
                {urls[photo.image_path] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urls[photo.image_path]}
                    alt={photo.caption ?? `${pet.name} 사진`}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition group-hover:opacity-90"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center text-xs text-zinc-400">
                    사진을 불러오지 못했습니다
                  </div>
                )}
                {photo.caption && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-black/40 px-2 py-1 text-xs text-white">
                    {photo.caption}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
