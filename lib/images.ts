import { FormError, serverErrorMessage } from "@/lib/form";
import type { ServerSupabase } from "@/lib/auth";

export const IMAGE_BUCKET = "pet-images";

// 5MB (next.config.ts의 Server Action 본문 제한 10MB보다 작게)
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
} as const;

type ImageExtension = keyof typeof IMAGE_TYPES;

// 파일 이름이나 브라우저가 알려주는 형식은 바꿔치기할 수 있으므로
// 파일 앞부분의 실제 내용(시그니처)으로 이미지 종류를 판단한다.
function detectImageType(bytes: Uint8Array): ImageExtension | null {
  const startsWith = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);

  if (startsWith(0xff, 0xd8, 0xff)) return "jpg";
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return "gif";

  const isRiff = startsWith(0x52, 0x49, 0x46, 0x46);
  const isWebp =
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (isRiff && isWebp) return "webp";

  return null;
}

export type CheckedImage = {
  file: File;
  extension: ImageExtension;
  contentType: string;
};

async function checkImageFile(file: File): Promise<CheckedImage> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new FormError(`사진은 5MB 이하만 올릴 수 있습니다. (${file.name})`);
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const extension = detectImageType(header);

  if (!extension) {
    throw new FormError(
      `JPG, PNG, GIF, WEBP 형식의 사진만 올릴 수 있습니다. (${file.name})`
    );
  }

  return { file, extension, contentType: IMAGE_TYPES[extension] };
}

// 폼에서 이미지 파일 1개를 꺼내 검사한다.
// 선택하지 않았으면 null, 허용되지 않는 파일이면 FormError
export async function readImage(
  formData: FormData,
  key: string,
  { required = false }: { required?: boolean } = {}
): Promise<CheckedImage | null> {
  const file = formData.get(key);

  if (!(file instanceof File) || file.size === 0) {
    if (required) {
      throw new FormError("사진을 선택해주세요.");
    }

    return null;
  }

  return checkImageFile(file);
}

// 한 번 전송에 올릴 수 있는 전체 크기 (next.config.ts 10MB 제한 안쪽)
export const MAX_UPLOAD_TOTAL_BYTES = 9 * 1024 * 1024;
export const MAX_UPLOAD_COUNT = 10;

// 여러 장 선택(input multiple) 검사
export async function readImages(
  formData: FormData,
  key: string
): Promise<CheckedImage[]> {
  const files = formData
    .getAll(key)
    .filter((file): file is File => file instanceof File && file.size > 0);

  if (files.length === 0) {
    throw new FormError("사진을 선택해주세요.");
  }

  if (files.length > MAX_UPLOAD_COUNT) {
    throw new FormError(`사진은 한 번에 ${MAX_UPLOAD_COUNT}장까지 올릴 수 있습니다.`);
  }

  const total = files.reduce((sum, file) => sum + file.size, 0);

  if (total > MAX_UPLOAD_TOTAL_BYTES) {
    throw new FormError("한 번에 올리는 사진의 합계는 9MB 이하여야 합니다. 나눠서 올려주세요.");
  }

  return Promise.all(files.map(checkImageFile));
}

// Storage 경로: {user_id}/{uuid}.{ext} 또는 {user_id}/{folder}/{uuid}.{ext}
// 기존 Storage 정책(사용자 UUID 폴더 기준)을 그대로 따른다.
export async function uploadImage(
  supabase: ServerSupabase,
  userId: string,
  image: CheckedImage,
  folder?: string
): Promise<{ path: string; error: null } | { path: null; error: string }> {
  const fileName = `${crypto.randomUUID()}.${image.extension}`;
  const path = folder
    ? `${userId}/${folder}/${fileName}`
    : `${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, image.file, {
      contentType: image.contentType,
      upsert: false,
    });

  if (error) {
    return {
      path: null,
      error: serverErrorMessage("사진을 올리지 못했습니다.", error),
    };
  }

  return { path, error: null };
}

// 삭제 실패는 화면 흐름을 막지 않고 로그만 남긴다. (고아 파일로 남음)
export async function removeImages(
  supabase: ServerSupabase,
  paths: (string | null | undefined)[]
) {
  const targets = paths.filter((path): path is string => Boolean(path));

  if (targets.length === 0) {
    return;
  }

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .remove(targets);

  if (error) {
    console.error("이미지 삭제 실패:", targets, error);
  }
}

// 사진 주소는 1시간 동안만 열리는 임시 주소(signed URL)로 만든다.
// 버킷을 비공개로 바꿔도 본인 사진은 계속 보이고, 주소가 밖으로 퍼져도 1시간 뒤에는 열리지 않는다.
// (Storage 정책에서 본인 파일 조회(select)가 허용되어 있어야 한다.)
export const SIGNED_URL_SECONDS = 60 * 60;

// 주소를 만들지 못하면 화면은 계속 보여주고(사진만 빠짐) 원인은 로그에 남긴다.
export async function imageUrl(
  supabase: ServerSupabase,
  path: string | null
): Promise<string | null> {
  if (!path) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);

  if (error) {
    console.error("사진 주소 생성 실패:", path, error);
    return null;
  }

  return data.signedUrl;
}

// 여러 장을 한 번의 요청으로 처리한다. 결과: { [path]: signedUrl }
export async function imageUrls(
  supabase: ServerSupabase,
  paths: (string | null | undefined)[]
): Promise<Record<string, string>> {
  const targets = [
    ...new Set(paths.filter((path): path is string => Boolean(path))),
  ];

  if (targets.length === 0) {
    return {};
  }

  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrls(targets, SIGNED_URL_SECONDS);

  if (error) {
    console.error("사진 주소 생성 실패:", error);
    return {};
  }

  const urls: Record<string, string> = {};

  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) {
      urls[item.path] = item.signedUrl;
    } else {
      console.error("사진 주소 생성 실패:", item.path, item.error);
    }
  }

  return urls;
}
