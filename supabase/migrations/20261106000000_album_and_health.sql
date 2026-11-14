-- ============================================================
-- petLog: 앨범 + 병원/건강 기록 테이블
-- ============================================================
-- 실행 방법: Supabase Dashboard → SQL Editor 에 전체 붙여넣고 Run
--
-- 이 파일이 하는 일
--   1. 새 테이블 4개 생성 (기존 pets 테이블은 변경하지 않음)
--        pet_photos        앨범 사진
--        hospital_records  병원 진료 기록
--        vaccinations      예방접종 기록
--        health_records    체중·컨디션 기록
--   2. 각 테이블에 사용자별 RLS 정책 4종 (조회/등록/수정/삭제)
--      - 본인 기록만 보이고
--      - 등록/수정 시 pet_id가 본인 반려동물인지 확인
--   3. pet-images 버킷에 파일 크기(5MB)·이미지 형식 제한 설정
--
-- 데이터 변경 위험
--   - 기존 데이터 삭제/변경 없음
--   - 3번은 버킷 설정만 바꾸며 이미 올라간 파일에는 영향 없음
--     (이후 5MB 초과·이미지 외 파일 업로드가 거부됨)
--   - 다시 실행해도 오류가 나지 않도록 작성 (if not exists / drop policy if exists)
--
-- 반려동물(pets)을 삭제하면 아래 기록들도 함께 삭제된다. (on delete cascade)
-- ============================================================


-- ------------------------------------------------------------
-- 1) 앨범 사진
-- ------------------------------------------------------------
create table if not exists public.pet_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  pet_id uuid not null
    references public.pets(id) on delete cascade,
  image_path text not null,          -- Storage 경로: {user_id}/album/{uuid}.{ext}
  caption text,
  taken_on date,                     -- 촬영일 (선택)
  created_at timestamptz not null default now()
);

create index if not exists pet_photos_pet_id_idx
  on public.pet_photos (pet_id, created_at desc);


-- ------------------------------------------------------------
-- 2) 병원 진료 기록
--    병원 이름은 지금은 글자로 저장한다.
--    추후 places 테이블이 생기면 place_id 컬럼을 추가해 연결한다.
-- ------------------------------------------------------------
create table if not exists public.hospital_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  pet_id uuid not null
    references public.pets(id) on delete cascade,
  visit_date date not null,
  hospital_name text not null,
  reason text,                       -- 방문 사유 / 증상
  diagnosis text,                    -- 진단
  treatment text,                    -- 처치 / 처방
  cost integer check (cost is null or cost >= 0),  -- 진료비 (원)
  next_visit_date date,              -- 다음 진료 예정일
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hospital_records_pet_id_idx
  on public.hospital_records (pet_id, visit_date desc);


-- ------------------------------------------------------------
-- 3) 예방접종 기록
-- ------------------------------------------------------------
create table if not exists public.vaccinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  pet_id uuid not null
    references public.pets(id) on delete cascade,
  vaccine_name text not null,
  vaccinated_on date not null,
  next_due_on date,                  -- 다음 접종 예정일
  hospital_name text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vaccinations_pet_id_idx
  on public.vaccinations (pet_id, vaccinated_on desc);


-- ------------------------------------------------------------
-- 4) 건강 기록 (체중 · 컨디션 메모)
-- ------------------------------------------------------------
create table if not exists public.health_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  pet_id uuid not null
    references public.pets(id) on delete cascade,
  recorded_on date not null,
  weight numeric(6, 2) check (weight is null or weight > 0),  -- kg
  memo text,                         -- 식욕, 배변, 컨디션 등
  created_at timestamptz not null default now(),
  constraint health_records_has_value
    check (weight is not null or memo is not null)
);

create index if not exists health_records_pet_id_idx
  on public.health_records (pet_id, recorded_on desc);


-- ------------------------------------------------------------
-- RLS: 네 테이블 모두 같은 규칙
--   - 본인(user_id) 기록만 조회/수정/삭제
--   - 등록/수정 시 pet_id가 본인 반려동물이어야 함
-- ------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['pet_photos', 'hospital_records', 'vaccinations', 'health_records']
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "Users can view own %1$s" on public.%1$I', t);
    execute format('drop policy if exists "Users can insert own %1$s" on public.%1$I', t);
    execute format('drop policy if exists "Users can update own %1$s" on public.%1$I', t);
    execute format('drop policy if exists "Users can delete own %1$s" on public.%1$I', t);

    execute format($p$
      create policy "Users can view own %1$s"
      on public.%1$I for select
      to authenticated
      using ((select auth.uid()) = user_id)
    $p$, t);

    execute format($p$
      create policy "Users can insert own %1$s"
      on public.%1$I for insert
      to authenticated
      with check (
        (select auth.uid()) = user_id
        and exists (
          select 1 from public.pets p
          where p.id = pet_id and p.user_id = (select auth.uid())
        )
      )
    $p$, t);

    execute format($p$
      create policy "Users can update own %1$s"
      on public.%1$I for update
      to authenticated
      using ((select auth.uid()) = user_id)
      with check (
        (select auth.uid()) = user_id
        and exists (
          select 1 from public.pets p
          where p.id = pet_id and p.user_id = (select auth.uid())
        )
      )
    $p$, t);

    execute format($p$
      create policy "Users can delete own %1$s"
      on public.%1$I for delete
      to authenticated
      using ((select auth.uid()) = user_id)
    $p$, t);
  end loop;
end
$$;


-- ------------------------------------------------------------
-- pet-images 버킷 업로드 제한 (앱의 서버 검사와 같은 기준)
-- ------------------------------------------------------------
update storage.buckets
set
  file_size_limit = 5242880,  -- 5MB
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
where id = 'pet-images';
