"""Fetch and append national party-support polls published by NESDC."""

from __future__ import annotations

import json
import re
import tempfile
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src/data/nationalPartyPolls.json"
NOTICE_LIST_URL = "https://www.nesdc.go.kr/portal/bbs/B0000025/list.do?menuNo=200500"
REGISTRY_BASE_URL = "https://www.nesdc.go.kr/portal/bbs/B0000005/list.do?menuNo=200467"
USER_AGENT = "MUSAEC public polling archive/1.0"


class AnchorParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.anchors: list[tuple[str, str]] = []
        self.href: str | None = None
        self.text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "a":
            self.href = dict(attrs).get("href")
            self.text = []

    def handle_data(self, data: str) -> None:
        if self.href:
            self.text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self.href:
            self.anchors.append((self.href, " ".join(" ".join(self.text).split())))
            self.href = None
            self.text = []


def fetch(url: str) -> tuple[bytes, str]:
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=30) as response:
        return response.read(), response.headers.get("Content-Type", "")


def text_page(url: str) -> str:
    body, _ = fetch(url)
    return body.decode("utf-8", errors="replace")


def latest_weekly_workbook() -> tuple[bytes, str, str]:
    listing = text_page(NOTICE_LIST_URL)
    parser = AnchorParser()
    parser.feed(listing)
    notice_path = next((href for href, label in parser.anchors
                        if "/B0000025/view.do" in href and "nttId=" in href), None)
    if not notice_path:
        raise RuntimeError("Could not find the latest weekly polling notice")

    notice_id = re.search(r"nttId=(\d+)", notice_path)
    if not notice_id:
        raise RuntimeError("Could not identify the latest weekly notice")
    notice_url = "https://www.nesdc.go.kr/portal/bbs/B0000025/view.do?" \
        f"nttId={notice_id.group(1)}&menuNo=200500"
    detail = text_page(notice_url)
    files = AnchorParser()
    files.feed(detail)
    workbook_path = next((href for href, label in files.anchors
                          if "FileDown.do" in href and label.lower().endswith(".xlsx")), None)
    if not workbook_path:
        raise RuntimeError("The latest weekly notice has no cumulative XLSX file")

    workbook_url = urljoin(NOTICE_LIST_URL, workbook_path)
    body, content_type = fetch(workbook_url)
    if not body.startswith(b"PK"):
        raise RuntimeError(f"Expected an XLSX archive, received {content_type or 'unknown content'}")
    return body, notice_url, workbook_url


def survey_date(raw: str) -> str | None:
    match = re.search(r"(?<!\d)(\d{2}|\d{4})\.(\d{1,2})\.(\d{1,2})", raw)
    if not match:
        return None
    year, month, day = map(int, match.groups())
    if year < 100:
        year += 2000
    return f"{year:04d}-{month:02d}-{day:02d}"


def load_records(workbook_bytes: bytes) -> list[dict[str, object]]:
    with tempfile.NamedTemporaryFile(suffix=".xlsx") as temporary:
        temporary.write(workbook_bytes)
        temporary.flush()
        workbook = load_workbook(temporary.name, data_only=True, read_only=True)

    records: dict[str, dict[str, object]] = {}
    for sheet in workbook.worksheets:
        rows = sheet.iter_rows(values_only=True)
        headers = next(rows, ())
        party_headers = next(rows, ())
        party_columns = {
            str(value).replace("\n", " ").strip(): index
            for index, value in enumerate(party_headers)
            if index >= 10 and value and str(value).strip()
        }
        if not party_columns:
            party_columns = {
                str(value).replace("\n", " ").strip(): index
                for index, value in enumerate(headers)
                if index >= 10 and value and str(value).strip()
            }

        for row in rows:
            if not row or not isinstance(row[0], (int, float)):
                continue
            registration_number = str(int(row[0]))
            support = {
                party: float(row[index])
                for party, index in party_columns.items()
                if index < len(row) and isinstance(row[index], (int, float))
            }
            if not support:
                continue
            date_label = str(row[3] or "").replace("\n", " ").strip()
            records[registration_number] = {
                "id": registration_number,
                "pollster": str(row[1] or "").replace("\n", " ").strip(),
                "sponsor": str(row[2] or "").replace("\n", " ").strip(),
                "surveyDate": survey_date(date_label),
                "surveyDateLabel": date_label,
                "method": str(row[4] or "").replace("\n", " ").strip(),
                "sampleFrame": str(row[5] or "").replace("\n", " ").strip(),
                "sampleSize": int(row[6]) if isinstance(row[6], (int, float)) else None,
                "contactRate": float(row[7]) if isinstance(row[7], (int, float)) else None,
                "responseRate": float(row[8]) if isinstance(row[8], (int, float)) else None,
                "margin": str(row[9] or "").strip(),
                "partySupport": support,
                "sourceUrl": REGISTRY_BASE_URL,
            }

    return sorted(records.values(), key=lambda item: (str(item["surveyDate"] or ""), int(str(item["id"]))))


def main() -> None:
    workbook_bytes, notice_url, _workbook_url = latest_weekly_workbook()
    incoming = load_records(workbook_bytes)
    if not incoming:
        raise RuntimeError("The cumulative workbook contained no party-support poll rows")

    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    old_records = {str(item["id"]): item for item in previous.get("polls", [])}
    merged = dict(old_records)
    merged.update({str(item["id"]): item for item in incoming})
    polls = sorted(merged.values(), key=lambda item: (str(item["surveyDate"] or ""), int(str(item["id"]))))
    changed = merged != old_records or previous.get("latestNoticeUrl") != notice_url
    if not changed:
        print(f"No new or revised polling records; {len(polls)} polls remain stored")
        return
    snapshot = {
        "source": "중앙선거여론조사심의위원회 전국단위 선거여론조사결과 주요 데이터",
        "sourceUrl": REGISTRY_BASE_URL,
        "latestNoticeUrl": notice_url,
        "collectedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "pollCount": len(polls),
        "partyNames": sorted({party for item in polls for party in item["partySupport"]}),
        "polls": polls,
    }
    OUTPUT.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Collected {len(incoming)} source rows; stored {len(polls)} unique polls")


if __name__ == "__main__":
    main()
