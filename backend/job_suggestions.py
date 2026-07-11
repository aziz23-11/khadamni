import requests
from bs4 import BeautifulSoup

HIMALAYAS_SEARCH_URL = "https://himalayas.app/jobs/api/search"

# Himalayas is a remote-only job board with a free, no-auth public API.
# Usage terms require crediting Himalayas as the data source wherever these
# listings are displayed (see the attribution note in ProfilePage.jsx).


def _strip_html(html: str) -> str:
    if not html:
        return ""
    return BeautifulSoup(html, "html.parser").get_text(separator=" ", strip=True)


def _normalize(job: dict) -> dict:
    restrictions = job.get("locationRestrictions") or []
    location_label = ", ".join(restrictions) if restrictions else "Worldwide"

    return {
        "title": job.get("title") or "Untitled role",
        "company_name": job.get("companyName"),
        "location": location_label,
        "remote": True,
        "url": job.get("applicationLink") or job.get("guid") or "",
        "tags": (job.get("categories") or [])[:5],
        "description_text": _strip_html(job.get("description") or job.get("excerpt", "")),
        "guid": job.get("guid"),
    }


def fetch_himalayas_jobs(country: str = "Tunisia", limit: int = 40) -> list[dict]:
    """
    Fetches remote job postings open to candidates based in `country` from
    Himalayas' free, no-auth public API — both jobs explicitly listing that
    country, and "worldwide" jobs with no location restriction at all (which
    are open to candidates anywhere, Tunisia included).
    Returns [] on any failure — this is a best-effort convenience feature,
    so a fetch failure should degrade gracefully rather than break the page.
    """
    seen_guids = set()
    jobs: list[dict] = []

    queries = [
        {"country": country},
        {"worldwide": "true"},
    ]

    try:
        for params in queries:
            response = requests.get(HIMALAYAS_SEARCH_URL, params=params, timeout=10)
            response.raise_for_status()
            payload = response.json()
            for raw_job in payload.get("jobs", []):
                guid = raw_job.get("guid")
                if guid and guid in seen_guids:
                    continue
                if guid:
                    seen_guids.add(guid)
                jobs.append(_normalize(raw_job))
                if len(jobs) >= limit:
                    return jobs
    except (requests.RequestException, ValueError) as e:
        print(f"[job_suggestions] Himalayas fetch failed: {e}")
        return []

    return jobs
