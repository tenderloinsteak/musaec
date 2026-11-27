"""열린국회정보 (open.assembly.go.kr) Open API 연동 클라이언트."""

from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


ASSEMBLY_BASE = "https://open.assembly.go.kr/portal/openapi"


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


def call_assembly_api(
    service_id: str,
    params: dict[str, Any] | None = None,
    p_index: int = 1,
    p_size: int = 10,
) -> list[dict[str, Any]]:
    """Call an Open Assembly API endpoint and return the list of row dicts."""
    api_key = os.environ.get("ASSEMBLY_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("ASSEMBLY_API_KEY is not set in environment or .env")

    query: dict[str, Any] = {
        "KEY": api_key,
        "Type": "json",
        "pIndex": p_index,
        "pSize": p_size,
        **(params or {}),
    }
    url = f"{ASSEMBLY_BASE}/{service_id}?{urllib.parse.urlencode(query)}"
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    if "RESULT" in data:
        res = data["RESULT"]
        raise RuntimeError(f"API error {res.get('CODE')}: {res.get('MESSAGE')}")

    service_block = data.get(service_id)
    if not isinstance(service_block, list) or len(service_block) < 2:
        raise RuntimeError(f"Unexpected response structure for {service_id}: {data}")

    head = service_block[0].get("head", [])
    result = head[1].get("RESULT", {}) if len(head) > 1 else {}
    if result.get("CODE") != "INFO-000":
        raise RuntimeError(f"API error {result.get('CODE')}: {result.get('MESSAGE')}")

    return service_block[1].get("row", [])


def get_members(p_size: int = 5, **filters: Any) -> list[dict[str, Any]]:
    """역대/현직 국회의원 통합 인적사항 조회 (ALLNAMEMBER)."""
    return call_assembly_api("ALLNAMEMBER", params=filters, p_size=p_size)


def get_bills(age: str = "22", p_size: int = 5, **filters: Any) -> list[dict[str, Any]]:
    """국회의원 발의법률안 조회 (nzmimeepazxkubdpn)."""
    return call_assembly_api("nzmimeepazxkubdpn", params={"AGE": age, **filters}, p_size=p_size)


if __name__ == "__main__":
    load_env()

    print("1) 제22대 국회의원 인적사항 조회 (ALLNAMEMBER)...")
    members = get_members(p_size=5, GTELT_ERACO="제22대")
    for m in members:
        print(f"  - {m.get('NAAS_NM')} ({m.get('PLPT_NM')}) | {m.get('ELECD_NM')} | {m.get('CMIT_NM')}")

    print("\n2) 제22대 국회 발의법률안 조회 (nzmimeepazxkubdpn)...")
    bills = get_bills(age="22", p_size=5)
    for b in bills:
        print(f"  - [{b.get('PROPOSE_DT')}] {b.get('BILL_NAME')} (대표발의: {b.get('RST_PROPOSER')})")
