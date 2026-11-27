"use client";

import { ExternalLink, Scale, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { assemblySource, pledgeSource } from "@/data/publicEntities";
import type { publicStatus } from "@/data/publicEntities";
import { polls } from "@/data/polls";

export function NeutralityModal({ open, onClose, initialStatus }: { open: boolean; onClose: () => void; initialStatus: ReturnType<typeof publicStatus> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState(initialStatus);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!open) {
      if (element.open) element.close();
      return;
    }
    if (!element.open) element.showModal();
    const request = new AbortController();
    fetch("/api/public-status", { signal: request.signal }).then(response => response.ok ? response.json() : null)
      .then(value => { if (value && !request.signal.aborted) setStatus(value); }).catch(() => {});
    return () => request.abort();
  }, [open]);
  const synced = status.syncedAt ? Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }).format(new Date(status.syncedAt)) : null;
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="neutral-heading">
    <div className="modal-heading"><div><Scale size={22} /><h2 id="neutral-heading">중립 기준</h2></div><button type="button" className="button quiet icon-button" aria-label="중립 기준 닫기" onClick={() => dialog.current?.close()}><X size={23} /></button></div>
    <ol className="neutral-rules">
      <li><strong>이름 가리기</strong><span>선택하는 동안 정당·의원 이름을 가려요.</span></li>
      <li><strong>찬반에 같은 자리 주기</strong><span>찬성 기대와 반대 우려를 한 문장씩 보여줘요.</span></li>
      <li><strong>근거가 있는 항목만 비교하기</strong><span>실제 표결과 공약의 관련성을 검토하고, 비교한 건수와 원문을 함께 보여줘요.</span></li>
      <li><strong>내 응답은 내 기기에</strong><span>설문과 카드 선택은 이 화면에만 남으며 서버에 보내지 않아요.</span></li>
    </ol>
    <div className="provenance">
      <h3>공개 데이터 출처</h3>
      <p>의원 {status.assemblyMemberCount}명 · 표결 기록 {status.assemblyVoteMemberCount}명</p>
      <p>비교용 공식 공약 {status.reviewedPledgeCount}개 · 선관위 API 수집 {status.necPledgeCount}건</p>
      <p>{synced ? `스냅샷 동기화 ${synced} (한국시간)` : "내장 공개 자료 사용 중"}</p>
      <div><a href={assemblySource} target="_blank" rel="noreferrer">열린국회정보 <ExternalLink size={14} /></a>
        <a href={pledgeSource} target="_blank" rel="noreferrer">중앙선관위 정책공약마당 <ExternalLink size={14} /></a>
        <a href={polls[0].url} target="_blank" rel="noreferrer">한국갤럽 공개 교차표 <ExternalLink size={14} /></a></div>
    </div>
  </dialog>;
}
