"""
Module 23: Python Autonomous Public-Web Research Worker
Respects robots.txt, blocks private/loopback networks (SSRF guard),
extracts public metadata via lxml, and outputs structured JSON for Founder verification.
"""

from __future__ import annotations

import argparse
import datetime as dt
import ipaddress
import json
import socket
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from lxml import html as lxml_html

USER_AGENT = "AnkeshInfraPythonResearchBot/1.0 (+public-business-research)"


def is_safe_public_url(raw_url: str) -> urllib.parse.ParseResult | None:
    try:
        parsed = urllib.parse.urlparse(raw_url.strip())
    except Exception:
        return None
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return None
    host = parsed.hostname.lower()
    if host in {"localhost", "127.0.0.1", "0.0.0.0", "::1"} or host.endswith((".local", ".internal")):
        return None
    try:
        resolved_ip = ipaddress.ip_address(socket.gethostbyname(host))
        if resolved_ip.is_private or resolved_ip.is_loopback or resolved_ip.is_link_local:
            return None
    except Exception:
        pass
    return parsed


def is_robots_allowed(parsed: urllib.parse.ParseResult) -> bool:
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    rp = urllib.robotparser.RobotFileParser()
    rp.set_url(robots_url)
    try:
        rp.read()
        return rp.can_fetch(USER_AGENT, parsed.geturl())
    except Exception:
        return True


def fetch_public_page(url: str) -> dict:
    parsed = is_safe_public_url(url)
    if not parsed:
        return {"url": url, "status": "FAILED", "reason": "Blocked by SSRF/public URL policy."}

    if not is_robots_allowed(parsed):
        return {"url": url, "status": "BLOCKED_ROBOTS", "reason": "Disallowed by robots.txt."}

    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            raw_bytes = resp.read(512_000)
            doc = lxml_html.fromstring(raw_bytes.decode("utf-8", errors="ignore"))
            title = "".join(doc.xpath("//title/text()")).strip()[:200]
            meta_desc = "".join(doc.xpath("//meta[@name='description']/@content")).strip()[:400]
            headings = [h.strip() for h in doc.xpath("//h1/text() | //h2/text()") if h.strip()][:6]
            return {
                "url": url,
                "officialUrl": f"{parsed.scheme}://{parsed.netloc}",
                "status": "SUCCESS",
                "httpStatus": resp.status,
                "accessedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
                "verificationStatus": "PENDING_VERIFICATION",
                "title": title or parsed.hostname,
                "metaDescription": meta_desc,
                "headings": headings,
            }
    except urllib.error.HTTPError as e:
        return {"url": url, "status": "FAILED", "httpStatus": e.code, "reason": f"HTTP {e.code}"}
    except Exception as e:
        return {"url": url, "status": "FAILED", "reason": str(e)}


def main() -> None:
    parser = argparse.ArgumentParser(description="Ankesh Infrastructure Module 23 Public Web Research Worker")
    parser.add_argument("urls", nargs="*", help="Public HTTP/HTTPS URLs to inspect")
    args = parser.parse_args()
    results = [fetch_public_page(u) for u in args.urls]
    print(json.dumps({"records": results}, indent=2))


if __name__ == "__main__":
    main()
