import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/app/components/LegalPage";
import {
  APP_NAME,
  CONTACT_EMAIL,
  OPERATOR_NAME,
  POLICY_EFFECTIVE_DATE,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "이용약관 | petLog",
};

const listClass = "list-disc space-y-1 pl-5";

export default function TermsPage() {
  return (
    <LegalPage title="이용약관">
      <LegalSection title="제1조 (목적)">
        <p>
          이 약관은 {OPERATOR_NAME}(이하 &quot;운영자&quot;)가 제공하는 {APP_NAME}{" "}
          서비스(이하 &quot;서비스&quot;)의 이용 조건과 절차, 운영자와 회원의
          권리·의무를 정하는 것을 목적으로 합니다.
        </p>
      </LegalSection>

      <LegalSection title="제2조 (정의)">
        <ul className={listClass}>
          <li>
            &quot;서비스&quot;란 반려동물의 프로필, 사진, 진료·예방접종·체중 등
            기록을 저장하고 관리할 수 있도록 운영자가 제공하는 웹·앱 서비스를
            말합니다.
          </li>
          <li>
            &quot;회원&quot;이란 이 약관에 동의하고 가입하여 서비스를 이용하는
            사람을 말합니다.
          </li>
          <li>
            &quot;게시물&quot;이란 회원이 서비스에 올린 사진, 글, 기록 등을
            말합니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="제3조 (약관의 효력과 변경)">
        <p>
          이 약관은 서비스 화면에 게시하여 효력이 생깁니다. 운영자는 관련 법령을
          위반하지 않는 범위에서 약관을 바꿀 수 있으며, 바꿀 때는 시행 7일
          전(회원에게 불리한 변경은 30일 전)부터 서비스 화면에 알립니다. 바뀐
          약관에 동의하지 않는 회원은 탈퇴할 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="제4조 (회원 가입)">
        <ul className={listClass}>
          <li>
            회원 가입은 이 약관과{" "}
            <Link href="/privacy" className="underline">
              개인정보처리방침
            </Link>
            에 동의하고 가입 신청을 하면 이루어집니다.
          </li>
          <li>만 14세 미만은 회원으로 가입할 수 없습니다.</li>
          <li>
            다른 사람의 정보를 도용하거나 거짓 정보로 가입한 경우 운영자는 가입을
            거절하거나 이용을 제한할 수 있습니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="제5조 (서비스의 제공과 변경)">
        <ul className={listClass}>
          <li>서비스는 무료로 제공됩니다.</li>
          <li>
            운영자는 서비스의 내용을 바꾸거나 점검·장애 등으로 서비스를 일시
            중단할 수 있으며, 가능한 경우 미리 알립니다.
          </li>
          <li>
            서비스를 종료하는 경우 최소 30일 전에 알리고, 회원이 자신의 기록을
            확인할 수 있는 기간을 드립니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="제6조 (회원의 의무)">
        <p>회원은 다음 행위를 해서는 안 됩니다.</p>
        <ul className={listClass}>
          <li>다른 사람의 계정이나 개인정보를 도용하는 행위</li>
          <li>
            법령에 어긋나거나 다른 사람의 권리(저작권, 초상권 등)를 침해하는
            사진·글을 올리는 행위
          </li>
          <li>서비스의 정상적인 운영을 방해하는 행위</li>
        </ul>
        <p>
          회원은 자신의 비밀번호를 안전하게 관리해야 하며, 비밀번호 관리 소홀로
          생긴 문제의 책임은 회원에게 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="제7조 (게시물의 권리와 관리)">
        <ul className={listClass}>
          <li>회원이 올린 게시물의 권리는 회원에게 있습니다.</li>
          <li>
            운영자는 게시물을 서비스 제공(저장, 화면 표시) 목적으로만 사용하며,
            회원의 동의 없이 다른 목적으로 사용하거나 공개하지 않습니다.
          </li>
          <li>
            법령에 어긋나는 게시물은 운영자가 삭제하거나 이용을 제한할 수
            있습니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="제8조 (회원 탈퇴)">
        <p>
          회원은 언제든지 앱 안의 &quot;계정 설정 → 회원탈퇴&quot;에서 탈퇴할 수
          있습니다. 탈퇴하면 계정과 반려동물 정보·사진·모든 기록이 즉시 삭제되며
          복구할 수 없습니다.
        </p>
      </LegalSection>

      <LegalSection title="제9조 (책임의 제한)">
        <ul className={listClass}>
          <li>
            서비스에 기록하는 진료·예방접종·건강 정보는 회원이 직접 입력한 참고용
            기록이며, 수의사의 진단이나 의학적 조언을 대신하지 않습니다.
          </li>
          <li>
            운영자는 천재지변, 회원의 잘못, 운영자가 통제할 수 없는 외부 서비스
            장애 등으로 생긴 손해에 대해서는 고의 또는 중대한 과실이 없는 한
            책임을 지지 않습니다.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="제10조 (분쟁 해결)">
        <p>
          서비스 이용과 관련한 분쟁은 대한민국 법을 따르며, 분쟁이 생기면
          운영자와 회원은 성실히 협의합니다. 문의: {CONTACT_EMAIL}
        </p>
      </LegalSection>

      <LegalSection title="부칙">
        <p>이 약관은 {POLICY_EFFECTIVE_DATE}부터 적용됩니다.</p>
      </LegalSection>
    </LegalPage>
  );
}
