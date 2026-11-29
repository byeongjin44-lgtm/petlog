-- ============================================================
-- petLog: 회원탈퇴 함수 delete_my_account()
-- ============================================================
-- 실행 방법: Supabase Dashboard → SQL Editor 에 전체 붙여넣고 Run
--   (앱의 "계정 설정 → 회원탈퇴" 기능을 배포하기 전에 실행해야 한다.
--    실행 전에는 회원탈퇴 버튼을 누르면 오류 문구만 나오고 아무것도 지워지지 않는다.)
--
-- 이 파일이 하는 일
--   1. public.delete_my_account() 함수를 만든다.
--      - 로그인한 본인(auth.uid())의 auth.users 행 1개만 삭제한다.
--      - 다른 사람 계정은 지울 수 없다. (입력값을 받지 않고 auth.uid()만 사용)
--      - security definer: 일반 사용자는 auth.users를 직접 지울 수 없으므로
--        함수를 만든 관리자 권한으로 실행된다. 그래서 search_path를 비워 고정하고
--        모든 이름을 스키마까지 적는다(auth.users).
--   2. 실행 권한은 로그인 사용자(authenticated)에게만 준다.
--      (public, anon 권한은 회수)
--
-- 함께 삭제되는 데이터 (on delete cascade)
--   - pet_photos / hospital_records / vaccinations / health_records
--     → 20261106000000_album_and_health.sql 에서 user_id·pet_id 모두 cascade로 정의함
--   - pets → docs/database/pets_baseline_reference.sql 에는 cascade로 적혀 있으나
--     실제 DB와 대조하지 않은 정의다. (참고 문서 "실제 DB와 대조하지 않음" 항목)
--     cascade가 아니면 함수 실행이 외래키 오류로 실패하고, 이때는 아무것도 지워지지 않는다.
--     확인 SQL:
--       select confdeltype from pg_constraint
--       where conrelid = 'public.pets'::regclass and contype = 'f';
--       -- 'c' 이면 cascade
--
-- Storage 사진 파일은 이 함수가 지우지 않는다.
--   앱의 회원탈퇴 Server Action(app/account/actions.ts)이 함수 호출 전에 먼저 지운다.
--
-- 데이터 변경 위험
--   - 이 파일을 실행하는 것만으로는 어떤 데이터도 지워지지 않는다. (함수 생성만 함)
--   - 함수가 호출되면 호출한 본인의 계정과 기록이 영구 삭제된다. (복구 불가)
--   - 다시 실행해도 오류가 나지 않는다. (create or replace)
--   - 되돌리기: drop function if exists public.delete_my_account();
-- ============================================================

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  delete from auth.users where id = current_user_id;
end;
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
