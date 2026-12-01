import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/app/components/LegalPage";
import {
  APP_NAME,
  CONTACT_EMAIL,
  OPERATOR_NAME,
  PRIVACY_OFFICER_NAME,
  POLICY_EFFECTIVE_DATE,
  SUPABASE_REGION_COUNTRY,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보처리방침 | petLog",
};

const listClass = "list-disc space-y-1 pl-5";
const tableCellClass = "border border-zinc-200 px-3 py-2 align-top";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="개인정보처리방침"
      description={
        <p>
          {OPERATOR_NAME}(이하 &quot;운영자&quot;)는 {APP_NAME} 서비스(이하
          &quot;서비스&quot;)를 이용하는 회원의 개인정보를 「개인정보 보호법」 등
          관련 법령에 따라 안전하게 처리하기 위해 다음과 같이 개인정보처리방침을
          정합니다.
        </p>
      }
    >
      <LegalSection title="1. 개인정보의 처리 목적">
        <ul className={listClass}>
          <li>회원 가입, 본인 확인, 로그인 유지 및 회원 관리</li>
          <li>반려동물 프로필·사진·진료·예방접종·체중 등 기록의 저장과 조회</li>
          <li>비밀번호 재설정 등 서비스 이용에 필요한 안내 메일 발송</li>
          <li>문의 응대, 부정 이용 방지 및 서비스 안정성 확보</li>
        </ul>
      </LegalSection>

      <LegalSection title="2. 처리하는 개인정보 항목">
        <ul className={listClass}>
          <li>
            회원 가입 시(필수): 이메일 주소, 비밀번호(암호화하여 저장하며
            운영자도 원문을 알 수 없음), 닉네임, 약관 동의 일시
          </li>
          <li>
            서비스 이용 중 회원이 직접 입력하는 정보: 반려동물 정보(이름, 종류,
            품종, 성별, 중성화 여부, 생년월일, 체중), 반려동물 사진(프로필·앨범),
            진료 기록(병원 이름, 방문 사유, 진단, 처치, 진료비, 메모), 예방접종
            기록, 체중·컨디션 기록
          </li>
          <li>
            자동으로 생성·수집되는 정보: 접속 기록(접속 일시, IP 주소, 브라우저
            정보), 로그인 유지를 위한 쿠키
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. 개인정보의 보유 및 이용 기간">
        <p>
          회원의 개인정보는 회원 탈퇴 시 지체 없이 삭제합니다. 회원탈퇴는 앱 안의
          &quot;계정 설정 → 회원탈퇴&quot;에서 바로 할 수 있으며, 탈퇴하면 계정
          정보와 반려동물 정보·사진·모든 기록이 즉시 삭제됩니다.
        </p>
        <p>
          다만 관계 법령에 따라 보관해야 하는 정보는 해당 법령이 정한 기간 동안만
          보관하며, 서비스 제공 업체(아래 5번)의 시스템 백업·로그에 남아 있는
          정보는 해당 업체의 보관 주기에 따라 자동으로 삭제됩니다.
        </p>
      </LegalSection>

      <LegalSection title="4. 개인정보의 제3자 제공">
        <p>
          운영자는 회원의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에
          특별한 규정이 있거나 수사기관이 법령에 정한 절차에 따라 요청하는
          경우에는 예외로 합니다.
        </p>
      </LegalSection>

      <LegalSection title="5. 개인정보 처리 위탁 및 국외 이전">
        <p>
          운영자는 서비스 제공을 위해 아래 해외 업체에 개인정보 처리를 맡기고
          있으며, 이에 따라 개인정보가 국외로 이전(국외 업체에 보관)됩니다.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead className="bg-zinc-50">
              <tr>
                <th className={tableCellClass}>이전받는 자</th>
                <th className={tableCellClass}>맡기는 업무</th>
                <th className={tableCellClass}>이전되는 항목</th>
                <th className={tableCellClass}>국가</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={tableCellClass}>
                  Supabase, Inc.
                  <br />
                  (supabase.com/privacy)
                </td>
                <td className={tableCellClass}>
                  회원 인증, 데이터베이스·사진 저장, 안내 메일 발송
                </td>
                <td className={tableCellClass}>2번의 모든 항목</td>
                <td className={tableCellClass}>{SUPABASE_REGION_COUNTRY}</td>
              </tr>
              <tr>
                <td className={tableCellClass}>
                  Vercel Inc.
                  <br />
                  (vercel.com/legal/privacy-policy)
                </td>
                <td className={tableCellClass}>웹사이트 운영(호스팅)</td>
                <td className={tableCellClass}>
                  접속 기록, 화면 표시를 위해 전달되는 정보
                </td>
                <td className={tableCellClass}>미국 등</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul className={listClass}>
          <li>
            이전 시기 및 방법: 서비스 이용 시 암호화된 네트워크(HTTPS)를 통해
            수시로 전송
          </li>
          <li>
            보유 및 이용 기간: 회원 탈퇴 시 또는 위탁 계약 종료 시까지
          </li>
          <li>
            국외 이전을 원하지 않으면 회원 가입을 하지 않거나 탈퇴할 수 있습니다.
            다만 위 업체 없이는 서비스를 제공할 수 없어 서비스 이용이
            불가능합니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="6. 이용자의 권리와 행사 방법">
        <ul className={listClass}>
          <li>
            회원은 언제든지 자신의 개인정보를 조회·수정할 수 있습니다. 반려동물
            정보와 기록은 앱 안에서 직접 수정·삭제할 수 있습니다.
          </li>
          <li>
            회원탈퇴(개인정보 삭제)는 앱 안의 &quot;계정 설정 → 회원탈퇴&quot;에서
            바로 할 수 있습니다. 로그인할 수 없는 경우{" "}
            <Link href="/account-deletion" className="underline">
              계정 삭제 요청 안내
            </Link>
            를 참고해주세요.
          </li>
          <li>
            그 밖의 열람·정정·삭제·처리정지 요청은 아래 개인정보 보호책임자
            이메일로 요청할 수 있으며, 운영자는 지체 없이 조치합니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="7. 개인정보의 파기 절차 및 방법">
        <p>
          보유 기간이 끝나거나 처리 목적이 달성된 개인정보는 지체 없이
          파기합니다. 전자적 파일 형태의 정보(데이터베이스 기록, 사진 파일)는
          복구할 수 없는 방법으로 삭제합니다. 종이 문서로 된 개인정보는 보관하지
          않습니다.
        </p>
      </LegalSection>

      <LegalSection title="8. 개인정보의 안전성 확보 조치">
        <ul className={listClass}>
          <li>비밀번호는 암호화하여 저장합니다.</li>
          <li>모든 통신은 암호화(HTTPS)하여 전송합니다.</li>
          <li>
            데이터베이스 접근 권한을 제한하여 회원 본인의 정보만 조회할 수 있도록
            합니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="9. 쿠키의 사용">
        <p>
          서비스는 로그인 상태를 유지하기 위한 쿠키만 사용하며, 광고·추적
          목적의 쿠키는 사용하지 않습니다. 브라우저 설정에서 쿠키를 거부할 수
          있으나, 이 경우 로그인이 필요한 기능을 이용할 수 없습니다.
        </p>
      </LegalSection>

      <LegalSection title="10. 만 14세 미만 아동의 개인정보">
        <p>
          서비스는 만 14세 미만 아동의 회원 가입을 받지 않습니다. 만 14세 미만
          아동의 정보가 수집된 사실을 알게 되면 지체 없이 삭제합니다.
        </p>
      </LegalSection>

      <LegalSection title="11. 개인정보 보호책임자">
        <ul className={listClass}>
          <li>이름: {PRIVACY_OFFICER_NAME}</li>
          <li>이메일: {CONTACT_EMAIL}</li>
        </ul>
        <p>
          개인정보 관련 문의, 불만 처리, 피해 구제 등은 위 이메일로 연락해주세요.
        </p>
      </LegalSection>

      <LegalSection title="12. 권익 침해 구제 방법">
        <p>
          개인정보 침해에 대한 신고나 상담이 필요한 경우 아래 기관에 문의할 수
          있습니다.
        </p>
        <ul className={listClass}>
          <li>개인정보침해신고센터: privacy.kisa.or.kr / 국번 없이 118</li>
          <li>개인정보분쟁조정위원회: www.kopico.go.kr / 1833-6972</li>
          <li>대검찰청 사이버수사과: www.spo.go.kr / 국번 없이 1301</li>
          <li>경찰청 사이버수사국: ecrm.police.go.kr / 국번 없이 182</li>
        </ul>
      </LegalSection>

      <LegalSection title="13. 개인정보처리방침의 변경">
        <p>
          이 개인정보처리방침은 {POLICY_EFFECTIVE_DATE}부터 적용됩니다. 내용이
          바뀌는 경우 시행 7일 전부터 서비스 화면을 통해 알려드립니다.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
