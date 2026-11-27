"""중앙선거관리위원회(NEC) 공공데이터포털 Open API 연동 클라이언트."""

from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


COMMON_CODE_BASE = "https://apis.data.go.kr/9760000/CommonCodeService"
CANDIDATE_BASE = "https://apis.data.go.kr/9760000/PofelcddInfoInqireService"


def load_env(env_path: Path | None = None) -> None:
    """Load key=value pairs from .env into os.environ if not already set."""
    path = env_path or Path(__file__).resolve().parent / ".env"
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def call_nec_api(base_url: str, operation: str, params: dict[str, Any]) -> dict[str, Any]:
    """Call a NEC Open API endpoint and return parsed JSON response."""
    api_key = os.environ.get("DATA_GO_KR_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("DATA_GO_KR_API_KEY is not set in environment or .env")

    query = {
        "serviceKey": api_key,
        "resultType": "json",
        "pageNo": 1,
        "numOfRows": 10,
        **params,
    }
    url = f"{base_url}/{operation}?{urllib.parse.urlencode(query)}"
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        body = resp.read().decode("utf-8")
    return json.loads(body)


def get_election_codes(num_of_rows: int = 10) -> dict[str, Any]:
    """선거코드 목록 조회 (getCommonSgCodeList)."""
    return call_nec_api(COMMON_CODE_BASE, "getCommonSgCodeList", {"numOfRows": num_of_rows})


def get_party_codes(sg_id: str, num_of_rows: int = 20) -> dict[str, Any]:
    """특정 선거의 정당코드 목록 조회 (getCommonPartyCodeList)."""
    return call_nec_api(
        COMMON_CODE_BASE,
        "getCommonPartyCodeList",
        {"sgId": sg_id, "numOfRows": num_of_rows},
    )


def get_candidates(sg_id: str, sg_typecode: str, num_of_rows: int = 10) -> dict[str, Any]:
    """특정 선거의 후보자 목록 조회 (getPofelcddRegistSttusInfoInqire)."""
    return call_nec_api(
        CANDIDATE_BASE,
        "getPofelcddRegistSttusInfoInqire",
        {"sgId": sg_id, "sgTypecode": sg_typecode, "numOfRows": num_of_rows},
    )


def extract_items(payload: dict[str, Any]) -> list[dict[str, Any]]:
    """Extract item list from standard data.go.kr NEC JSON response."""
    response = payload.get("response", {})
    header = response.get("header", {})
    if header.get("resultCode") != "INFO-00":
        raise RuntimeError(f"API error {header.get('resultCode')}: {header.get('resultMsg')}")
    items = response.get("body", {}).get("items", {}).get("item", [])
    if isinstance(items, dict):
        return [items]
    return items


if __name__ == "__main__":
    load_env()

    print("1) 최근 선거코드 조회 (getCommonSgCodeList)...")
    sg_payload = get_election_codes(num_of_rows=5)
    elections = extract_items(sg_payload)
    for e in elections:
        print(f"  - sgId={e.get('sgId')} | type={e.get('sgTypecode')} | name={e.get('sgName')} | date={e.get('sgVotedate')}")

    if elections:
        target = next((e for e in elections if e.get("sgTypecode") in ("1", "2")), elections[0])
        sg_id = target["sgId"]
        sg_type = target["sgTypecode"]

        print(f"\n2) 정당코드 조회 (sgId={sg_id})...")
        parties = extract_items(get_party_codes(sg_id=sg_id, num_of_rows=5))
        for p in parties:
            print(f"  - jdName={p.get('jdName')} (order={p.get('pOrder')})")

        print(f"\n3) 후보자 조회 (sgId={sg_id}, sgTypecode={sg_type})...")
        candidates = extract_items(get_candidates(sg_id=sg_id, sg_typecode=sg_type, num_of_rows=5))
        for c in candidates:
            print(f"  - 기호 {c.get('giho')} | {c.get('name')} ({c.get('jdName')}) | {c.get('sggName')} | {c.get('job')}")
