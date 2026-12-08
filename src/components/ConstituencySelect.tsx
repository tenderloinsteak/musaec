"use client";

import { candidateProvinces, constituencyAreaSourceUrl, constituencyAreas } from "@/data/candidates";
import type { OptionalProfile } from "@/types/musaec";
import "./constituency-select.css";

const sortKorean = (a: string, b: string) => a.localeCompare(b, "ko");

export function ConstituencySelect({ profile, setProfile }: {
  profile: OptionalProfile;
  setProfile: (profile: OptionalProfile) => void;
}) {
  const province = profile.constituencyProvince ?? "";
  const area = profile.constituencyArea ?? "";
  const areas = constituencyAreas[province] ?? {};
  const areaNames = Object.keys(areas).sort(sortKorean);
  // Sejong has no separate city, county or district to pick.
  const hasSeparateArea = areaNames.length !== 1 || areaNames[0] !== province;
  const districts = areas[area] ?? [];
  const selectedDistrict = profile.constituency?.split(" · ")[1] ?? "";
  const [query, setQuery] = useState("");
  const matchingDistricts = useMemo(() => Object.entries(areas).flatMap(([areaName, names]) => names
    .filter(name => !query.trim() || name.toLocaleLowerCase("ko").includes(query.trim().toLocaleLowerCase("ko")) || areaName.toLocaleLowerCase("ko").includes(query.trim().toLocaleLowerCase("ko")))
    .map(name => ({ areaName, name }))), [areas, query]);

  function selectProvince(value: string) {
    const nextAreas = Object.keys(constituencyAreas[value] ?? {});
    setProfile({
      ...profile,
      constituencyProvince: value || undefined,
      constituencyArea: nextAreas.length === 1 && nextAreas[0] === value ? value : undefined,
      constituency: undefined,
    });
  }

  function selectArea(value: string) {
    const nextDistricts = areas[value] ?? [];
    setProfile({
      ...profile,
      constituencyArea: value || undefined,
      constituency: nextDistricts.length === 1 ? `${province} · ${nextDistricts[0]}` : undefined,
    });
  }

  return <fieldset className="constituency-picker" aria-describedby="constituency-note">
    <legend>국회의원 선거구 <span>선택 사항</span></legend>
    <div className="constituency-fields">
      <div>
        <label className="select-label" htmlFor="constituency-province">시·도</label>
        <select id="constituency-province" aria-label="시·도" value={province} onChange={event => selectProvince(event.target.value)}>
          <option value="">시·도 선택</option>
          {candidateProvinces.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>
      {hasSeparateArea && <div>
        <label className="select-label" htmlFor="constituency-search">지역구 검색</label>
        <input id="constituency-search" aria-label="국회의원 지역구 검색" value={query} onChange={event => setQuery(event.target.value)} placeholder="지역구 검색 (예: 강남구)" />
        <p role="status" aria-live="polite">검색 결과 {matchingDistricts.length}건</p>
        {query.trim() && <div className="constituency-search-results" aria-label="검색 지역구">
          {matchingDistricts.slice(0, 5).map(({ areaName, name }) => <button key={name} type="button" onClick={() => { setProfile({ ...profile, constituencyArea: areaName, constituency: `${province} · ${name}` }); setQuery(""); }}>{name}</button>)}
        </div>}
        <label className="select-label" htmlFor="constituency-area">시·군·구</label>
        <select id="constituency-area" aria-label="시·군·구" value={area} disabled={!province} onChange={event => selectArea(event.target.value)}>
          <option value="">{province ? "시·군·구 선택" : "시·도를 먼저 선택"}</option>
          {areaNames.filter(name => name.toLocaleLowerCase("ko").includes(query.trim().toLocaleLowerCase("ko"))).map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>}
    </div>
    {districts.length > 1 && <div className="constituency-district">
      <label className="select-label" htmlFor="constituency">선거구</label>
      <select id="constituency" aria-label="국회의원 선거구" value={selectedDistrict} onChange={event => {
        const district = event.target.value;
        setProfile({ ...profile, constituency: district ? `${province} · ${district}` : undefined });
      }}>
        <option value="">선거구 선택</option>
        {districts.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </div>}
    <output className="constituency-selection" aria-live="polite">
      {selectedDistrict ? `선택 완료 · ${province} ${selectedDistrict}` : districts.length === 1 ? `선택 완료 · ${province} ${districts[0]}` : ""}
    </output>
    <p id="constituency-note" className="fine">2024년 제22대 총선 기준이에요. <a href={constituencyAreaSourceUrl} target="_blank" rel="noopener noreferrer">읍·면·동별 선거구 확인 (새 창)</a></p>
  </fieldset>;
}
import { useMemo, useState } from "react";
