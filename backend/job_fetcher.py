import re
import requests
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

# LinkedIn has changed its job-description container class multiple times
# over the years, and shows different markup depending on how the page was
# reached. We try several known selectors in order and use whichever hits.
DESCRIPTION_SELECTORS = [
    ("div", {"class": "show-more-less-html__markup"}),
    ("div", {"class": "description__text"}),
    ("section", {"class": "description"}),
    ("div", {"class": "jobs-description__content"}),
    ("div", {"class": "jobs-box__html-content"}),
]


def _looks_like_login_wall(html: str) -> bool:
    markers = ["authwall", "Join LinkedIn", "Sign in to see who"]
    return any(marker in html for marker in markers)


def _extract_text(html: str) -> str | None:
    if _looks_like_login_wall(html):
        return None
    soup = BeautifulSoup(html, "html.parser")
    for tag, attrs in DESCRIPTION_SELECTORS:
        node = soup.find(tag, attrs)
        if node:
            text = node.get_text(separator="\n", strip=True)
            if text:
                return text
    return None


def _extract_job_id(url: str) -> str | None:
    """
    Pulls the numeric job ID out of a LinkedIn job URL, e.g.
    https://www.linkedin.com/jobs/view/software-engineer-at-acme-1234567890
    -> "1234567890"
    """
    match = re.search(r"(\d{8,})", url)
    return match.group(1) if match else None


def fetch_job_description(url: str) -> str | None:
    """
    Best-effort fetch of a public LinkedIn job posting's description text.
    Returns None (never raises) if the page can't be reached, is behind a
    login wall, or its markup doesn't match any known selector — LinkedIn's
    anti-scraping measures mean this will not always succeed, even for a
    valid public job URL.

    Strategy: try LinkedIn's lighter "guest" job-detail endpoint first (it's
    a smaller, less protected surface than the full rendered page), and fall
    back to scraping the regular job page if that doesn't work.
    """
    job_id = _extract_job_id(url)
    if job_id:
        guest_url = f"https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/{job_id}"
        try:
            response = requests.get(guest_url, headers=HEADERS, timeout=8)
            print(f"[job_fetcher] guest API status: {response.status_code}")
            if response.ok:
                text = _extract_text(response.text)
                if text:
                    return text
                print("[job_fetcher] guest API returned OK but no selector matched / login wall detected.")
        except requests.RequestException as e:
            print(f"[job_fetcher] guest API request failed: {e}")
    else:
        print("[job_fetcher] Could not extract a numeric job ID from the URL.")

    # Fallback: scrape the full rendered job page.
    try:
        response = requests.get(url, headers=HEADERS, timeout=8)
        response.raise_for_status()
        print(f"[job_fetcher] full page status: {response.status_code}")
    except requests.RequestException as e:
        print(f"[job_fetcher] full page request failed: {e}")
        return None

    return _extract_text(response.text)
