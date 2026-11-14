import Link from "next/link";
import { DeleteButton } from "@/app/components/form";
import { requireUser } from "@/lib/auth";
import { getPetOrNotFound, getRecordOrNotFound } from "@/lib/pets";
import { backLinkClass, primaryButtonClass } from "@/lib/ui";
import { deleteHospitalRecord } from "../actions";
import { HOSPITAL_COLUMNS } from "../columns";
import type { HospitalRecordRow } from "../HospitalForm";

type HospitalRecordPageProps = {
  params: Promise<{ id: string; recordId: string }>;
};

export default async function HospitalRecordPage({
  params,
}: HospitalRecordPageProps) {
  const { id, recordId } = await params;
  const { supabase } = await requireUser();

  const pet = await getPetOrNotFound(supabase, id);
  const record = await getRecordOrNotFound<HospitalRecordRow>(
    supabase,
    "hospital_records",
    HOSPITAL_COLUMNS,
    pet.id,
    recordId
  );

  const rows = [
    { label: "진료일", value: record.visit_date },
    { label: "방문 사유", value: record.reason },
    { label: "진단", value: record.diagnosis },
    { label: "처치 / 처방", value: record.treatment },
    {
      label: "진료비",
      value:
        record.cost !== null ? `${record.cost.toLocaleString("ko-KR")}원` : null,
    },
    { label: "다음 진료 예정일", value: record.next_visit_date },
    { label: "메모", value: record.memo },
  ];

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-xl px-6 py-12">
        <div className="flex items-center justify-between">
          <Link href={`/pets/${pet.id}/hospital`} className={backLinkClass}>
            ← 진료 기록
          </Link>

          <Link
            href={`/pets/${pet.id}/hospital/${record.id}/edit`}
            className={primaryButtonClass}
          >
            수정
          </Link>
        </div>

        <h1 className="mt-6 text-3xl font-bold text-zinc-900">
          {record.hospital_name}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">{pet.name}</p>

        <dl className="mt-8 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 px-5">
          {rows.map((row) => (
            <div key={row.label} className="flex gap-4 py-4">
              <dt className="w-28 shrink-0 text-sm text-zinc-500">
                {row.label}
              </dt>
              <dd className="whitespace-pre-wrap break-words text-sm font-medium text-zinc-900">
                {row.value ?? <span className="text-zinc-400">-</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10">
          <DeleteButton
            action={deleteHospitalRecord.bind(null, pet.id, record.id)}
            label="진료 기록 삭제"
            confirmMessage="이 진료 기록을 삭제하시겠습니까?"
          />
        </div>
      </section>
    </main>
  );
}
