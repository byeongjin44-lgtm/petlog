import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/app/components/LegalPage";
import { APP_NAME, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "계정 및 데이터 삭제 요청 | petLog",
};

const listClass = "list-disc space-y-1 pl-5";

// 로그인 없이 열리는 계정 삭제 안내 페이지 (Google Play "계정 삭제 URL" 용)
export default function AccountDeletionPage() {
  return (
    <LegalPage
      title={`${APP_NAME} 계정 및 데이터 삭제 요청`}
      description={
        <p>
          {APP_NAME} 앱의 계정과 저장된 데이터를 삭제하는 방법을 안내합니다.
        </p>
      }
    >
      <LegalSection title="1. 앱 안에서 바로 삭제하기 (권장)">
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            {APP_NAME}에{" "}
            <Link href="/login" className="underline">
              로그인
            </Link>
            합니다.
          </li>
          <li>첫 화면에서 &quot;계정 설정&quot;을 누릅니다.</li>
          <li>화면 아래의 &quot;회원탈퇴&quot; 버튼을 누릅니다.</li>
          <li>확인 창에서 &quot;확인&quot;을 누르면 즉시 삭제됩니다.</li>
        </ol>
      </LegalSection>

      <LegalSection title="2. 로그인할 수 없는 경우 (이메일로 요청)">
        <p>
          비밀번호를 잊으셨다면 먼저{" "}
          <Link href="/forgot-password" className="underline">
            비밀번호 재설정
          </Link>
          을 시도해주세요. 그래도 로그인할 수 없다면 아래 내용으로 메일을
          보내주세요.
        </p>
        <ul className={listClass}>
          <li>받는 사람: {CONTACT_EMAIL}</li>
          <li>제목: {APP_NAME} 계정 삭제 요청</li>
          <li>내용: 가입한 이메일 주소</li>
        </ul>
        <p>
          본인 확인을 위해 가입한 이메일 주소로 보낸 요청만 처리합니다. 요청을
          확인한 뒤 지체 없이 삭제하고, 처리 결과를 메일로 알려드립니다.
        </p>
      </LegalSection>

      <LegalSection title="3. 삭제되는 데이터">
        <ul className={listClass}>
          <li>계정 정보: 이메일 주소, 비밀번호(암호화된 값), 닉네임</li>
          <li>반려동물 프로필 정보</li>
          <li>반려동물 사진(프로필 사진, 앨범 사진)</li>
          <li>진료 기록, 예방접종 기록, 체중·컨디션 기록</li>
        </ul>
        <p>삭제된 데이터는 복구할 수 없습니다.</p>
      </LegalSection>

      <LegalSection title="4. 보관되는 데이터와 보관 기간">
        <ul className={listClass}>
          <li>
            삭제 후 {APP_NAME}가 따로 보관하는 회원 데이터는 없습니다.
          </li>
          <li>
            서비스 제공 업체(Supabase, Vercel)의 시스템 백업·접속 기록에 남은
            정보는 해당 업체의 보관 주기에 따라 자동으로 삭제됩니다.
          </li>
          <li>
            법령에 따라 보관해야 하는 정보가 있는 경우 해당 법령이 정한 기간 동안만
            보관합니다.
          </li>
        </ul>
        <p>
          자세한 내용은{" "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
          을 확인해주세요.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
