# Read the Massachusetts Board of Library Commissioners' statewide library events calendar
# (libraries.state.ma.us/events) and pull out free adult book groups, creative classes and wellness programs.
# Usage: python3 tools/mblc_collect.py data/events-mblc.js
#
# One source covers libraries in every town around our areas (Berkley, Taunton, Fall River, Brockton,
# the South Coast, Route 2…), including ones whose own calendars we can't read. Libraries already read
# directly by tools/library_collect.py are skipped so nothing shows twice. Same rules as that collector:
# facts only, plus one short sentence from the library's own description.
import datetime, html, json, os, re, sys, time, urllib.parse, urllib.request
from listing_text import short_sentence
from library_collect import LIBRARIES, RULES, SKIP

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"
AJAX = "https://libraries.state.ma.us/wp-admin/admin-ajax.php"
# Search centers (ZIP) — each covers about 20 miles around it.
CENTERS = ["02038", "01701", "02119", "02169", "02360", "02779", "02301", "01742", "02720", "02050", "01581", "02703"]
RADIUS = 20
DAYS = 42
SKIP_MORE = r"\b\d(st|nd|rd|th)\b.{0,12}grade|\bgrades?\b|children|\bkids?\b|\bchums\b|\bwiggle|lego|\bpajama|\bteens?\b|\btots?\b|\bbabies\b|\bjr\.?\b|junior|students?\b|after[- ]school|private|registration closed|full\b|waitlist"

def get(url, data=None):
    req = urllib.request.Request(url, data=data.encode() if data else None, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "ignore")

def clean(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()

def search(near, page, d1, d2):
    body = urllib.parse.urlencode(dict(action="search_events", find="events-programs", keyword="", near=near, radius=RADIUS,
                                       date1=f"{d1:%m/%d/%Y}", date2=f"{d2:%m/%d/%Y}", tax_query="[]", network="",
                                       orderby="date", paged=page))
    return json.loads(get(AJAX, body))["data"]

def parse_page(d, year_hint):
    # Map markers: label letter → (street address, lat, lng)
    marks = {}
    for addr, lat, lng, label in re.findall(r"var address = '([^']*)';.*?new google\.maps\.LatLng\(([-\d.]+),\s*([-\d.]+)\).*?label:\s*['\"]?([A-Z]+)", d.get("map") or "", re.S):
        marks[label] = (addr, float(lat), float(lng))
    out = []
    for block in re.split(r"<div class='col-md-6'>", d.get("result") or "")[1:]:
        g = lambda pat: (re.search(pat, block, re.S) or [None, ""])[1]
        m = re.search(r"event-content-title'><a href='([^']+)'>(.*?)</a>", block, re.S)
        if not m: continue
        label = clean(g(r'event-content-label">(.*?)</div>'))
        out.append(dict(url=m.group(1), title=clean(m.group(2)), time=clean(g(r"event-content-time'>(.*?)</div>")),
                        library=clean(g(r"event-content-location'>(.*?)</div>")), town=clean(g(r"event-content-address'>(.*?)</div>")),
                        mark=marks.get(label)))
    return out

def detail(url):
    t = clean(get(url))
    f = lambda k: (re.search(k + r" : (.*?) (?:Location|Start|End|Description|Library) :", t + " Library :") or [None, ""])[1]
    start, end = f("Start"), f("End")
    desc = (re.search(r"Description : (.*?) Contact us for more information", t) or [None, ""])[1]
    desc = re.split(r"\bvar map\b", desc)[0].replace("\u00c2\u00a0", " ").replace("\u00c2", "")
    desc = re.sub(r"\S+\.(com|org|net|gov)/\S*", "", desc).strip()
    return start, end, desc

def to_dt(s):
    # "Wednesday 16th of December 2026 9:00 AM"
    m = re.search(r"(\d{1,2})(?:st|nd|rd|th) of (\w+) (\d{4}) (\d{1,2}):(\d\d) (AM|PM)", s or "")
    if not m: return None
    d = datetime.datetime.strptime(f"{m.group(1)} {m.group(2)} {m.group(3)}", "%d %B %Y")
    h = int(m.group(4)) % 12 + (12 if m.group(6) == "PM" else 0)
    return d.replace(hour=h, minute=int(m.group(5)))

def category(title, desc):
    t = title.lower()
    if re.search(SKIP, t) or re.search(SKIP_MORE, t): return None
    cat = next((c for c, p in RULES if re.search(p, t)), None)
    if cat: return cat
    # Generic titles ("Monday Night Group"): only book/herbal/craft from the description, like library_collect.
    d = (desc or "").lower()
    if re.search(SKIP, d[:200]): return None
    return next((c for c, p in RULES[:3] if re.search(p, d[:300])), None)

def towns():
    txt = open(os.path.join(os.path.dirname(__file__), "..", "data", "towns.js")).read()
    return [(float(a), float(b)) for a, b in re.findall(r"lat: ([\d.]+), lng: (-[\d.]+)", txt)]

def miles(a, b):
    import math
    r = math.radians
    x = math.sin(r(b[0] - a[0]) / 2) ** 2 + math.cos(r(a[0])) * math.cos(r(b[0])) * math.sin(r(b[1] - a[1]) / 2) ** 2
    return 2 * 3959 * math.asin(math.sqrt(x))

def main():
    global TOWNS
    TOWNS = towns()
    out = sys.argv[1]
    today = datetime.date.today()
    d2 = today + datetime.timedelta(days=DAYS)
    direct = {name.lower() for name, *_ in LIBRARIES.values()}
    seen, cands = set(), []
    for near in CENTERS:
        page, total = 0, None
        while True:
            try:
                d = search(near, page, today, d2)
            except Exception as e:
                print("ERR", near, page, e, file=sys.stderr); break
            total = total or int(d.get("total") or 0)
            rows = parse_page(d, today.year)
            if not rows: break
            for r in rows:
                if r["url"] in seen or r["library"].lower() in direct: continue
                seen.add(r["url"])
                t = r["title"].lower()
                if re.search(SKIP, t) or re.search(SKIP_MORE, t): continue
                cands.append(r)
            page += 1
            if page * 12 >= total: break
            time.sleep(0.4)
        print(f"{near}: {total} events in range, {len(cands)} candidates so far", file=sys.stderr)
    rows = []
    for r in cands:
        try:
            s, e, desc = detail(r["url"])
        except Exception as ex:
            print("ERR", r["url"], ex, file=sys.stderr); continue
        time.sleep(0.3)
        if re.search(r"\b(grades?|children|kids|toddlers?|preschool)\b", (desc or "")[:200], re.I): continue
        cat = category(r["title"], desc)
        st, en = to_dt(s), to_dt(e)
        if not cat or not st or not r["mark"]: continue
        addr, lat, lng = r["mark"]
        if min(miles((lat, lng), t) for t in TOWNS) > 15: continue   # farther than ~30 minutes from every town we list
        street = addr.split(",")[0].strip()
        town = re.sub(r",\s*MA$", "", r["town"]).strip()
        town = town.title() if town.isupper() else town
        eid = r["url"].rstrip("/").split("/")[-1]
        rows.append({
            "id": f"mblc-{eid}", "title": re.sub(r"^(new date|rescheduled|updated)\s*:\s*", "", r["title"], flags=re.I),
            "category": cat, "start": st.strftime("%Y-%m-%dT%H:%M"),
            **({"end": en.strftime("%Y-%m-%dT%H:%M")} if en and en > st else {}),
            "venue": r["library"], "address": street, "city": f"{town}, MA", "lat": round(lat, 4), "lng": round(lng, 4),
            "price": 0, "host": r["library"],
            "description": short_sentence(desc, fallback="See the library's page for details."),
            "url": r["url"], "source": "Library", "tags": ["free", "come-alone"],
        })
    existing = []
    if os.path.exists(out):
        txt = open(out).read()
        existing = json.loads(txt[txt.index(".concat(") + 8: txt.rindex(");")])
    upcoming = lambda x: x["start"][:10] >= today.isoformat()
    fresh = {x["id"] for x in rows}
    kept = [x for x in existing if upcoming(x) and x["id"] not in fresh]
    merged = sorted(kept + rows, key=lambda x: x["start"])
    hdr = ("// Book groups, creative classes and wellness programs at libraries across eastern Massachusetts — free and open to all.\n"
           "// From the state's library events calendar (libraries.state.ma.us/events). Made by tools/mblc_collect.py; re-run it rather than editing by hand.\n")
    open(out, "w").write(hdr + "window.GOOD_NEARBY_EVENTS = (window.GOOD_NEARBY_EVENTS || []).concat("
                         + json.dumps(merged, indent=1, ensure_ascii=False) + ");\n")
    print(f"{len(rows)} listings from {len(cands)} candidates (kept {len(kept)} older)")
    by = {}
    for x in merged: by[x["category"]] = by.get(x["category"], 0) + 1
    print(by)

if __name__ == "__main__":
    main()
