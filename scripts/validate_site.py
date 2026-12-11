#!/usr/bin/env python3
"""Fast pre-deploy integrity checks for Crypto Faucet Guide."""
import json
from datetime import date
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlparse

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
BASE = "https://cryptofaucet-guide.hadadd0680.workers.dev"

def fail(message):
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)

sites_path = PUBLIC / "sites.json"
sites = json.loads(sites_path.read_text(encoding="utf-8"))
if len(sites) != 20:
    fail(f"Expected 20 directory entries, found {len(sites)}")

slugs = [s.get("slug", "") for s in sites]
ids = [s.get("id") for s in sites]
if len(set(slugs)) != len(slugs) or len(set(ids)) != len(ids):
    fail("Duplicate service slug or ID found")

home = (PUBLIC / "index.html").read_text(encoding="utf-8")
home_jsonld = [json.loads(block) for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', home, re.S)]
item_lists = [item for item in home_jsonld if item.get("@type") == "ItemList"]
if len(item_lists) != 1 or item_lists[0].get("numberOfItems") != 20:
    fail("Homepage must expose one ItemList structured data block with 20 entries")
listed_urls = {entry.get("item", {}).get("url") for entry in item_lists[0].get("itemListElement", [])}
expected_service_urls = {f"{BASE}/sites/{slug}/" for slug in slugs}
if listed_urls != expected_service_urls:
    fail("Homepage ItemList does not exactly match the 20 service detail pages")
worker = (ROOT / "src" / "index.js").read_text(encoding="utf-8")
if "<title>ارز دیجیتال رایگان" not in home:
    fail("Homepage title does not target the primary Persian search phrase")
if not re.search(r"<h1[^>]*>.*?ارز دیجیتال رایگان", home, re.S):
    fail("Homepage H1 does not contain the primary search phrase")
if 'name="robots" content="noindex' in home:
    fail("Homepage is unexpectedly marked noindex")
service_titles = set()
service_descriptions = set()
for site in sites:
    slug = site["slug"]
    url = urlparse(site["url"])
    ref = parse_qs(url.query).get("ref", [""])[0]
    if url.scheme != "https" or not url.netloc:
        fail(f"Invalid official/referral URL for {slug}")
    if ref != site["code"]:
        fail(f"Referral code does not match URL parameter for {slug}")
    page = PUBLIC / "sites" / slug / "index.html"
    if not page.is_file():
        fail(f"Missing Persian detail page for {slug}")
    html = page.read_text(encoding="utf-8")
    canonical = f'{BASE}/sites/{slug}/'
    if canonical not in html or "<title>" not in html or "<h1" not in html:
        fail(f"Missing title, H1, or canonical on {slug} page")
    title_match = re.search(r"<title>(.*?)</title>", html, re.S)
    desc_match = re.search(r'<meta name="description" content="([^"]*)"', html)
    h1_match = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S)
    title = title_match.group(1).strip() if title_match else ""
    description = desc_match.group(1).strip() if desc_match else ""
    h1 = re.sub(r"<[^>]+>", "", h1_match.group(1)).strip() if h1_match else ""
    if not title or not description or not h1:
        fail(f"Missing title, description, or H1 text on {slug}")
    for jsonld in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        try:
            json.loads(jsonld)
        except json.JSONDecodeError as exc:
            fail(f"Invalid JSON-LD on {slug}: {exc}")
    breadcrumb_blocks = [json.loads(block) for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S) if '"@type":"BreadcrumbList"' in block]
    if len(breadcrumb_blocks) != 1 or len(breadcrumb_blocks[0].get("itemListElement", [])) != 2:
        fail(f"Invalid breadcrumb structure on {slug}")
    if len(description) > 165:
        fail(f"Meta description is too long on {slug}: {len(description)} characters")
    if "…" in description or "..." in description:
        fail(f"Meta description is visibly truncated on {slug}")
    og_description = re.search(r'<meta property="og:description" content="([^"]*)"', html)
    if not og_description or og_description.group(1) != description:
        fail(f"Open Graph description does not match the search description on {slug}")
    if '"@type":"BreadcrumbList"' not in html:
        fail(f"Breadcrumb structured data is missing on {slug}")
    if site["name"] not in title or site["symbol"] not in title:
        fail(f"Title must identify the service and asset on {slug}")
    if site["name"] not in description or site["symbol"] not in description:
        fail(f"Description must identify the service and asset on {slug}")
    if title in service_titles or description in service_descriptions:
        fail(f"Duplicate service title or description on {slug}")
    service_titles.add(title)
    service_descriptions.add(description)
    if f'href="sites/{slug}/"' not in home:
        fail(f"Homepage is missing internal link to {slug}")
    if 'href="../../free-crypto.html"' not in html or 'href="../../faucet-guide.html"' not in html:
        fail(f"Related educational guides are not linked from {slug}")
    if site.get("official_note_fa") or site.get("official_note_en"):
        if not str(site.get("official_source_url", "")).startswith("https://"):
            fail(f"Official note for {slug} is missing an HTTPS source URL")
        if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}", str(site.get("official_checked_at", ""))):
            fail(f"Official note for {slug} is missing a review date")
        if site.get("official_note_fa") and site["official_note_fa"] not in html:
            fail(f"Official note for {slug} is missing from its Persian detail page")
    if site.get("risk_note_fa") or site.get("risk_note_en"):
        if not str(site.get("risk_source_url", "")).startswith("https://"):
            fail(f"Risk note for {slug} is missing an HTTPS source URL")
        if site.get("risk_note_fa") and site["risk_note_fa"] not in html:
            fail(f"Risk note for {slug} is missing from its Persian detail page")

sitemap_path = PUBLIC / "sitemap.xml"
try:
    root = ET.parse(sitemap_path).getroot()
except ET.ParseError as exc:
    fail(f"Invalid sitemap XML: {exc}")
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [node.text for node in root.findall("sm:url/sm:loc", ns)]
expected = {
    f"{BASE}{path}" for path in [
        "/", "/faucet-guide.html", "/free-crypto.html", "/about.html",
        "/disclosure.html", "/privacy.html", "/contact.html", "/methodology.html", "/bitcoin-faucet.html",
        "/en/", "/en/faucet-guide.html", "/en/free-crypto.html", "/en/about.html",
        "/en/disclosure.html", "/en/privacy.html", "/en/contact.html", "/en/methodology.html", "/en/bitcoin-faucet.html",
    ]
}
for slug in slugs:
    expected.add(f"{BASE}/sites/{slug}/")
    expected.add(f"{BASE}/en/sites/{slug}/")
if len(urls) != len(set(urls)):
    fail("Sitemap contains duplicate URLs")
lastmods = root.findall("sm:url/sm:lastmod", ns)
if len(lastmods) != len(urls):
    fail("Every sitemap URL must have a lastmod date")
for node in lastmods:
    try:
        modified = date.fromisoformat(node.text or "")
    except ValueError:
        fail(f"Invalid sitemap lastmod date: {node.text}")
    if modified > date.today():
        fail(f"Sitemap lastmod date is in the future: {node.text}")
if set(urls) != expected:
    missing = sorted(expected - set(urls))
    extra = sorted(set(urls) - expected)
    fail(f"Sitemap mismatch; missing={missing}; extra={extra}")
if 'lastmod>2026-12-08</lastmod>' not in worker:
    fail("Dynamic sitemap must include modification dates")

robots = (PUBLIC / "robots.txt").read_text(encoding="utf-8")
if f"Sitemap: {BASE}/sitemap.xml" not in robots:
    fail("robots.txt does not reference the sitemap")
if "Disallow: /admin.html" in robots:
    fail("robots.txt blocks the admin noindex directive from crawlers")
admin_html = (PUBLIC / "admin.html").read_text(encoding="utf-8")
if 'id="new"' in admin_html or 'id="remove"' in admin_html:
    fail("Admin editor must not offer unsupported add/delete actions")
for fixed_field in ["id", "name", "symbol", "slug"]:
    if not re.search(rf'id="{fixed_field}"[^>]*readonly', admin_html):
        fail(f"Admin editor must keep {fixed_field} fixed to preserve SEO URLs")
if '<meta name="robots" content="noindex,nofollow">' not in admin_html:
    fail("Admin page must remain noindex,nofollow")

guide = (PUBLIC / "faucet-guide.html").read_text(encoding="utf-8")
calculator_js = (PUBLIC / "calculator.js").read_text(encoding="utf-8")
if 'src="calculator.js"' not in guide or 'src="/calculator.js"' not in worker:
    fail("Both language guides must load the shared calculator script")
free_page = (PUBLIC / "free-crypto.html").read_text(encoding="utf-8")
if "<table>" not in free_page:
    fail("Free crypto methods comparison table is missing")
if "شناسه تراکنش" not in guide:
    fail("Persian guide must explain how to verify on-chain payouts")
if 'id="calc-run"' not in guide or 'id="calc-output"' not in guide:
    fail("Persian faucet value calculator is missing")
for required in ['"/methodology.html"', '"/en/methodology.html"', 'hreflang="fa"', 'hreflang="en"', 'hreflang="x-default"']:
    if required not in worker:
        fail(f"Worker is missing required SEO route/alternate: {required}")

if '"Disallow: /admin.html"' in worker:
    fail("Worker robots must not block crawlers from seeing the admin noindex directive")
if "risk-tag" not in home or "site.risk_note_en?" not in worker:
    fail("FreeBNB risk warning must be visible in both directory versions")
admin_js = (PUBLIC / "admin.js").read_text(encoding="utf-8")
admin_html = (PUBLIC / "admin.html").read_text(encoding="utf-8")
for field in ["official_note_fa", "official_note_en", "official_source_url", "official_checked_at", "risk_note_fa", "risk_note_en", "risk_source_url"]:
    if f'id="{field}"' not in admin_html or f'"{field}"' not in admin_js:
        fail(f"Admin editor is missing the {field} field")
if '"en/methodology.html"' not in admin_js or '"/en/sites/"' not in admin_js:
    fail("Admin sitemap generator must retain all English pages")

if 'id="calc-run"' not in worker or 'id="calc-output"' not in worker:
    fail("English faucet value calculator is missing")
if "How to verify an actual payout" not in worker:
    fail("English guide must explain on-chain payout verification")
if "site.risk_note_en" not in worker or "site.risk_source_url" not in worker:
    fail("English service pages must support third-party risk warnings")
if 'href="/en/free-crypto.html"' not in worker or 'href="/en/faucet-guide.html"' not in worker:
    fail("English service pages must link to the related educational guides")
if '"@type":"WebPage"' not in worker or '"@type":"BreadcrumbList"' not in worker:
    fail("English routes must include WebPage and breadcrumb structured data")
if 'const description = site.description_en + " Review the referral link, withdrawal terms, and risks before signup."' not in worker:
    fail("English service metadata must use service-specific descriptions")

# Check every local hyperlink in static HTML against a real file or a Worker route.
dynamic_paths = {"/en/", "/en", "/sitemap.xml", "/robots.txt"}
dynamic_paths.update({f"/en/sites/{slug}/" for slug in slugs})
for html_file in PUBLIC.rglob("*.html"):
    source = html_file.read_text(encoding="utf-8")
    relative = "/" + html_file.relative_to(PUBLIC).as_posix()
    if relative.endswith("/index.html"):
        relative = relative[:-len("index.html")]
    current_url = BASE + relative
    for href in re.findall(r'''href=["']([^"']+)["']''', source):
        if href.startswith(("#", "mailto:", "tel:", "javascript:")):
            continue
        target_url = urlparse(urljoin(current_url, href))
        if target_url.netloc and target_url.netloc != urlparse(BASE).netloc:
            continue
        target_path = target_url.path or "/"
        if target_path in dynamic_paths or target_path.startswith("/en/"):
            continue
        target_file = PUBLIC / target_path.lstrip("/")
        if target_path.endswith("/") or target_file.is_dir():
            target_file = target_file / "index.html"
        if not target_file.is_file():
            fail(f"Broken internal link in {html_file.relative_to(PUBLIC)}: {href}")
if "<table>" not in worker:
    fail("English free crypto comparison table is missing")
for html_file in PUBLIC.rglob("*.html"):
    if html_file.name in {"admin.html", "site.html", "404.html"}:
        continue
    page = html_file.read_text(encoding="utf-8")
    if not re.search(r'<link rel="alternate" hreflang="en" href="https://cryptofaucet-guide\.hadadd0680\.workers\.dev/en/', page):
        fail(f"Missing English hreflang alternate in {html_file.relative_to(PUBLIC)}")
    if not re.search(r'<link rel="alternate" hreflang="x-default" href="https://cryptofaucet-guide\.hadadd0680\.workers\.dev/">', page):
        fail(f"Missing x-default hreflang in {html_file.relative_to(PUBLIC)}")

print(f"PASS: {len(sites)} service listings, {len(urls)} unique sitemap URLs, referral links, internal links, metadata, robots, and hreflang checks.")
