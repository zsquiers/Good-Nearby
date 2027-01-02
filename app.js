// Good Nearby — one calm question, then one good thing at a time.
// Or: browse by area & day to see everything happening on a chosen day.
//
// Screens (hash routes):
//   #/                        "What would feel good right now?"
//   #/m/<mood>/<i>            one event at a time for that mood (or "surprise")
//   #/browse                  pick an area and a day
//   #/day/<area>/<yyyy-mm-dd> everything happening that day in that area
//   #/d/<area>/<date>/<i>     that day's events, one at a time
//   #/weekend                 Weekend Favorites: newsletter sign-up + this weekend\'s picks
//   #/weekend/thanks|confirmed  where Buttondown sends people after signing up / confirming
//   #/find/<collection|word>[/<area>]   a seasonal collection (data/collections.js) or any word
//   #/outside/<area>          Get outside: trails, rail trails & bike paths (data/events-trails.js)
//   #/saved                   events saved on this device
//   #/saved/<id>,<id>         a saved list sent from another device (added to this one)
(function () {
  "use strict";

  // ---------- newsletter ----------
  // Weekend Favorites sign-ups go to Buttondown (buttondown.com). Put your Buttondown
  // username here once your account exists — until then the form says sign-ups open soon
  // and nothing is collected.
  // askArea: show "Your area" on the sign-up forms and send it to Buttondown as a tag.
  // Tags need a paid Buttondown plan (Basic, $9/mo), so this stays off until you upgrade.
  const NEWSLETTER = { buttondownUsername: "goodnearby", askArea: false };

  // ---------- event submissions ----------
  // "Share something good" sends each submission to Formspree (formspree.io), which emails it
  // to you. Put your Formspree form id here (the part after /f/ in its address). Until then the
  // form explains that online submissions are being set up, and nothing is sent.
  const SUBMISSIONS = { formspreeId: "mpppprnn" };

  // Care listings get a gentle "not medical advice" line on their card.
  const CARE_NOTE = ["massage", "reiki", "acupuncture", "herbal", "breathwork", "salt"];

  // ---------- photos & moods ----------
  // A category photo is an Unsplash photo id, or a full image URL.
  const unsplash = (id, w) => (id.startsWith("http") ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`);

  const CATEGORY = {
    yoga:       { label: "Yoga",               photo: "1506126613408-eca07ce68773" },
    meditation: { label: "Meditation",         photo: "1545205597-3d9d02c29597" },
    sound:      { label: "Sound bath",         photo: "1608571423902-eed4a5ad8108" },
    massage:    { label: "Massage",            photo: "1600334089648-b0d9d3028eb2" },
    reiki:      { label: "Reiki & energy",     photo: "1544161515-4ab6ce6db874" },
    "tai-chi":  { label: "Tai chi",            photo: "1518611012118-696072aa579a" },
    breathwork: { label: "Breathwork",         photo: "1497250681960-ef046c08a56e" },
    workshop:   { label: "Workshop",           photo: "1529156069898-49953e39b3ac" },
    expo:       { label: "Expo & fair",        photo: "1515169067868-5387ec356754" },
    acupuncture:{ label: "Acupuncture",        photo: "1544161515-4ab6ce6db874" },
    salt:       { label: "Salt cave",          photo: "https://images.pexels.com/photos/2624400/pexels-photo-2624400.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    run:        { label: "Community run",      photo: "https://images.pexels.com/photos/8381747/pexels-photo-8381747.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    walk:       { label: "Walk",               photo: "1441974231531-c6227db76b6e" },
    trail:      { label: "Trail & path",       photo: "1441974231531-c6227db76b6e" },
    hike:       { label: "Hike",               photo: "https://images.pexels.com/photos/19141785/pexels-photo-19141785.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    movement:   { label: "Movement & dance",   photo: "https://images.pexels.com/photos/36715608/pexels-photo-36715608.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    shop:       { label: "Holistic shop",      photo: "https://images.pexels.com/photos/3610753/pexels-photo-3610753.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    cafe:       { label: "Cozy café",          photo: "https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    craft:      { label: "Creative class",     photo: "https://images.pexels.com/photos/3094218/pexels-photo-3094218.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    herbal:     { label: "Herbal & plant class", photo: "https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    book:       { label: "Book group",         photo: "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    music:      { label: "Live music",           photo: "https://images.pexels.com/photos/33731251/pexels-photo-33731251.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    trivia:     { label: "Trivia & game night",  photo: "https://images.pexels.com/photos/8111365/pexels-photo-8111365.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    comedy:     { label: "Comedy",               photo: "https://images.pexels.com/photos/2101487/pexels-photo-2101487.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    karaoke:    { label: "Karaoke",              photo: "https://images.pexels.com/photos/6762300/pexels-photo-6762300.jpeg?auto=compress&cs=tinysrgb&w=1100" },
    bakery:     { label: "Cozy bakery",        photo: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=1100" },
  };
  const catLabel = (k) => (CATEGORY[k] ? CATEGORY[k].label : k);

  const ICONS = {
    outside:  '<path d="M16 4 8 15h4l-5 7h18l-5-7h4Z M16 22v6"/>',
    surprise: '<path d="M16 5l2.2 6.3L24.5 13.5 18.2 15.7 16 22l-2.2-6.3L7.5 13.5l6.3-2.2Z M25 21l1 2.5 2.5 1-2.5 1L25 28l-1-2.5-2.5-1 2.5-1Z"/>',
    move:   '<path d="M16 25c-5 0-9-3-10-7 3 0 6 1 8 3M16 25c5 0 9-3 10-7-3 0-6 1-8 3M16 25c-3-3-4-7-3-12 2 1 3 3 3 5 0-2 1-4 3-5 1 5 0 9-3 12Z"/>',
    calm:   '<path d="M5 14v4M9 11v10M13 8v16M17 11v10M21 7v18M25 12v8"/>',
    care:   '<path d="M7 26v-7l-2-6c-.4-1.2 1.4-2 2-.8L9 16V8.5c0-1.4 2-1.4 2 0V15M25 26v-7l2-6c.4-1.2-1.4-2-2-.8L23 16V8.5c0-1.4-2-1.4-2 0V15M11 15c0 3 1 5 2 6M21 15c0 3-1 5-2 6"/>',
    make:   '<path d="M9 27h14M11 27c-3-2-4-5-4-8 0-3 2-5 4-6l1-4h8l1 4c2 1 4 3 4 6 0 3-1 6-4 8M12 9h8M10 18c2 1 10 1 12 0"/>',
    wander: '<path d="M7 13h15v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7Z M22 15h2a3 3 0 0 1 0 6h-2.5M11 9c0-2 2-2 2-4M16 9c0-2 2-2 2-4M6 28h18"/>',
    people: '<circle cx="16" cy="11" r="3.5"/><circle cx="8" cy="13" r="2.7"/><circle cx="24" cy="13" r="2.7"/><path d="M10 25c0-3.5 2.7-7 6-7s6 3.5 6 7M3 24c0-3 2-5 5-5M29 24c0-3-2-5-5-5"/>',
  };

  const MOODS = [
    { id: "move",   label: "Move my body",          hint: "Yoga · runs · walks · hikes",                         tone: "#d98a68", ink: "#fff",
      match: (e) => ["yoga", "tai-chi", "run", "walk", "hike", "movement"].includes(e.category) },
    { id: "calm",   label: "Quiet my mind",         hint: "Meditation · sound baths · salt caves",  tone: "#c3cab0", ink: "#304022",
      match: (e) => ["meditation", "sound", "breathwork", "salt"].includes(e.category) },
    { id: "care",   label: "Be cared for",          hint: "Massage · reiki · acupuncture · herbalism",   tone: "#f0d3c4", ink: "#9a5236",
      match: (e) => ["massage", "reiki", "acupuncture", "herbal"].includes(e.category) },
    { id: "make",   label: "Make something good",   hint: "Pottery · painting · flowers · herbs",   tone: "#ddd0e6", ink: "#5e4670",
      match: (e) => ["craft", "herbal"].includes(e.category) },
    { id: "wander", label: "Wander somewhere cozy", hint: "Cafés · bakeries · little shops",   tone: "#e6d6bd", ink: "#7a5a2e",
      match: (e) => ["cafe", "bakery", "shop"].includes(e.category) },
    { id: "people", label: "Be with good people",   hint: "Trivia, live music, comedy & book groups",   tone: "#e3c98f", ink: "#304022",
      // anything with a date that people attend together (not one-on-one appointments)
      match: (e) => ["expo", "workshop", "book"].includes(e.category) || (e.sessions && !["massage", "reiki", "acupuncture", "shop", "cafe", "bakery"].includes(e.category))
        || (!e.sessions && (e.tags || []).includes("come-alone") && !["shop", "cafe", "bakery"].includes(e.category)) },
  ];

  // ---------- dates ----------
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  // Every listing is in Massachusetts, so "now", "today" and "starts in" are worked out on Boston time,
  // whatever clock or time zone the visitor's device uses. Listing times are Boston wall-clock times
  // (parseLocal), so "now" is made the same way: a Date whose fields read Boston's current time.
  const TZ = "America/New_York";
  function bostonNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  }
  const now = bostonNow();
  const DAY_MS = 86400000;

  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  // "2026-10-03" or "2026-10-03T09:30" → local Date (bare dates would otherwise parse as UTC)
  function parseLocal(s) { return new Date(s.includes("T") ? s : `${s}T00:00`); }
  const pad = (n) => String(n).padStart(2, "0");
  function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

  // Turn a listing into either dated (sessions[]) or ongoing (no sessions).
  function normalize(e) {
    const out = { ...e, sessions: null, allDay: false };
    if (e.weekly) {
      const w = e.weekly;
      const dow = DAYS.indexOf(w.day);
      const skip = new Set(w.skip || []);
      // No dates given → it's an ongoing weekly meetup: show the next ~4 months.
      let d = w.from ? parseLocal(w.from) : startOfDay(now);
      while (d.getDay() !== dow) d = addDays(d, 1);
      const last = w.until ? parseLocal(w.until) : addDays(startOfDay(now), 120);
      out.sessions = [];
      for (; d <= last; d = addDays(d, 7)) {
        const day = ymd(d);
        if (skip.has(day)) continue;
        out.sessions.push({ start: parseLocal(`${day}T${w.time}`), end: parseLocal(`${day}T${w.endTime || w.time}`) });
      }
    } else if (e.monthly) {
      // e.g. { week: 2, day: "Monday" } = the second Monday of every month, for the next ~4 months
      const m = e.monthly, dow = DAYS.indexOf(m.day);
      out.sessions = [];
      for (let k = 0; k < 5; k++) {
        const first = new Date(now.getFullYear(), now.getMonth() + k, 1);
        const d = addDays(first, ((dow - first.getDay() + 7) % 7) + (m.week - 1) * 7);
        if (d.getMonth() !== first.getMonth()) continue;
        const day = ymd(d);
        out.sessions.push({ start: parseLocal(`${day}T${m.time}`), end: parseLocal(`${day}T${m.endTime || m.time}`) });
      }
    } else if (e.start && e.end && e.start.includes("T") && parseLocal(e.end) - parseLocal(e.start) > 6 * DAY_MS) {
      // A course or series with only its first and last date (e.g. "6 Wednesdays, Oct 21 – Dec 2"):
      // we don't know each class date, so list it as ongoing until its last date instead of "every day".
      if (parseLocal(e.end) < now) return null;
      out.schedule = `Several dates through ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(parseLocal(e.end))} — see the event page`;
      out.series = true;
    } else if (e.start) {
      out.allDay = !e.start.includes("T");
      const start = parseLocal(e.start);
      let end = e.end ? parseLocal(e.end) : null;
      if (out.allDay) end = addDays(end || start, 1);          // through the end of the last day
      out.hasEnd = Boolean(e.end);
      out.sessions = [{ start, end: end || new Date(start.getTime() + 60 * 60 * 1000) }];
    }
    if (out.sessions) {
      out.sessions = out.sessions.filter((s) => s.end > now);
      if (!out.sessions.length) return null;                    // all over
      out.next = out.sessions[0];
    }
    return out;
  }

  // The same class listed once per date (e.g. a library's 3 Tuesday yoga classes) becomes one listing
  // with all its dates, so a feeling doesn't show the same thing over and over.
  const sameThing = (e) => [e.title.replace(/\s*\((session|part|week)\s*\d+\)\s*$/i, "").trim().toLowerCase(),
    (e.venue || "").toLowerCase(), e.city].join("|");
  function repeatLabel(list, weekdays) {
    const last = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(list[list.length - 1].start);
    if (weekdays) {                                   // the same weekly class on several days
      const names = DAYS.filter((d) => weekdays.has(d)).map((d) => d.slice(0, 3));
      return `every ${names.slice(0, -1).join(", ")} & ${names[names.length - 1]} until ${last}`;
    }
    const gaps = list.slice(1).map((x, i) => Math.round((startOfDay(x.start) - startOfDay(list[i].start)) / DAY_MS));
    const day = DAYS[list[0].start.getDay()];
    if (gaps.every((g) => g === 7)) return `every ${day} until ${last}`;
    if (gaps.every((g) => g === 14)) return `every other ${day} until ${last}`;
    return `${list.length} dates through ${last}`;
  }
  function mergeRepeats(list) {
    const first = new Map(), out = [], alias = new Map();
    for (const e of list) {
      if (!e.sessions || e.monthly || e.allDay) { out.push(e); continue; }
      const k = sameThing(e), g = first.get(k);
      if (!g) { first.set(k, e); out.push(e); continue; }
      if (Boolean(g.weekly) !== Boolean(e.weekly)) { out.push(e); continue; }   // only like with like
      g.members = g.members || [g];
      g.members.push(e);
      alias.set(e.id, g);
    }
    for (const g of first.values()) if (g.members) {
      g.sessions = g.members.flatMap((m) => m.sessions).sort((a, b) => a.start - b.start);
      g.next = g.sessions[0];
      const days = g.weekly ? new Set(g.members.map((m) => m.weekly.day)) : null;
      g.repeat = repeatLabel(g.sessions, days && days.size > 1 ? days : null);
      if (g.weekly) { g.weeklyMany = true; g.weekly = null; }   // its dates are all in sessions now
      delete g.members;
    }
    return { out, alias };
  }
  const merged = mergeRepeats((window.GOOD_NEARBY_EVENTS || []).map(normalize).filter(Boolean));
  const events = merged.out;
  const byId = new Map(events.map((e) => [e.id, e]));
  merged.alias.forEach((e, id) => byId.set(id, e));      // old links and saved hearts still find it

  // ---------- small storage helpers (never required to work) ----------
  function load(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* ignore */ }
  }

  let saved = new Set(load("goodNearby.saved", []).filter((id) => byId.has(id)).map((id) => byId.get(id).id));
  let origin = load("goodNearby.origin", null);   // { lat, lng } once the visitor opts in

  // ---------- areas (for "Browse by area & day") ----------
  const AREAS = [...(window.GOOD_NEARBY_TOWNS || []), { id: "all", area: "Everywhere", towns: [] }];
  const areaById = new Map(AREAS.map((a) => [a.id, a]));
  // The towns people know best in each area, shown on the "Pick your area" buttons.
  const AREA_PREVIEW = {
    "franklin-area": ["Franklin", "Medway", "Millis", "Bellingham", "Norfolk", "Wrentham", "Plainville", "Walpole", "Medfield", "Foxborough", "Mansfield", "Milford", "Attleboro", "Norwood"],
    "metrowest": ["Framingham", "Natick", "Holliston", "Hopkinton", "Ashland", "Sherborn", "Wellesley", "Needham", "Sudbury", "Marlborough", "Waltham", "Newton", "Concord"],
    "boston-area": ["Boston & its neighborhoods", "Cambridge", "Somerville", "Brookline", "Dedham", "Watertown", "Arlington", "Medford", "Malden"],
    "south-shore": ["Quincy", "Braintree", "Weymouth", "Hingham", "Scituate", "Marshfield", "Plymouth", "Brockton", "Bridgewater", "Taunton", "Raynham", "Berkley", "Dighton", "Fall River"],
  };
  const allTowns = AREAS.flatMap((a) => a.towns.map((t) => ({ ...t, areaId: a.id })));
  // A town by name or one of its other spellings ("North Attleboro"), ignoring case.
  const townByName = (name) => {
    const n = name.trim().toLowerCase();
    return allTowns.find((t) => t.name.toLowerCase() === n || (t.aliases || []).some((a) => a.toLowerCase() === n));
  };
  let browseArea = areaById.has(load("goodNearby.area", "")) ? load("goodNearby.area", "") : null;

  // An event's area: its town by name, otherwise the nearest listed town.
  // Nearby means about 30 minutes' drive: farther than that from every listed town → only under "Everywhere".
  const AREA_CAP_MILES = 15;   // ≈ 30 minutes' drive (same estimate as driveMin)
  function areaOf(e) {
    const name = e.city.replace(/, MA$/, "").trim().toLowerCase();
    const match = townByName(name);
    if (match) return match.areaId;
    if (e.lat == null) return null;
    let best = null, bestMi = Infinity;
    for (const t of allTowns) { const mi = distanceMiles(e, t); if (mi < bestMi) { best = t; bestMi = mi; } }
    return best && bestMi <= AREA_CAP_MILES ? best.areaId : null;
  }
  events.forEach((e) => { e.area = areaOf(e); });
  // "near" = within the chosen drive of the picked town; "nearall" = the same list plus everything farther.
  const inArea = (e, areaId) => areaId === "all" || areaId === "nearall" || (areaId === "near" ? isNear(e) : e.area === areaId);
  const NEAR_IDS = ["near", "nearall"];
  const okArea = (a) => areaById.has(a) || (Boolean(origin) && NEAR_IDS.includes(a));
  const defaultArea = () => (origin ? "near" : (browseArea || "all"));
  // Top of the cozy / outside / collection lists: with a town picked, where you are and how far you'll drive
  // (instead of region tabs), so the list only shows what's near that town.
  function areaHead(el, areaId, attr, count, href) {
    if (origin && NEAR_IDS.includes(areaId)) {
      el.className = "near-head";
      const far = areaId === "nearall";
      el.innerHTML = `<p class="where-set">📍 ${far ? "Near" : `Within ${driveLabel()} of`} <strong>${nearPlace()}</strong>${far ? ", plus farther away" : ""} · <a href="#/" class="inline-link">change</a></p>${far ? "" : driveChoice()}`;
      return;
    }
    el.className = "chips";
    el.innerHTML = AREAS.map((a) =>
      `<button type="button" class="chip${a.id === areaId ? " on" : ""}" data-${attr}="${a.id}" aria-pressed="${a.id === areaId}">${escapeHtml(a.id === "all" ? "Everywhere" : a.area)}</button>`).join("");
  }
  // Below a "near" list: how many more are a bit farther, as a button that opens the wider list.
  const fartherLink = (areaId, count, href) => areaId === "near" && count
    ? `<p class="farther"><a class="btn btn-soft" href="${href}">Show farther away (${count} more)</a></p>` : "";

  // The session of `e` that falls on `day` (midnight), if any.
  function sessionOn(e, day) {
    if (!e.sessions) return null;
    const end = addDays(day, 1);
    return e.sessions.find((s) => s.start < end && s.end > day) || null;
  }
  function eventsOn(areaId, day) {
    return events
      .map((e) => ({ e, s: sessionOn(e, day) }))
      .filter((x) => x.s && inArea(x.e, areaId))
      .sort((a, b) => a.s.start - b.s.start);
  }
  // "This weekend": Friday 5 PM through Sunday night (or what's left of it, if it's the weekend now).
  function weekendWindow() {
    const today = startOfDay(now);
    const dow = today.getDay();                       // 0 Sun … 6 Sat
    const friday = addDays(today, dow === 0 ? -2 : 5 - dow);
    const from = new Date(friday); from.setHours(17);
    return { from: now > from ? now : from, to: addDays(friday, 3), friday };
  }
  function weekendPicks() {
    const w = weekendWindow();
    return events
      .map((e) => ({ e, s: e.sessions && e.sessions.find((x) => x.end > w.from && x.start < w.to) }))
      .filter((x) => x.s)
      .sort((a, b) => a.s.start - b.s.start);
  }
  const ongoingIn = (areaId) => events.filter((e) => !e.sessions && inArea(e, areaId)).sort((a, b) => a.city.localeCompare(b.city));

  // ---------- formatting ----------
  const escapeHtml = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
  const mdFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  const longFmt = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
  const monFmt = new Intl.DateTimeFormat("en-US", { month: "short" });
  const hourFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric" });
  const shortTime = (d) => (d.getMinutes() ? timeFmt : hourFmt).format(d);   // "10 AM", "5:30 PM"

  // ---------- opening hours (cafés & shops) ----------
  // e.hours = { mon: "07:00-15:00", ..., sun: null }  (null = closed that day)
  const DKEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const clock = (t) => { const [h, m] = t.split(":").map(Number); return shortTime(new Date(2000, 0, 1, h, m)); };
  const span = (h) => { const [a, b] = h.split("-"); return `${clock(a)} – ${clock(b)}`; };
  function openStatus(e) {
    if (!e.hours) return null;
    const mins = now.getHours() * 60 + now.getMinutes();
    const today = e.hours[DKEYS[now.getDay()]];
    if (today) {
      const [a, b] = today.split("-");
      if (mins >= toMin(a) && mins < toMin(b)) return { open: true, text: `Open now · until ${clock(b)}` };
      if (mins < toMin(a)) return { open: false, text: `Opens today at ${clock(a)}` };
    }
    for (let k = 1; k <= 7; k++) {
      const h = e.hours[DKEYS[(now.getDay() + k) % 7]];
      if (h) return { open: false, text: `Closed now · opens ${k === 1 ? "tomorrow" : DAYS[(now.getDay() + k) % 7]} at ${clock(h.split("-")[0])}` };
    }
    return { open: false, text: "Closed" };
  }
  function hoursTable(e) {
    const order = [1, 2, 3, 4, 5, 6, 0];
    return `<table class="hours">${order.map((i) => {
      const h = e.hours[DKEYS[i]];
      return `<tr${i === now.getDay() ? ' class="today"' : ""}><th>${DAYS[i]}</th><td>${h ? span(h) : "Closed"}</td></tr>`;
    }).join("")}</table>`;
  }
  const isPlace = (e) => ["cafe", "bakery", "shop"].includes(e.category);

  // "Today", "Tomorrow", "Saturday" (within a week), otherwise "Sat, Oct 17"
  function dayWord(d) {
    const diff = Math.round((startOfDay(d) - startOfDay(now)) / DAY_MS);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    if (diff > 1 && diff < 7) return DAYS[d.getDay()];
    return dateFmt.format(d);
  }

  // Plain-language countdown, to help with time blindness.
  function countdown(s) {
    if (s.start <= now) return "Happening right now";
    const mins = Math.round((s.start - now) / 60000);
    if (mins < 60) return `Starts in ${mins} min`;
    const hours = Math.round(mins / 60);
    if (hours < 12) return `Starts in ${hours} hour${hours === 1 ? "" : "s"}`;
    const days = Math.round((startOfDay(s.start) - startOfDay(now)) / DAY_MS);
    if (days <= 1) return days === 0 ? "Later today" : "Tomorrow";
    if (days < 14) return `In ${days} days`;
    const weeks = Math.round(days / 7);
    return `In about ${weeks} weeks`;
  }

  // When browsing a specific day, show that day's session; otherwise the next one.
  const sessionFor = (e) => (state.day && sessionOn(e, state.day)) || e.next;

  function whenBig(e) {
    if (!e.sessions) {
      const st = openStatus(e);
      return st ? `<span class="${st.open ? "is-open" : "is-closed"}">${escapeHtml(st.text)}</span>` : escapeHtml(e.schedule || "Ongoing");
    }
    const s = sessionFor(e);
    if (e.allDay) {
      const lastDay = addDays(s.end, -1);
      return ymd(lastDay) === ymd(s.start) ? dayWord(s.start) : `${dayWord(s.start)} – ${dayWord(lastDay)}`;
    }
    return `${dayWord(s.start)} · ${timeFmt.format(s.start)}`;
  }

  function whenSmall(e) {
    if (!e.sessions) {
      if (e.hours) { const h = e.hours[DKEYS[now.getDay()]]; return `Today: ${h ? span(h) : "closed"}`; }
      if (isPlace(e)) return e.schedule && !/check/i.test(e.schedule) ? e.schedule : "Hours: see Google Maps below";
      if (e.series) return "A course or series — sign up for the dates that suit you";
      if (e.trail) return [e.miles ? `${e.miles} miles` : "", e.surface || ""].filter(Boolean).join(" · ") || "Go any day you like";
      return "Whenever works for you — check their schedule";
    }
    const s = sessionFor(e);
    const parts = [countdown(s)];
    if (e.repeat) parts.push(e.repeat);
    else if (e.weekly) parts.push(`every ${e.weekly.day} until ${mdFmt.format(e.sessions[e.sessions.length - 1].start)}`);
    else if (e.monthly) parts.push(`every ${["", "1st", "2nd", "3rd", "4th"][e.monthly.week]} ${e.monthly.day} of the month`);
    else if (!e.allDay && e.hasEnd) parts.push(`ends ${timeFmt.format(s.end)}`);
    return parts.join(" · ");
  }

  const TAG_LABELS = { free: "Free", "come-alone": "Easy to go solo", beginner: "Beginner-friendly",
    women: "Women", "all-paces": "All paces", outdoors: "Outdoors", "gluten-free": "Gluten-free" };
  const tagChips = (e) => (e.tags || []).filter((t) => TAG_LABELS[t] && !(t === "free" && e.price === 0))
    .map((t) => `<span class="tag tag-${t}">${TAG_LABELS[t]}</span>`).join("");

  function priceLabel(e) {
    if (e.price === 0) return "Free";
    if (typeof e.price === "number") return `$${e.price}`;
    if (["cafe", "bakery", "shop"].includes(e.category)) return "Drop in anytime";
    return "Price: ask the host";
  }

  // Who runs it, and how to reach them: right on the card, not hidden behind "Plan my visit".
  function hostLine(e, place) {
    const links = [
      e.url ? `<a href="${escapeHtml(e.url)}" target="_blank" rel="noopener">🌐 ${place ? "Website" : "Host's page"}</a>` : "",
      e.phone ? `<a href="tel:${escapeHtml(e.phone.replace(/[^\d+]/g, ""))}">📞 ${escapeHtml(e.phone)}</a>` : "",
    ].filter(Boolean).join("");
    if (!links) return "";
    const who = e.host && e.host !== e.venue && e.host !== e.title ? `<span class="host-name">Hosted by ${escapeHtml(e.host)}</span>` : "";
    return `<p class="host-line">${who}<span class="host-links">${links}</span></p>`;
  }

  function distanceMiles(a, b) {
    const R = 3958.8;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  // Rough drive time from straight-line miles (winding roads, highways for longer trips, a few minutes to park).
  const driveMin = (e) => Math.round(distanceMiles(origin, e) * 1.7 + 4);
  // With a town set, the feelings show what's within about 30 minutes; farther things wait behind a button.
  // How far someone will drive (minutes): 15, 30, 45 or 60 — chosen on the page, remembered on this device.
  const DRIVE_CHOICES = [15, 30, 45, 60];
  let NEAR_MIN = DRIVE_CHOICES.includes(load("goodNearby.maxMin", 30)) ? load("goodNearby.maxMin", 30) : 30;
  const driveLabel = () => (NEAR_MIN === 60 ? "1 hour" : `${NEAR_MIN} minutes`);
  const driveChoice = () => `<div class="drive-choice" role="group" aria-label="How far will you drive?">
      <span class="drive-q">How far will you drive?</span>
      ${DRIVE_CHOICES.map((m) => `<button type="button" class="chip${m === NEAR_MIN ? " on" : ""}" data-maxmin="${m}" aria-pressed="${m === NEAR_MIN}">${m === 60 ? "1 hr" : `${m} min`}</button>`).join("")}
    </div>`;
  const isNear = (e) => !origin || e.lat == null || driveMin(e) <= NEAR_MIN;
  const milesText = (e) => {
    if (!origin || e.lat == null) return "";
    const m = driveMin(e);
    return m < 60 ? `~${m} min away` : `~${Math.floor(m / 60)} hr ${m % 60 ? `${m % 60} min ` : ""}away`;
  };

  // ---------- decks ----------
  function bySoonest(a, b) {
    if (a.next && b.next) return a.next.start - b.next.start;
    if (a.next) return -1;
    if (b.next) return 1;
    return a.city.localeCompare(b.city);
  }
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function buildDeck(moodId) {
    const ids = deckFor(moodId);
    state.farther = [];
    state.showFar = false;
    if (!origin || moodId === "saved" || moodId === "weekend") return ids;
    state.farther = ids.filter((id) => !isNear(byId.get(id)));
    return ids.filter((id) => isNear(byId.get(id)));
  }
  function deckFor(moodId) {
    if (moodId === "saved") return events.filter((e) => saved.has(e.id)).sort(bySoonest).map((e) => e.id);
    if (moodId === "weekend") return weekendPicks().map((x) => x.e.id);
    // Trails and parks live on the Get outside list, not in the feelings.
    const pool = events.filter((e) => !e.trail);
    if (moodId === "surprise") {
      // Something soon first, then everything else — all in a fresh order.
      const soon = pool.filter((e) => e.next && e.next.start - now < 14 * DAY_MS);
      const rest = pool.filter((e) => !soon.includes(e));
      return [...shuffle(soon), ...shuffle(rest)].map((e) => e.id);
    }
    const mood = MOODS.find((m) => m.id === moodId);
    if (!mood) return [];
    return bestFirst(pool.filter(mood.match)).map((e) => e.id);
  }

  // The best few first: soon, close, hand-checked, free or come-alone — and not the same host twice in a row.
  function score(e) {
    let sc = 0;
    if (e.next) {
      const days = (startOfDay(e.next.start) - startOfDay(now)) / DAY_MS;
      sc += days <= 2 ? 3 : days <= 7 ? 2 : days <= 14 ? 1 : 0;
    } else sc += 1;
    sc += e.source === "Eventbrite" ? 0 : e.source ? 1 : 2;
    if (e.price === 0) sc += 1;
    if ((e.tags || []).includes("come-alone")) sc += 0.5;
    // With a town set ("closest first"), distance matters most: ~1 point per 3 miles,
    // and anything over ~20 miles (40+ minutes) goes after everything closer.
    if (origin && e.lat != null) {
      const mi = distanceMiles(origin, e);
      sc -= mi / 3 + (mi > 20 ? 20 : 0);
    }
    return sc;
  }
  function bestFirst(list) {
    const pool = list.map((e) => ({ e, s: score(e) })).sort((a, b) => b.s - a.s);
    const out = [], recent = [];
    while (pool.length) {
      let k = pool.findIndex((x) => !recent.includes(x.e.host));
      if (k < 0) k = 0;
      const [x] = pool.splice(k, 1);
      out.push(x.e); recent.push(x.e.host); if (recent.length > 3) recent.shift();
    }
    return out;
  }

  // ---------- calendar file (.ics) ----------
  function icsText(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  }
  const icsLocal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const icsDay = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

  function downloadIcs(e) {
    const s = sessionFor(e);
    const single = Boolean(state.day);       // picked from a specific day → just that date
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Good Nearby//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${e.id}-${icsDay(s.start)}@goodnearby`,
      `DTSTAMP:${stamp}`,
    ];
    if (e.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${icsDay(s.start)}`, `DTEND;VALUE=DATE:${icsDay(s.end)}`);
    } else {
      lines.push(`DTSTART;TZID=${TZ}:${icsLocal(s.start)}`, `DTEND;TZID=${TZ}:${icsLocal(s.end)}`);   // Boston time, so it lands right on any calendar
    }
    if (!single && e.weekly && e.sessions.length > 1) {
      const last = e.sessions[e.sessions.length - 1].start;
      lines.push(`RRULE:FREQ=WEEKLY;UNTIL=${icsDay(last)}T235959`);
      const skips = (e.weekly.skip || []).filter((d) => parseLocal(d) > s.start);
      if (skips.length) lines.push(`EXDATE;TZID=${TZ}:${skips.map((d) => icsLocal(parseLocal(`${d}T${e.weekly.time}`))).join(",")}`);
    } else if (!single && e.repeat) {
      const more = e.sessions.filter((x) => x.start > s.start);
      if (more.length) lines.push(`RDATE;TZID=${TZ}:${more.map((x) => icsLocal(x.start)).join(",")}`);
    } else if (!single && e.monthly && e.sessions.length > 1) {
      const last = e.sessions[e.sessions.length - 1].start;
      lines.push(`RRULE:FREQ=MONTHLY;BYDAY=${e.monthly.week}${e.monthly.day.slice(0, 2).toUpperCase()};UNTIL=${icsDay(last)}T235959`);
    }
    lines.push(
      `SUMMARY:${icsText(e.title)}`,
      `LOCATION:${icsText([e.venue, e.address, e.city].filter(Boolean).join(", "))}`,
      `DESCRIPTION:${icsText(`${e.description}\n\nHost: ${e.host}${e.url ? `\n${e.url}` : ""}\n\nFound on Good Nearby — please confirm details with the host.`)}`,
    );
    if (e.url) lines.push(`URL:${e.url}`);
    lines.push("BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${icsText(e.title)} in 2 hours`, "END:VALARM");
    lines.push("END:VEVENT", "END:VCALENDAR");

    const fold = (line) => {
      const out = [];
      let rest = line;
      while (new TextEncoder().encode(rest).length > 74) {
        let cut = 73;
        while (new TextEncoder().encode(rest.slice(0, cut)).length > 73) cut--;
        out.push(rest.slice(0, cut));
        rest = " " + rest.slice(cut);
      }
      out.push(rest);
      return out.join("\r\n");
    };
    const blob = new Blob([lines.map(fold).join("\r\n")], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${e.id}-${icsDay(s.start)}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- rendering ----------
  const $ = (id) => document.getElementById(id);
  const screens = { outside: $("screenOutside"), find: $("screenFind"), start: $("screenStart"), browse: $("screenBrowse"), day: $("screenDay"), weekend: $("screenWeekend"), submit: $("screenSubmit"), pick: $("screenPick"), saved: $("screenSaved"), wander: $("screenWander"), town: $("screenTown") };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // base: the URL prefix for the current deck; day: the chosen day when browsing by day
  const state = { mood: null, deck: [], farther: [], index: 0, base: "", day: null, back: null };

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => { el.hidden = k !== name; });
    document.body.dataset.screen = name;
    // Mark where you are in the site menu.
    document.querySelectorAll(".sitenav a[data-nav]").forEach((a) => {
      if (a.dataset.nav.split(" ").includes(name)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }

  function updateSavedPill() {
    $("savedPill").hidden = saved.size === 0;
    $("savedCount").textContent = saved.size;
  }

  // Two extra tiles beside the feelings: they open a list (Get outside) or a random few (Surprise me).
  const EXTRA_TILES = [
    { id: "outside",  label: "Get outside", hint: "Trails · rail trails · bike paths", tone: "#a9bf95", ink: "#304022" },
    { id: "surprise", label: "Surprise me", hint: "A few good things, any kind",       tone: "#f1e3c6", ink: "#a15e3d" },
  ];
  function renderStart() {
    fillAreaPicks();
    // Order on the page: the social and outdoor picks first, so the start page feels like it's for everyone.
    const TILE_ORDER = ["people", "outside", "move", "wander", "make", "calm", "care", "surprise"];
    const tiles = [...MOODS, ...EXTRA_TILES].sort((a, b) => TILE_ORDER.indexOf(a.id) - TILE_ORDER.indexOf(b.id));
    $("moods").innerHTML = tiles.map((m) => `
      <button type="button" class="mood" data-mood="${m.id}">
        <span class="mood-icon" style="--tone:${m.tone};--icon:${m.ink}">
          <svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[m.id]}</svg>
        </span>
        <span class="mood-text">
          <span class="mood-label">${m.label}</span>
          <span class="mood-hint">${m.hint}</span>
        </span>
        <span class="mood-arrow" aria-hidden="true">→</span>
      </button>`).join("");
    renderWhere();
  }

  function photo(e, w) {
    const cat = CATEGORY[e.category];
    // A free stock photo for its category (Unsplash/Pexels). A listing's own picture is shown only
    // with permission (photoOk: true, e.g. a host sent it to us), since event photos belong to their hosts.
    // A photo that fails to load is removed, leaving the warm gradient behind it.
    if (e.image && e.photoOk) return `<img src="${escapeHtml(e.image)}" alt="" onerror="this.remove()">`;
    return cat && cat.photo ? `<img src="${unsplash(cat.photo, w)}" alt="" onerror="this.remove()">` : "";
  }

  async function shareListing(e, btn) {
    const url = `${location.origin}${location.pathname}#/e/${encodeURIComponent(e.id)}`;
    const when = e.sessions ? `${whenBig(e).replace(/<[^>]+>/g, "")} · ` : "";
    const text = `${e.title} — ${when}${e.city.replace(/, MA$/, "")}. Want to go? 🌻`;
    try {
      if (navigator.share) { await navigator.share({ title: e.title, text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      btn.innerHTML = '<span aria-hidden="true">✓</span> Link copied — paste it in a text';
    } catch (_) { /* closed the share sheet — nothing to do */ }
  }

  // No accounts: the saved list travels as a link, e.g. from your phone to your laptop.
  async function sendSavedList(btn) {
    const ids = events.filter((e) => saved.has(e.id)).sort(bySoonest).map((e) => encodeURIComponent(e.id));
    const url = `${location.origin}${location.pathname}#/saved/${ids.join(",")}`;
    const text = `My saved good things on Good Nearby (${ids.length}) 🌻`;
    try {
      if (navigator.share) { await navigator.share({ title: "My Good Nearby list", text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      btn.innerHTML = '<span aria-hidden="true">✓</span> Link copied — paste it in a text or email to yourself';
    } catch (_) { /* closed the share sheet — nothing to do */ }
  }

  // A feeling can be seen one card at a time or as a list; the choice is remembered on this device.
  let pickView = load("goodNearby.view", "one") === "list" ? "list" : "one";
  let showList = pickView === "list";
  const listable = () => state.base.startsWith("#/m/") && state.deck.length > 1;

  const nearPlace = () => escapeHtml(origin && origin.name ? origin.name : "you");
  const fartherBtn = () => state.farther.length
    ? `<button type="button" class="btn btn-soft" data-act="farther">Show farther away (${state.farther.length} more)</button>` : "";
  function nearNote() {
    const n = $("nearNote");
    const on = Boolean(origin) && (state.farther.length > 0 || state.deck.some((id) => byId.get(id).lat != null)) && state.mood !== "saved" && state.mood !== "weekend";
    n.hidden = !on;
    if (on) n.innerHTML = `📍 ${state.showFar ? "Near" : `Within ${driveLabel()} of`} <strong>${nearPlace()}</strong>${state.showFar ? ", plus farther away" : ""} · <a href="#/" class="inline-link">change</a>`;
  }

  function renderPickList(focusTitle) {
    const card = $("pickCard");
    $("progress").textContent = `${state.deck.length} things`;
    card.innerHTML = `<div class="pick-body pick-list">
      <h2 id="pickTitle" tabindex="-1" class="visually-hidden">All of them</h2>
      <ul class="rows">${state.deck.map((id, i) => ({ e: byId.get(id), i }))
        // The list reads top to bottom by date (soonest first); open-anytime places go last.
        .sort((a, b) => (a.e.next || b.e.next ? bySoonest(a.e, b.e) : 0) || a.i - b.i)
        .map(({ e, i }) => {
        const meta = [e.venue && e.venue !== e.title ? e.venue : "", e.city.replace(/, MA$/, ""), milesText(e), e.price === 0 ? "Free" : ""].filter(Boolean).map(escapeHtml).join(" · ");
        return `<li><button type="button" class="row" data-pickopen="${i}">
          <span class="row-time small">${whenBig(e)}</span>
          <span class="row-main">
            <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
            <span class="row-meta">${meta}</span>
            <span class="row-cat">${escapeHtml(catLabel(e.category))}</span>
          </span>
          <span class="row-arrow" aria-hidden="true">›</span>
        </button></li>`;
      }).join("")}</ul>${state.farther.length ? `<p class="farther">${fartherBtn()}</p>` : ""}</div>`;
    nearNote();
    afterRender(focusTitle);
  }

  // "Become a regular": groups that meet every week or month and are easy to walk into alone.
  // Shown at the top of "Be with good people" — a gentle answer for anyone wanting more people in their week.
  const REGULAR_CATS = ["run", "walk", "book", "meditation", "craft", "knit", "tai-chi", "qigong"];
  const REGULAR_WORDS = /open mic|song circle|run club|running club|book (club|group)|sangha|knit|stitch|fiber|meet-?up|jam session|walking group|silent book/i;
  const isRegular = (e) => (e.weekly || e.weeklyMany || e.monthly) && e.next
    && (REGULAR_CATS.includes(e.category) || REGULAR_WORDS.test(e.title) || ((e.tags || []).includes("come-alone") && !["trivia", "karaoke"].includes(e.category)));
  // "Thursdays · 6:00 PM" or "1st Wed · 7:00 PM"
  const regularWhen = (e) => {
    const t = e.next ? shortTime(e.next.start) : "";
    if (e.monthly) return `${["", "1st", "2nd", "3rd", "4th"][e.monthly.week] || "Last"} ${e.monthly.day.slice(0, 3)}<br>${t}`;
    return `${e.weekly ? `${e.weekly.day}s` : "Weekly"}<br>${t}`;
  };
  function regularsHtml() {
    const list = events.filter((e) => isRegular(e) && isNear(e))
      .sort((a, b) => (origin && a.lat != null && b.lat != null ? driveMin(a) - driveMin(b) : 0) || bySoonest(a, b)).slice(0, 3);
    if (!list.length) return "";
    return `<section class="regulars" aria-labelledby="regularsTitle">
      <h2 id="regularsTitle">Become a regular</h2>
      <p class="regulars-tip">Groups that meet every week or month and welcome newcomers.</p>
      <ul class="rows">${list.map((e) => `<li><a class="row" href="#/e/${encodeURIComponent(e.id)}">
        <span class="row-time small">${regularWhen(e)}</span>
        <span class="row-main">
          <span class="row-title">${escapeHtml(e.title)}</span>
          <span class="row-meta">${[e.venue && !e.title.includes(e.venue) ? e.venue : "", e.city.replace(/, MA$/, ""), milesText(e), e.price === 0 ? "Free" : ""].filter(Boolean).map(escapeHtml).join(" · ")}</span>
          <span class="row-cat">${escapeHtml(catLabel(e.category))} · ${e.monthly ? "monthly" : "weekly"}</span>
        </span>
        <span class="row-arrow" aria-hidden="true">›</span>
      </a></li>`).join("")}</ul>
    </section>`;
  }
  function showRegulars() {
    const box = $("regulars");
    const on = state.mood === "people" && (showList || state.index === 0);
    box.innerHTML = on ? regularsHtml() : "";
    box.hidden = !box.innerHTML;
  }

  function renderPick(focusTitle) {
    const card = $("pickCard");
    const total = state.deck.length;
    const toggle = $("viewToggle");
    nearNote();
    showRegulars();
    toggle.hidden = !listable();
    if (listable()) {
      toggle.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.view === "list") === showList)));
      if (showList) { renderPickList(focusTitle); return; }
    }

    if (state.index >= total) {
      $("progress").textContent = "";
      card.innerHTML = `
        <div class="pick-body done">
          <p class="done-mark" aria-hidden="true">🌿</p>
          <h2 id="pickTitle" tabindex="-1">${state.farther.length
            ? (total ? `That's everything within ${driveLabel()}.` : `Nothing within ${driveLabel()} of ${nearPlace()} just yet.`)
            : total ? "That's everything for now." : "Nothing here just yet."}</h2>
          <p class="lede">${state.farther.length
            ? `There ${state.farther.length === 1 ? "is 1 more" : `are ${state.farther.length} more`} a bit farther away, if you're up for a drive.`
            : total ? "Take a breath. More good things are added often." : "Try another feeling — or come back soon."}</p>
          <div class="done-actions">
            ${fartherBtn()}
            ${state.back ? `<a href="${state.back.href}" class="btn btn-dark">${state.back.label.replace("← ", "")}</a>` : ""}
            <a href="#/" class="btn ${state.back ? "btn-soft" : "btn-dark"}">Pick a feeling</a>
            ${saved.size ? `<a href="#/saved" class="btn btn-soft">See what I saved (${saved.size})</a>` : ""}
          </div>
          ${state.mood === "weekend" ? "" : `<p class="nudge"><a href="#/weekend">💌 Be first to get Weekend Favorites, our weekly email (coming soon) →</a></p>`}
        </div>`;
      afterRender(focusTitle);
      return;
    }

    const e = byId.get(state.deck[state.index]);
    const isSaved = saved.has(e.id);
    $("progress").innerHTML =
      `${state.index > 0 ? '<button type="button" class="quiet-link" data-act="prev">‹ Back</button>' : ""}` +
      `<span>${state.index + 1} of ${total}</span>`;

    const where = [e.venue && e.venue !== e.title && !e.title.startsWith(e.venue) ? e.venue : "", e.city.replace(/, MA$/, ""), milesText(e)].filter(Boolean).map(escapeHtml).join(" · ");
    const placeQuery = encodeURIComponent([e.venue, e.address, e.city].filter(Boolean).join(", "));
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${placeQuery}`;
    const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${placeQuery}`;
    const place = !e.sessions && isPlace(e);

    card.innerHTML = `
      <div class="pick-image">${photo(e, 1100)}<span class="pick-tag">${escapeHtml(catLabel(e.category))}</span></div>
      <div class="pick-body">
        <p class="when-big">${whenBig(e)}</p>
        <p class="when-small">${escapeHtml(whenSmall(e))}</p>
        <h2 id="pickTitle" tabindex="-1">${escapeHtml(e.title)}</h2>
        <p class="where">${where}</p>
        <p class="price ${e.price === 0 ? "free" : ""}">${priceLabel(e) === "Price: ask the host" && e.url
          ? `<a href="${escapeHtml(e.url)}" target="_blank" rel="noopener">Price: see the host's page ↗</a>`
          : priceLabel(e)}${e.priceNote ? ` <span>· ${escapeHtml(e.priceNote)}</span>` : ""}</p>
        ${e.soldOut ? '<p class="lead-note sold">Sold out</p>' : ""}
        ${e.confidence === "strong" ? `<p class="lead-note">${e.sessions ? `Announced by ${escapeHtml(e.announcedBy || "the performer")}, not yet on the venue's own calendar.` : "Details come from recent listings, not the place's own website."} Confirm before you go.</p>` : ""}
        ${hostLine(e, place)}
        ${e.tags && e.tags.length ? `<p class="tags">${tagChips(e)}</p>` : ""}
        <p class="desc">${escapeHtml(e.description)}</p>
        ${CARE_NOTE.includes(e.category) ? '<p class="care-note">Not medical advice. If you have a health condition or are pregnant, check with your doctor first.</p>' : ""}

        <div class="go-panel${place ? " visit" : ""}" id="goPanel"${place ? "" : " hidden"}>
          <p class="go-title">${place ? "Plan your visit" : "Nice. Here's what you need:"}</p>
          ${place && e.hours ? `<details class="hours-box"><summary>All hours</summary>${hoursTable(e)}</details>` : ""}
          <div class="go-actions">
            ${e.sessions ? '<button type="button" class="go-btn" data-act="calendar"><span aria-hidden="true">📅</span> Add to my calendar</button>' : ""}
            <a class="go-btn" href="${dirUrl}" target="_blank" rel="noopener"><span aria-hidden="true">📍</span> Directions</a>
            ${place ? `<a class="go-btn" href="${mapUrl}" target="_blank" rel="noopener"><span aria-hidden="true">⭐</span> Reviews, photos &amp; map</a>` : ""}
            ${e.menu ? `<a class="go-btn" href="${escapeHtml(e.menu)}" target="_blank" rel="noopener"><span aria-hidden="true">🍽️</span> Menu</a>` : ""}
            ${e.url ? `<a class="go-btn" href="${escapeHtml(e.url)}" target="_blank" rel="noopener"><span aria-hidden="true">${place ? "🌐" : "🎟️"}</span> ${e.sessions ? "Sign up / details" : place ? "Website" : "Book / see schedule"}</a>` : ""}
            <button type="button" class="go-btn" data-act="share"><span aria-hidden="true">💬</span> Send to a friend</button>
            ${e.phone ? `<a class="go-btn" href="tel:${escapeHtml(e.phone.replace(/[^\d+]/g, ""))}"><span aria-hidden="true">📞</span> Call ${escapeHtml(e.phone)}</a>` : ""}
          </div>
          <p class="confirm">Details can change, so a quick check is always a good idea${e.url ? ` — <a href="${escapeHtml(e.url)}" target="_blank" rel="noopener">see the host's page</a>` : ""}${e.phone ? ` or call ${escapeHtml(e.phone)}` : ""}.</p>
        </div>
      </div>
      <div class="pick-actions${place ? " two" : ""}${state.index > 0 ? " with-back" : ""}">
        ${state.index > 0 ? '<button type="button" class="act act-back" data-act="prev" aria-label="Back to the previous one">‹ Back</button>' : ""}
        <button type="button" class="act ${isSaved ? "on" : ""}" data-act="save" aria-pressed="${isSaved}">
          <span aria-hidden="true">${isSaved ? "♥" : "♡"}</span> ${isSaved ? "Saved" : "Save"}
        </button>
        ${place ? "" : `<button type="button" class="act" data-act="go" aria-expanded="false" aria-controls="goPanel">Plan my visit</button>`}
        <button type="button" class="act act-next" data-act="next">${state.index + 1 < total ? "Next" : "Done"} <span aria-hidden="true">→</span></button>
      </div>`;
    afterRender(focusTitle);
  }

  function afterRender(focusTitle) {
    const card = $("pickCard");
    if (!reduceMotion) { card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter"); }
    if (focusTitle) $("pickTitle")?.focus({ preventScroll: true });
    updateSavedPill();
  }

  // ---------- browse by area & day ----------
  // ---------- "Good near [town]": one calm page per town ----------
  const townSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const townBySlug = (slug) => allTowns.find((t) => townSlug(t.name) === slug);
  function renderTown(t) {
    const mins = (e) => Math.round(distanceMiles(t, e) * 1.7 + 4);
    const near = (e) => e.lat != null && mins(e) <= NEAR_MIN;
    const minsText = (e) => { const m = mins(e); return m < 6 ? "right in town" : `~${m} min`; };
    const today = startOfDay(now);
    const w = weekendWindow();
    const nextOf = (e) => e.sessions && e.sessions.find((x) => x.end > now);
    const upcoming = events.filter((e) => near(e) && nextOf(e)).map((e) => ({ e, s: nextOf(e) }));
    const tonight = upcoming.filter((x) => x.s.start < addDays(today, 1) && x.s.start.getHours() >= 16 || (x.s.start <= now && x.s.end > now));
    const tonightIds = new Set(tonight.map((x) => x.e.id));
    const weekend = events.filter((e) => near(e) && !tonightIds.has(e.id))
      .map((e) => ({ e, s: e.sessions && e.sessions.find((x) => x.end > w.from && x.start < w.to) })).filter((x) => x.s);
    const weekendIds = new Set(weekend.map((x) => x.e.id));
    const soon = upcoming.filter((x) => !tonightIds.has(x.e.id) && !weekendIds.has(x.e.id) && x.s.start < addDays(today, 14) && !x.e.weekly && !x.e.weeklyMany);
    const WANDER = ["cafe", "bakery", "shop", "trail", "walk", "hike", "salt"];
    const wander = events.filter((e) => !e.sessions && near(e) && WANDER.includes(e.category)).sort((a, b) => mins(a) - mins(b));
    const bySoon = (a, b) => a.s.start - b.s.start;
    const row = (e, when) => `<li><a class="row" href="#/e/${encodeURIComponent(e.id)}">
        <span class="row-time small">${when}</span>
        <span class="row-main">
          <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
          <span class="row-meta">${[e.venue && !e.title.startsWith(e.venue) ? e.venue : "", e.city.replace(/, MA$/, ""), minsText(e)].filter(Boolean).map(escapeHtml).join(" · ")}</span>
          <span class="row-cat">${escapeHtml(catLabel(e.category))}${e.weekly || e.weeklyMany ? " · weekly" : e.monthly ? " · monthly" : ""}</span>
        </span>
        <span class="row-arrow" aria-hidden="true">›</span>
      </a></li>`;
    const whenOf = (x) => { const d = startOfDay(x.s.start); const wd = dayWord(d); return `${wd === "Today" ? "Today" : wd.split(",")[0]}<br>${x.e.allDay ? "All day" : shortTime(x.s.start)}`; };
    const section = (id, title, note, items, max, render) => {
      if (!items.length) return "";
      const shown = items.slice(0, max), rest = items.slice(max);
      return `<section class="slot town-slot" id="${id}"><h3>${title}</h3>${note ? `<p class="town-note">${note}</p>` : ""}
        <ul class="rows">${shown.map(render).join("")}</ul>
        ${rest.length ? `<details class="town-more"><summary>Show ${rest.length} more</summary><ul class="rows">${rest.map(render).join("")}</ul></details>` : ""}
      </section>`;
    };
    const wanderWhen = (e) => {
      const st = openStatus(e);
      if (st && st.open) return "Open now";
      const sc = (e.schedule || "").toLowerCase();
      if (!sc || sc.includes("check")) return "Check hours";
      if (sc.startsWith("open daily") || sc.startsWith("daily")) return "Open daily";
      if (sc.includes("dawn") || sc.includes("sunrise") || sc.includes("dusk")) return "Daylight hours";
      return st ? "Closed now" : "Check hours";
    };
    $("townTitle").textContent = `Good near ${t.name}`;
    $("townLede").innerHTML = `Everything within about ${driveLabel()} of ${escapeHtml(t.name)}. Drive times are rough estimates, without traffic. · <a href="#/browse" class="inline-link">pick another town</a>`;
    $("townDrive").innerHTML = driveChoice();
    const total = tonight.length + weekend.length + soon.length + wander.length;
    $("townPageList").innerHTML = (total ? "" : `<div class="nothing"><p class="nothing-title">Nothing listed near ${escapeHtml(t.name)} yet — we're growing.</p></div>`) +
      section("tTonight", now.getHours() >= 21 ? "Still going tonight" : "Tonight", "", tonight.sort(bySoon), 6, (x) => row(x.e, x.e.allDay ? "All day" : shortTime(x.s.start))) +
      section("tWeekend", "This weekend", "", weekend.sort(bySoon), 8, (x) => row(x.e, whenOf(x))) +
      section("tSoon", "Coming up in the next two weeks", "One-time events — weekly nights are in the sections above and on the calendar.", soon.sort(bySoon), 8, (x) => row(x.e, whenOf(x))) +
      section("tWander", "Wander anytime", "Cozy cafés, little shops and trails, closest first.", wander, 8, (e) => row(e, escapeHtml(wanderWhen(e))));
    $("townShare").dataset.town = t.name;
  }
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("#townShare");
    if (!b) return;
    const url = `${location.origin}${location.pathname}#/town/${townSlug(b.dataset.town)}`;
    const text = `What's good near ${b.dataset.town} 🌻`;
    try {
      if (navigator.share) { await navigator.share({ title: text, text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      b.textContent = "✓ Link copied — paste it in a text";
    } catch (_) { /* closed the share sheet */ }
  });

  const zipTown = (q) => {
    if (!/^\d{5}$/.test(q)) return null;
    const z = (window.GOOD_NEARBY_ZIPS || {})[q];
    if (!z) return null;
    const pt = { lat: z[0], lng: z[1] };
    const t = (z[2] && townByName(z[2])) || allTowns.reduce((b, x) => (distanceMiles(pt, x) < distanceMiles(pt, b) ? x : b), allTowns[0]);
    return t ? { name: t.name, label: z[2] || t.name } : null;
  };
  let townCounts = null;
  document.addEventListener("input", (ev) => {
    if (ev.target.id !== "townFind") return;
    const q = ev.target.value.trim().toLowerCase();
    const zt = zipTown(q);
    $("townZip").innerHTML = zt ? `<button type="button" class="btn btn-dark town-zip-btn" data-town="${escapeHtml(zt.name)}">📍 ${escapeHtml(q)} is ${escapeHtml(zt.label)} → See what's good near ${escapeHtml(zt.name)}</button>` : "";
    if (/^\d{5}$/.test(q) && !zt) $("townZip").innerHTML = `<p class="town-none">We don't know that ZIP yet — try your town's name instead.</p>`;
    if (q && !/^\d+$/.test(q)) $("townList").open = true;
    let shown = 0;
    document.querySelectorAll(".town-btn").forEach((b) => { const ok = !q || /^\d+$/.test(q) || b.dataset.town.toLowerCase().includes(q); b.hidden = !ok; if (ok) shown++; });
    $("townNone").hidden = shown > 0 || /^\d+$/.test(q);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.target.id !== "townFind" || ev.key !== "Enter") return;
    const first = document.querySelector(".town-zip-btn") || [...document.querySelectorAll(".town-btn")].find((b) => !b.hidden);
    if (first) { ev.preventDefault(); first.click(); }
  });
  function renderBrowse() {
    $("areaList").innerHTML = AREAS.map((a) => {
      const names = AREA_PREVIEW[a.id] || a.towns.slice(0, 8).map((t) => t.name);
      const hoods = new Set(["Allston", "Jamaica Plain", "Dorchester", "Brighton", "Roslindale", "West Roxbury", "Hyde Park", "Roxbury", "South Boston", "East Boston", "Charlestown", "Mattapan", "Back Bay", "South End", "North End", "Fenway", "Seaport"]);
      const more = a.towns.filter((t) => !names.includes(t.name) && t.name !== "Boston" && !(a.id === "boston-area" && hoods.has(t.name))).length;
      return `<button type="button" class="area${a.id === browseArea ? " on" : ""}" data-area="${a.id}" aria-pressed="${a.id === browseArea}">
        <span class="area-name">${escapeHtml(a.area)}</span>
        <span class="area-towns">${a.id === "all"
          ? `All four areas together: ${allTowns.length} towns &amp; Boston neighborhoods`
          : `${escapeHtml(names.join(", "))}${more > 0 ? ` + ${more} more` : ""}`}</span>
      </button>`;
    }).join("");
    // Pick your town: type it, or open the A–Z list. Tapping one opens "Good near [town]".
    const towns = [...new Map(allTowns.map((t) => [t.name, t])).values()].sort((x, y) => x.name.localeCompare(y.name));
    const typed = ($("townFind") && $("townFind").value) || "";
    // How many good things are within the chosen drive of each town (upcoming events + places).
    if (!townCounts) {
      const live = events.filter((e) => e.lat != null && (!e.sessions || e.sessions.some((x) => x.end > now)));
      townCounts = new Map(towns.map((t) => [t.name, live.filter((e) => distanceMiles(t, e) * 1.7 + 4 <= NEAR_MIN).length]));
    }
    const q = typed.trim().toLowerCase();
    $("townPick").innerHTML = `
      <label class="visually-hidden" for="townFind">Type your town or ZIP</label>
      <input id="townFind" class="town-find" placeholder="📍 Type your town or ZIP…" autocomplete="off" inputmode="search" value="${escapeHtml(typed)}">
      <div id="townZip"></div>
      <details class="town-list" id="townList"${q ? " open" : ""}>
        <summary>Or see all ${towns.length} towns, A–Z</summary>
        <p class="town-find-hint">The number is how many good things are within about ${driveLabel()}.</p>
        <div class="town-grid">${towns.map((t) => {
          const on = origin && origin.name === t.name;
          const hide = q && !t.name.toLowerCase().includes(q);
          return `<button type="button" class="town-btn${on ? " on" : ""}" data-town="${escapeHtml(t.name)}" aria-pressed="${!!on}"${hide ? " hidden" : ""}><span>${escapeHtml(t.name)}</span><span class="town-n">${townCounts.get(t.name)}</span></button>`;
        }).join("")}</div>
        <p class="town-none" id="townNone" hidden>No match — try a nearby town or your ZIP code.</p>
        <p class="town-group-note">Not on the list? Pick the closest town — things within about ${driveLabel()} show up too.</p>
      </details>`;

    if (!browseArea) {
      $("dayHint").textContent = "Tap an area above, then the days will appear here.";
      $("dayGrid").innerHTML = "";
      $("otherDate").closest(".other-day").hidden = true;
      return;
    }
    $("dayHint").textContent = `${origin && origin.name ? `Near ${origin.name}. ` : ""}The number shows how many good things are on in ${areaById.get(browseArea).area === "Everywhere" ? "the whole region" : areaById.get(browseArea).area}.`;
    $("otherDate").closest(".other-day").hidden = false;
    const today = startOfDay(now);
    const cells = [];
    for (let i = 0; i < 14; i++) {
      const d = addDays(today, i);
      const n = eventsOn(browseArea, d).length;
      const label = i === 0 ? "Today" : i === 1 ? "Tmrw" : DAYS[d.getDay()].slice(0, 3);
      const newMonth = i === 0 || d.getDate() === 1;
      cells.push(`<button type="button" class="day${n ? "" : " empty"}${d.getDay() === 0 || d.getDay() === 6 ? " weekend" : ""}" data-date="${ymd(d)}"
          aria-label="${longFmt.format(d)}: ${n ? `${n} thing${n === 1 ? "" : "s"}` : "nothing listed yet"}">
        <span class="day-name">${label}</span>
        <span class="day-num">${d.getDate()}</span>
        ${newMonth ? `<span class="day-mon">${monFmt.format(d)}</span>` : ""}
        <span class="day-count">${n || "·"}</span>
      </button>`);
    }
    $("dayGrid").innerHTML = cells.join("");
    $("otherDate").min = ymd(today);
    $("otherDate").value = "";
  }

  let dayView = { area: null, day: null };

  function renderDay(areaId, day) {
    dayView = { area: areaId, day };
    const a = areaById.get(areaId);
    const w = dayWord(day);
    // "December\u00a06": the date never breaks apart
    $("dayTitle").textContent = (w === "Today" || w === "Tomorrow" ? `${w} · ${longFmt.format(day)}` : longFmt.format(day)).replace(/ (\d+)$/, "\u00a0$1");
    $("dayArea").innerHTML = `In <strong>${escapeHtml(a.area)}</strong> · <a href="#/browse" class="inline-link">change</a>${origin && origin.name
      ? `<span class="drive-from">Drive times are rough estimates from ${escapeHtml(origin.name)}, without traffic.</span>` : ""}`;
    document.querySelector('[data-shift="-1"]').disabled = day <= startOfDay(now);

    const list = eventsOn(areaId, day);
    const ongoing = ongoingIn(areaId);
    const row = (e, i, time, extra) => {
      const meta = [e.venue, e.city.replace(/, MA$/, ""), milesText(e), priceLabel(e) === "Price: ask the host" ? "" : priceLabel(e)]
        .filter(Boolean).map(escapeHtml).join(" · ");
      return `<li><button type="button" class="row" data-dayopen="${i}">
        <span class="row-time${extra ? " small" : ""}">${time}</span>
        <span class="row-main">
          <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
          <span class="row-meta">${meta}</span>
          ${extra ? "" : `<span class="row-cat">${escapeHtml(catLabel(e.category))}${e.weekly || e.weeklyMany ? " · weekly" : e.monthly ? " · monthly" : ""}</span>`}
          ${e.tags && e.tags.length ? `<span class="row-tags">${tagChips(e)}</span>` : ""}
        </span>
        <span class="row-arrow" aria-hidden="true">›</span>
      </button></li>`;
    };
    const hour = (x) => (x.e.allDay ? -1 : x.s.start.getHours());
    const slot = (title, items) => items.length ? `<section class="slot"><h3>${title}</h3><ul class="rows">${
      items.map((x) => row(x.e, list.indexOf(x), x.e.allDay ? "All day" : shortTime(x.s.start))).join("")}</ul></section>` : "";

    let html = "";
    if (list.length) {
      html += slot("Happening all day", list.filter((x) => hour(x) === -1));
      html += slot("Morning", list.filter((x) => hour(x) >= 0 && hour(x) < 12));
      html += slot("Afternoon", list.filter((x) => hour(x) >= 12 && hour(x) < 17));
      html += slot("Evening", list.filter((x) => hour(x) >= 17));
    } else {
      html += `<div class="nothing">
        <p class="nothing-title">Nothing listed in ${escapeHtml(a.area === "Everywhere" ? "the region" : a.area)} this day — yet.</p>
        ${nextBusyDay(areaId, day)}
        ${areaId !== "all" && eventsOn("all", day).length ? `<p><a class="inline-link" href="#/day/all/${ymd(day)}">See ${eventsOn("all", day).length} thing${eventsOn("all", day).length === 1 ? "" : "s"} elsewhere this day →</a></p>` : ""}
      </div>`;
    }
    if (ongoing.length) {
      html += `<details class="ongoing">
        <summary>Also open most days in ${escapeHtml(a.area === "Everywhere" ? "the region" : a.area)} <span>${ongoing.length} place${ongoing.length === 1 ? "" : "s"} — classes &amp; appointments</span></summary>
        <ul class="rows">${ongoing.map((e, i) => row(e, list.length + i, escapeHtml(e.schedule || "Ongoing"), true)).join("")}</ul>
      </details>`;
    }
    $("dayList").innerHTML = html;
    if (!reduceMotion) { const el = $("dayList"); el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }
  }

  function nextBusyDay(areaId, from) {
    for (let i = 1; i <= 90; i++) {
      const d = addDays(from, i);
      const n = eventsOn(areaId, d).length;
      if (n) return `<button type="button" class="btn btn-dark" data-goto="${ymd(d)}">Next good thing: ${dayWord(d)}${dayWord(d).includes(",") ? "" : `, ${mdFmt.format(d)}`} (${n}) →</button>`;
    }
    return "";
  }

  // The day's events (then ongoing places) as a one-at-a-time deck.
  // ---------- Wander somewhere cozy: an organized list of places ----------
  let wanderArea = "all";
  const WANDER_GROUPS = [
    { title: "Coffee + a little wander", note: "garden centers, farms, harbors & brooks", test: (e) => e.category !== "shop" && (e.tags || []).includes("outdoors") },
    { title: "Cozy cafés & bakeries", note: "", test: (e) => e.category !== "shop" && !(e.tags || []).includes("outdoors") },
    { title: "Little shops", note: "crystals, books & herbs", test: (e) => e.category === "shop" },
  ];
  function wanderList(areaId) {
    const places = events.filter((e) => !e.sessions && isPlace(e) && inArea(e, areaId));
    const rank = (e) => { const st = openStatus(e); return st ? (st.open ? 0 : 1) : 2; };
    // Knowing where someone is, nearest comes first (open now only breaks ties); otherwise open-now first.
    const order = origin
      ? (a, b) => distanceMiles(origin, a) - distanceMiles(origin, b) || rank(a) - rank(b)
      : (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title);
    const groups = WANDER_GROUPS.map((g) => ({ ...g, items: places.filter(g.test).sort(order) })).filter((g) => g.items.length);
    if (origin) groups.sort((a, b) => distanceMiles(origin, a.items[0]) - distanceMiles(origin, b.items[0]));
    return groups;
  }
  const wanderDeck = (areaId) => wanderList(areaId).flatMap((g) => g.items.map((e) => e.id));

  function renderWander(areaId) {
    wanderArea = areaId;
    $("wanderLede").textContent = origin
      ? "Independent cafés, bakeries and little shops, closest to you first."
      : "Independent cafés, bakeries and little shops. What's open right now is at the top.";
    areaHead($("wanderAreas"), areaId, "wanderarea");
    const groups = wanderList(areaId);
    const fartherN = areaId === "near" ? wanderDeck("nearall").length - wanderDeck("near").length : 0;
    let i = 0;
    $("wanderList").innerHTML = groups.map((g, gi) => `<section class="slot"><h3>${escapeHtml(g.title)}${g.note ? ` <span>${escapeHtml(g.note)}</span>` : ""}</h3><ul class="rows">${
      g.items.map((e, k) => {
        const st = openStatus(e);
        const status = st ? `<span class="row-time small ${st.open ? "is-open" : "is-closed"}">${st.open ? "Open now" : "Closed"}${st.open ? `<br><span class="sub">${escapeHtml(st.text.replace("Open now · ", ""))}</span>` : ""}</span>`
          : `<span class="row-time small is-unknown">See hours</span>`;
        const meta = [e.city.replace(/, MA$/, ""), milesText(e)].filter(Boolean).map(escapeHtml).join(" · ");
        return `<li${k >= 5 ? ' class="more" hidden' : ""}><button type="button" class="row" data-wanderopen="${i++}">
          ${status}
          <span class="row-main">
            <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
            <span class="row-meta">${meta}</span>
            <span class="row-cat">${escapeHtml(catLabel(e.category))}${e.menu ? " · menu" : ""}</span>
          </span>
          <span class="row-arrow" aria-hidden="true">›</span>
        </button></li>`;
      }).join("")}</ul>${g.items.length > 5 ? `<button type="button" class="show-more" data-showmore>Show ${g.items.length - 5} more</button>` : ""}</section>`).join("") + (groups.length ? fartherLink(areaId, fartherN, "#/wander/nearall") : "") || (areaId === "near"
      ? `<div class="nothing"><p class="nothing-title">No cozy spots within ${driveLabel()} of ${nearPlace()} yet.</p>${fartherLink(areaId, fartherN, "#/wander/nearall")}</div>`
      : `<div class="nothing"><p class="nothing-title">No cozy spots listed here yet.</p><p><a class="inline-link" href="#/wander/all">See everywhere →</a></p></div>`);
  }

  // ---------- Collections: every upcoming thing about a theme, e.g. #/find/halloween ----------
  const COLLECTIONS = window.GOOD_NEARBY_COLLECTIONS || [];
  // The end of a collection's season: the next time its `to` date comes round (handles Dec → Jan).
  function seasonEnd(c, from) {
    const [m, d] = c.to.split("-").map(Number);
    let end = new Date(from.getFullYear(), m - 1, d + 1);
    if (end <= from) end = new Date(from.getFullYear() + 1, m - 1, d + 1);
    return end;
  }
  function inSeason(c, d) {
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    const num = (s) => Number(s.replace("-", ""));
    const a = num(c.from), b = num(c.to);
    return a <= b ? md >= a && md <= b : md >= a || md <= b;
  }
  function collectionFor(key) {
    const c = COLLECTIONS.find((x) => x.id === key);
    if (c) return c;
    const word = key.replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 40);
    if (!word) return null;
    return { id: key, emoji: "🔎", title: `Good things: “${word}”`, match: new RegExp(word.replace(/[-']/g, "\\$&"), "i") };
  }
  function collectionItems(c, areaId) {
    const until = c.to ? seasonEnd(c, startOfDay(now)) : addDays(startOfDay(now), 90);
    return events
      .filter((e) => e.sessions && inArea(e, areaId) && c.match.test(`${e.title} ${e.description || ""}`))
      .map((e) => ({ e, s: e.sessions.find((x) => x.end > now && x.start < until) }))
      .filter((x) => x.s)
      .sort((a, b) => a.s.start - b.s.start);
  }
  const findDeck = (key, areaId) => { const c = collectionFor(key); return c ? collectionItems(c, areaId).map((x) => x.e.id) : []; };
  let findView = { key: "", area: "all" };
  function renderFind(key, areaId) {
    const c = collectionFor(key);
    findView = { key, area: areaId };
    $("findTitle").textContent = c ? `${c.emoji} ${c.title}` : "Nothing to show";
    const items = c ? collectionItems(c, areaId) : [];
    $("findLede").textContent = items.length
      ? `${items.length} upcoming thing${items.length === 1 ? "" : "s"}${c.blurb ? ` — ${c.blurb}` : ""}. Soonest first.`
      : "";
    areaHead($("findAreas"), areaId, "findarea");
    const fartherN = c && areaId === "near" ? collectionItems(c, "nearall").length - items.length : 0;
    const days = new Map();
    items.forEach((x, i) => {
      const d = startOfDay(x.s.start < now ? now : x.s.start), k = ymd(d);
      if (!days.has(k)) days.set(k, { d, rows: [] });
      days.get(k).rows.push({ ...x, i });
    });
    $("findList").innerHTML = [...days.values()].map(({ d, rows }) => {
      const w = dayWord(d);
      return `<section class="slot"><h3>${escapeHtml(w.includes(",") ? w : `${w} · ${mdFmt.format(d)}`)}</h3><ul class="rows">${rows.map(({ e, s, i }) => {
        const meta = [e.venue, e.city.replace(/, MA$/, ""), milesText(e), priceLabel(e) === "Price: ask the host" ? "" : priceLabel(e)].filter(Boolean).map(escapeHtml).join(" · ");
        return `<li><button type="button" class="row" data-findopen="${i}">
          <span class="row-time">${e.allDay ? "All day" : shortTime(s.start)}</span>
          <span class="row-main">
            <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
            <span class="row-meta">${meta}</span>
            <span class="row-cat">${escapeHtml(catLabel(e.category))}</span>
          </span>
          <span class="row-arrow" aria-hidden="true">›</span>
        </button></li>`;
      }).join("")}</ul></section>`;
    }).join("") + (items.length ? fartherLink(areaId, fartherN, `#/find/${encodeURIComponent(key)}/nearall`) : "") || (areaId === "near"
      ? `<div class="nothing"><p class="nothing-title">Nothing coming up within ${driveLabel()} of ${nearPlace()} — yet.</p>${fartherLink(areaId, fartherN, `#/find/${encodeURIComponent(key)}/nearall`)}</div>`
      : "") || `<div class="nothing"><p class="nothing-title">Nothing coming up${areaId !== "all" ? " in this area" : ""} — yet.</p>${areaId !== "all" ? `<p><a class="inline-link" href="#/find/${encodeURIComponent(key)}/all">See everywhere →</a></p>` : `<p><a class="inline-link" href="#/browse">Browse the full calendar →</a></p>`}</div>`;
  }
  // ---------- Get outside: trails, rail trails & bike paths (listings with a `trail` field) ----------
  let outsideArea = "all";
  const OUTSIDE_GROUPS = [
    { kind: "rail", title: "Rail trails & bike paths", note: "flat & easy, great for strollers and bikes" },
    { kind: "loop", title: "Easy loops, ponds & gardens", note: "" },
    { kind: "woods", title: "Woods, hills & longer hikes", note: "" },
  ];
  function outsideList(areaId) {
    const places = events.filter((e) => e.trail && !e.sessions && inArea(e, areaId));
    const order = (a, b) => (origin ? distanceMiles(origin, a) - distanceMiles(origin, b) : a.title.localeCompare(b.title));
    return OUTSIDE_GROUPS.map((g) => ({ ...g, items: places.filter((e) => e.trail === g.kind).sort(order) })).filter((g) => g.items.length);
  }
  const outsideDeck = (areaId) => outsideList(areaId).flatMap((g) => g.items.map((e) => e.id));
  function renderOutside(areaId) {
    outsideArea = areaId;
    areaHead($("outsideAreas"), areaId, "outsidearea");
    const fartherN = areaId === "near" ? outsideDeck("nearall").length - outsideDeck("near").length : 0;
    let i = 0;
    const oGroups = outsideList(areaId);
    $("outsideList").innerHTML = oGroups.map((g) => `<section class="slot"><h3>${escapeHtml(g.title)}${g.note ? ` <span>${escapeHtml(g.note)}</span>` : ""}</h3><ul class="rows">${
      g.items.map((e, k) => {
        const meta = [e.city.replace(/, MA$/, ""), milesText(e), e.price === 0 ? "Free" : ""].filter(Boolean).map(escapeHtml).join(" · ");
        return `<li${k >= 6 ? ' class="more" hidden' : ""}><button type="button" class="row" data-outsideopen="${i++}">
          <span class="row-time small">${e.miles ? `${e.miles} mi` : "🌲"}${e.surface ? `<br><span class="sub">${escapeHtml(e.surface)}</span>` : ""}</span>
          <span class="row-main">
            <span class="row-title">${escapeHtml(e.title)}${saved.has(e.id) ? ' <span class="row-saved" aria-label="saved">♥</span>' : ""}</span>
            <span class="row-meta">${meta}</span>
          </span>
          <span class="row-arrow" aria-hidden="true">›</span>
        </button></li>`;
      }).join("")}</ul>${g.items.length > 6 ? `<button type="button" class="show-more" data-showmore>Show ${g.items.length - 6} more</button>` : ""}</section>`).join("") + (oGroups.length ? fartherLink(areaId, fartherN, "#/outside/nearall") : "")
      || (areaId === "near"
        ? `<div class="nothing"><p class="nothing-title">No trails listed within ${driveLabel()} of ${nearPlace()} yet.</p>${fartherLink(areaId, fartherN, "#/outside/nearall")}</div>`
        : `<div class="nothing"><p class="nothing-title">Nothing listed in this area yet.</p><p><a class="inline-link" href="#/outside/all">See everywhere →</a></p></div>`);
  }

  const dayDeck = (areaId, day) => [...eventsOn(areaId, day).map((x) => x.e.id), ...ongoingIn(areaId).map((e) => e.id)];
  const goDay = (areaId, d) => { location.hash = `#/day/${areaId}/${ymd(d)}`; };

  function renderWeekend() {
    const w = weekendWindow();
    const sun = addDays(w.friday, 2);
    $("weekendPreviewTitle").textContent = `This weekend's good things · ${mdFmt.format(w.friday)}–${sun.getDate()}`;
    const picks = weekendPicks();
    if (!picks.length) {
      $("weekendList").innerHTML = `<p class="hint-static">Nothing listed for this weekend yet. Sign up and you'll be first to get our weekly picks.</p>`;
      return;
    }
    const groups = new Map();
    picks.forEach((x, i) => {
      const d = x.s.start < w.from ? w.from : x.s.start;
      const label = d.getDay() === 5 ? "Friday evening" : DAYS[d.getDay()];
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push({ ...x, i });
    });
    $("weekendList").innerHTML = [...groups].map(([label, items]) => `<section class="slot"><h3>${label}</h3><ul class="rows">${
      items.map(({ e, s, i }) => `<li><button type="button" class="row" data-weekopen="${i}">
        <span class="row-time">${e.allDay ? "All day" : shortTime(s.start)}</span>
        <span class="row-main">
          <span class="row-title">${escapeHtml(e.title)}</span>
          <span class="row-meta">${[e.venue, e.city.replace(/, MA$/, ""), priceLabel(e) === "Price: ask the host" ? "" : priceLabel(e)].filter(Boolean).map(escapeHtml).join(" · ")}</span>
          <span class="row-cat">${escapeHtml(catLabel(e.category))}</span>
        </span>
        <span class="row-arrow" aria-hidden="true">›</span>
      </button></li>`).join("")}</ul></section>`).join("");
  }

  // ---------- Share something good (hosts, and people recommending things they love) ----------
  let submitArea = null;

  // Hosts give us the details; someone recommending a thing just tells us about it.
  function applyWho(form) {
    const host = (form.elements.who.value || "host") === "host";
    form.querySelectorAll("[data-for]").forEach((el) => { el.hidden = (el.dataset.for === "host") !== host; });
    for (const name of ["url", "contactName", "contactEmail"]) form.elements[name].required = host;
  }

  function renderSubmit() {
    $("submitDone").hidden = true;
    $("submitForm").hidden = false;
    $("submitAreas").innerHTML = AREAS.filter((a) => a.id !== "all").map((a) =>
      `<button type="button" class="area${a.id === submitArea ? " on" : ""}" data-submitarea="${a.id}" aria-pressed="${a.id === submitArea}">
        <span class="area-name">${escapeHtml(a.area)}</span>
        <span class="area-towns">${escapeHtml(a.towns.slice(0, 4).map((t) => t.name).join(", "))}…</span>
      </button>`).join("");
    $("submitRest").hidden = !submitArea;
    applyWho($("submitForm"));
    const towns = submitArea ? areaById.get(submitArea).towns : allTowns;
    $("submitTowns").innerHTML = towns.map((t) => `<option value="${escapeHtml(t.name)}">`).join("");
  }

  const slug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

  // Build a ready-to-paste entry for data/events.js from the form.
  function buildEntry(f) {
    const v = (k) => (f.get(k) || "").toString().trim();
    const town = v("town");
    const t = townByName(town)
      || (submitArea && areaById.get(submitArea).towns[0]);
    const kind = v("kind");
    const entry = { id: "", title: v("title"), category: v("category") || "TODO" };
    if (kind === "once" && !v("date")) {
      entry.start = "TODO-YYYY-MM-DDTHH:MM";
    } else if (kind === "once") {
      entry.start = v("time") ? `${v("date")}T${v("time")}` : v("date");
      if (v("endTime") && v("time")) entry.end = `${v("date")}T${v("endTime")}`;
    } else if (kind === "weekly") {
      entry.weekly = { day: v("day"), time: v("wTime"), ...(v("wEndTime") ? { endTime: v("wEndTime") } : {}), from: v("from"), until: v("until") };
    } else {
      entry.schedule = v("schedule");
    }
    Object.assign(entry, {
      venue: v("venue") || "TODO", address: v("address") || "TODO", city: `${town}, MA`,
      lat: t ? t.lat : null, lng: t ? t.lng : null,
      price: f.get("free") ? 0 : (v("price") && !isNaN(parseFloat(v("price"))) ? parseFloat(v("price")) : null),
    });
    if (v("priceNote")) entry.priceNote = v("priceNote");
    Object.assign(entry, { host: v("host"), description: v("description") || "TODO — see the link", url: v("url") });
    if (v("phone")) entry.phone = v("phone");
    entry.id = slug(`${entry.title} ${town} ${kind === "once" ? v("date") : ""}`);
    return entry;
  }

  function validateSubmit(form) {
    const f = new FormData(form);
    const v = (k) => (f.get(k) || "").toString().trim();
    const missing = [];
    for (const el of form.querySelectorAll("[required]")) {
      if (el.closest("[hidden]")) continue;
      if (el.type === "checkbox" ? !el.checked : !el.value.trim()) missing.push(el);
    }
    for (const name of ["url", "updatesUrl"]) {
      const el = form.elements[name];
      if (el.value && !el.checkValidity()) missing.push(el);
    }
    const email = form.elements.contactEmail;
    if (email.value && !email.checkValidity()) missing.push(email);
    form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
    missing.forEach((el) => el.classList.add("invalid"));
    return missing;
  }

  async function sendSubmission(form) {
    const f = new FormData(form);
    if (f.get("_gotcha")) return true;                       // a bot filled the hidden field
    const entry = buildEntry(f);
    const areaName = areaById.get(submitArea).area;
    const tip = f.get("who") === "fan";
    const payload = {
      _subject: `${tip ? "New tip" : "New listing"} for Good Nearby: ${entry.title}`,
      area: areaName,
      ...Object.fromEntries([...f.entries()].filter(([k]) => k !== "_gotcha")),
      paste_into_events_js: JSON.stringify(entry, null, 2) + ",",
    };
    if (!SUBMISSIONS.formspreeId) return "not-configured";
    const res = await fetch(`https://formspree.io/f/${encodeURIComponent(SUBMISSIONS.formspreeId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  }

  function renderSaved() {
    const list = events.filter((e) => saved.has(e.id)).sort(bySoonest);
    $("savedLede").textContent = list.length
      ? "Saved on this device. Tap one to open it."
      : "Nothing saved yet. Tap ♡ Save on anything that looks good.";
    $("savedExtras").hidden = !list.length;
    $("sendSaved").innerHTML = '<span aria-hidden="true">📱</span> Text my saved list to myself';
    $("savedList").innerHTML = list.map((e) => `
      <li>
        <button type="button" class="saved-item" data-open="${escapeHtml(e.id)}">
          <span class="saved-when">${whenBig(e)}</span>
          <span class="saved-name">${escapeHtml(e.title)}</span>
          <span class="saved-where">${escapeHtml(e.venue)} · ${escapeHtml(e.city.replace(/, MA$/, ""))}</span>
        </button>
        <button type="button" class="saved-remove" data-unsave="${escapeHtml(e.id)}" aria-label="Remove ${escapeHtml(e.title)}">×</button>
      </li>`).join("");
    updateSavedPill();
  }

  // ---------- routing ----------
  const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");

  function route() {
    const hash = location.hash.replace(/^#\/?/, "");
    const parts = hash.split("/");
    const [kind, arg, idx] = parts;

    if (kind === "m" && arg) {
      state.day = null;
      if (state.mood !== arg || !state.deck.length) {
        state.mood = arg;
        state.deck = buildDeck(arg);
        showList = pickView === "list";
      }
      state.base = `#/m/${arg}`;
      state.back = arg === "saved" ? { href: "#/saved", label: "← Back to saved" }
        : arg === "weekend" ? { href: "#/weekend", label: "← Back to Weekend Favorites" } : null;
      setPickBack();
      state.index = Math.min(Math.max(parseInt(idx, 10) || 0, 0), state.deck.length);
      showScreen("pick");
      renderPick(true);
      return;
    }
    if (kind === "d" && areaById.has(arg) && validDate(parts[2])) {
      const day = parseLocal(parts[2]);
      const key = `d:${arg}:${parts[2]}`;
      if (state.mood !== key || !state.deck.length) {
        state.mood = key;
        state.deck = dayDeck(arg, day);
      }
      state.day = day;
      state.base = `#/d/${arg}/${parts[2]}`;
      state.back = { href: `#/day/${arg}/${parts[2]}`, label: `← Back to ${dayWord(day)}` };
      setPickBack();
      state.index = Math.min(Math.max(parseInt(parts[3], 10) || 0, 0), state.deck.length);
      showScreen("pick");
      renderPick(true);
      return;
    }
    if (kind === "e" && arg && byId.has(decodeURIComponent(arg))) {
      state.mood = `e:${arg}`; state.deck = [decodeURIComponent(arg)];
      state.day = null; state.base = `#/e/${arg}`; state.back = null; setPickBack();
      state.index = 0; showScreen("pick"); renderPick(true);
      return;
    }
    if (kind === "fp" && arg && okArea(parts[2])) {
      const key = decodeURIComponent(arg), deckKey = `fp:${key}:${parts[2]}`;
      if (state.mood !== deckKey || !state.deck.length) { state.mood = deckKey; state.deck = findDeck(key, parts[2]); }
      state.day = null;
      state.base = `#/fp/${arg}/${parts[2]}`;
      state.back = { href: `#/find/${arg}/${parts[2]}`, label: "← Back to the list" };
      setPickBack();
      state.index = Math.min(Math.max(parseInt(parts[3], 10) || 0, 0), state.deck.length);
      showScreen("pick");
      renderPick(true);
      return;
    }
    if (kind === "op" && okArea(arg)) {
      const key = `op:${arg}`;
      if (state.mood !== key || !state.deck.length) { state.mood = key; state.deck = outsideDeck(arg); }
      state.day = null;
      state.base = `#/op/${arg}`;
      state.back = { href: `#/outside/${arg}`, label: "← Back to trails" };
      setPickBack();
      state.index = Math.min(Math.max(parseInt(parts[2], 10) || 0, 0), state.deck.length);
      showScreen("pick");
      renderPick(true);
      return;
    }
    if (kind === "p" && okArea(arg)) {
      const key = `p:${arg}`;
      if (state.mood !== key || !state.deck.length) { state.mood = key; state.deck = wanderDeck(arg); }
      state.day = null;
      state.base = `#/p/${arg}`;
      state.back = { href: `#/wander/${arg}`, label: "← Back to cozy places" };
      setPickBack();
      state.index = Math.min(Math.max(parseInt(parts[2], 10) || 0, 0), state.deck.length);
      showScreen("pick");
      renderPick(true);
      return;
    }
    state.day = null;
    if (kind === "wander") {
      const areaId = okArea(arg) ? arg : defaultArea();
      renderWander(areaId);
      showScreen("wander");
      $("wanderTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "outside") {
      renderOutside(okArea(arg) ? arg : defaultArea());
      showScreen("outside");
      $("outsideTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "find" && arg) {
      renderFind(decodeURIComponent(arg), okArea(parts[2]) ? parts[2] : (origin ? "near" : "all"));
      showScreen("find");
      $("findTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "submit") {
      renderSubmit();
      showScreen("submit");
      $("submitTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "weekend") {
      renderWeekend();
      fillAreaPicks();
      // Buttondown sends people back here: #/weekend/thanks after signing up, #/weekend/confirmed after confirming.
      const note = $("signupNote");
      // On these two pages the sign-up is already done, so hide the form (no accidental second sign-up)
      // and put the message right under the title.
      const done = arg === "thanks" || arg === "confirmed";
      note.classList.toggle("saved-note", done);
      $("signupForm").hidden = done;
      $("signupHelp").hidden = done;
      if (done) $("weekendTitle").insertAdjacentElement("afterend", note);
      if (arg === "thanks") note.innerHTML = "<strong>Almost done: check your email.</strong> We just sent you a message. Tap <strong>Confirm subscription</strong> in it and you're signed up. If it's not there in a minute, look in Spam or Promotions. You can close this tab.";
      else if (arg === "confirmed") note.innerHTML = "<strong>You're signed up.</strong> You'll get the first Weekend Favorites email when it starts. You can close this tab.";
      else { note.textContent = ""; $("signupForm").after(note); }
      showScreen("weekend");
      $("weekendTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "town" && townBySlug(arg)) {
      const t = townBySlug(arg);
      if (!origin || origin.name !== t.name) setOrigin({ lat: t.lat, lng: t.lng, name: t.name });
      renderTown(t);
      showScreen("town");
      $("townTitle").focus({ preventScroll: true });
      window.scrollTo(0, 0);
      updateSavedPill();
      return;
    }
    if (kind === "browse") {
      renderBrowse();
      showScreen("browse");
      $("browseTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "day" && areaById.has(arg)) {
      browseArea = arg;
      store("goodNearby.area", arg);
      const day = validDate(parts[2]) ? parseLocal(parts[2]) : startOfDay(now);
      renderDay(arg, day);
      showScreen("day");
      $("dayTitle").focus({ preventScroll: true });
      updateSavedPill();
      return;
    }
    if (kind === "saved") {
      const incoming = (arg || "").split(",").map((id) => { try { return decodeURIComponent(id); } catch (_) { return ""; } })
        .filter((id) => byId.has(id));
      const added = incoming.filter((id) => !saved.has(id));
      added.forEach((id) => saved.add(id));
      if (arg) {
        store("goodNearby.saved", [...saved]);
        history.replaceState(null, "", "#/saved");
        const gone = arg.split(",").length - incoming.length;
        $("savedNote").textContent = (added.length ? `Added ${added.length} from your link — they're saved on this device now.`
          : "Everything from your link is already saved here.") + (gone ? ` ${gone} ${gone === 1 ? "has" : "have"} already passed.` : "");
      }
      $("savedNote").hidden = !arg;
      showScreen("saved");
      renderSaved();
      $("savedTitle").setAttribute("tabindex", "-1");
      $("savedTitle").focus({ preventScroll: true });
      return;
    }
    state.mood = null;
    state.deck = [];
    showScreen("start");
    renderStart();
    updateSavedPill();
  }

  function setPickBack() {
    const link = $("pickBack");
    link.href = state.back ? state.back.href : "#/";
    link.textContent = state.back ? state.back.label : "← Start over";
  }

  // Moving between cards replaces the URL (so Back returns to the question, not every card).
  function goTo(index) {
    state.index = Math.min(Math.max(index, 0), state.deck.length);
    history.replaceState(null, "", `${state.base}/${state.index}`);
    renderPick(true);
  }

  // ---------- interactions ----------
  document.addEventListener("click", (ev) => {
    const view = ev.target.closest("[data-view]");
    if (view) {
      pickView = view.dataset.view; showList = pickView === "list";
      store("goodNearby.view", pickView);
      renderPick(true);
      return;
    }
    const pickOpen = ev.target.closest("[data-pickopen]");
    if (pickOpen) { showList = false; goTo(Number(pickOpen.dataset.pickopen)); window.scrollTo(0, 0); return; }
    const maxBtn = ev.target.closest("[data-maxmin]");
    if (maxBtn) {
      NEAR_MIN = Number(maxBtn.dataset.maxmin);
      store("goodNearby.maxMin", NEAR_MIN);
      townCounts = null; state.deck = [];
      const y = window.scrollY;
      if (screens.start && !screens.start.hidden) { renderWhere(); fillAreaPicks(); } else route();
      window.scrollTo(0, y);
      return;
    }
    const townBtn = ev.target.closest("[data-town]");
    if (townBtn) {
      const t = townByName(townBtn.dataset.town);
      if (t) location.hash = `#/town/${townSlug(t.name)}`;
      return;
    }
    const area = ev.target.closest("[data-area]");
    if (area) {
      browseArea = area.dataset.area;
      store("goodNearby.area", browseArea);
      renderBrowse();
      $("dayGrid").scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    const date = ev.target.closest("[data-date]");
    if (date && browseArea) { goDay(browseArea, parseLocal(date.dataset.date)); return; }
    const gotoBtn = ev.target.closest("[data-goto]");
    if (gotoBtn) { goDay(dayView.area, parseLocal(gotoBtn.dataset.goto)); return; }
    const shift = ev.target.closest("[data-shift]");
    if (shift && dayView.day) { goDay(dayView.area, addDays(dayView.day, Number(shift.dataset.shift))); return; }
    if (ev.target.closest("#submitAnother")) { ev.preventDefault(); renderSubmit(); $("submitTitle").focus(); return; }
    const subArea = ev.target.closest("[data-submitarea]");
    if (subArea) {
      submitArea = subArea.dataset.submitarea;
      renderSubmit();
      $("submitForm").elements.title.focus();
      return;
    }
    const weekOpen = ev.target.closest("[data-weekopen]");
    if (weekOpen) {
      state.mood = "weekend";
      state.deck = buildDeck("weekend");
      location.hash = `#/m/weekend/${weekOpen.dataset.weekopen}`;
      return;
    }
    const more = ev.target.closest("[data-showmore]");
    if (more) { more.closest(".slot").querySelectorAll("li.more").forEach((li) => { li.hidden = false; }); more.remove(); return; }
    const oArea = ev.target.closest("[data-outsidearea]");
    if (oArea) { location.hash = `#/outside/${oArea.dataset.outsidearea}`; return; }
    const oOpen = ev.target.closest("[data-outsideopen]");
    if (oOpen) { location.hash = `#/op/${outsideArea}/${oOpen.dataset.outsideopen}`; return; }
    const fArea = ev.target.closest("[data-findarea]");
    if (fArea) { location.hash = `#/find/${encodeURIComponent(findView.key)}/${fArea.dataset.findarea}`; return; }
    const fOpen = ev.target.closest("[data-findopen]");
    if (fOpen) { location.hash = `#/fp/${encodeURIComponent(findView.key)}/${findView.area}/${fOpen.dataset.findopen}`; return; }
    const wArea = ev.target.closest("[data-wanderarea]");
    if (wArea) { location.hash = `#/wander/${wArea.dataset.wanderarea}`; return; }
    const wOpen = ev.target.closest("[data-wanderopen]");
    if (wOpen) {
      state.deck = [];
      location.hash = `#/p/${wanderArea}/${wOpen.dataset.wanderopen}`;
      return;
    }
    const dayOpen = ev.target.closest("[data-dayopen]");
    if (dayOpen) {
      state.deck = [];
      location.hash = `#/d/${dayView.area}/${ymd(dayView.day)}/${dayOpen.dataset.dayopen}`;
      return;
    }

    const mood = ev.target.closest("[data-mood]");
    if (mood) {
      state.deck = [];                       // always build a fresh deck from the start screen
      const id = mood.dataset.mood;
      location.hash = id === "wander" ? "#/wander" : id === "outside" ? "#/outside" : `#/m/${id}/0`;
      return;
    }

    const act = ev.target.closest("[data-act]");
    if (act) {
      const e = byId.get(state.deck[state.index]);
      switch (act.dataset.act) {
        case "next": goTo(state.index + 1); break;
        case "farther": {
          const from = state.deck.length;
          state.deck = [...state.deck, ...state.farther];
          state.farther = [];
          state.showFar = true;
          if (showList) renderPick(false); else goTo(from);
          break;
        }
        case "prev": goTo(state.index - 1); break;
        case "save":
          if (saved.has(e.id)) saved.delete(e.id); else saved.add(e.id);
          store("goodNearby.saved", [...saved]);
          renderPick(false);
          break;
        case "go": {
          const panel = $("goPanel");
          panel.hidden = !panel.hidden;
          act.setAttribute("aria-expanded", String(!panel.hidden));
          act.classList.toggle("on", !panel.hidden);
          if (!panel.hidden) panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
          break;
        }
        case "calendar": downloadIcs(e); break;
        case "share": shareListing(e, act); break;
      }
      return;
    }

    const open = ev.target.closest("[data-open]");
    if (open) {
      state.mood = "saved";
      state.deck = buildDeck("saved");
      location.hash = `#/m/saved/${Math.max(state.deck.indexOf(open.dataset.open), 0)}`;
      return;
    }

    const send = ev.target.closest("#sendSaved");
    if (send) { sendSavedList(send); return; }

    const unsave = ev.target.closest("[data-unsave]");
    if (unsave) {
      saved.delete(unsave.dataset.unsave);
      $("savedNote").hidden = true;
      store("goodNearby.saved", [...saved]);
      renderSaved();
    }
  });

  // Keyboard: → next, ← back, S save (only while looking at a card).
  document.addEventListener("keydown", (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.closest("input, textarea, select")) return;
    if (document.body.dataset.screen === "day") {
      if (ev.key === "ArrowRight") { ev.preventDefault(); goDay(dayView.area, addDays(dayView.day, 1)); }
      else if (ev.key === "ArrowLeft" && dayView.day > startOfDay(now)) { ev.preventDefault(); goDay(dayView.area, addDays(dayView.day, -1)); }
      return;
    }
    if (document.body.dataset.screen !== "pick") return;
    if (ev.target.closest("input, textarea, select")) return;
    if (ev.key === "ArrowRight") { ev.preventDefault(); goTo(state.index + 1); }
    else if (ev.key === "ArrowLeft" && state.index > 0) { ev.preventDefault(); goTo(state.index - 1); }
    else if (ev.key.toLowerCase() === "s" && state.index < state.deck.length) $("pickCard").querySelector('[data-act="save"]')?.click();
  });

  // Swipe left for next, right for back.
  let touchX = null, touchY = null;
  $("pickCard").addEventListener("touchstart", (ev) => { touchX = ev.touches[0].clientX; touchY = ev.touches[0].clientY; }, { passive: true });
  $("pickCard").addEventListener("touchend", (ev) => {
    if (touchX === null) return;
    const dx = ev.changedTouches[0].clientX - touchX;
    const dy = ev.changedTouches[0].clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) goTo(state.index + 1);
    else if (state.index > 0) goTo(state.index - 1);
  });

  $("otherDate").addEventListener("change", (ev) => {
    if (ev.target.value && browseArea) goDay(browseArea, parseLocal(ev.target.value));
  });

  // Swipe on the day view to change days.
  let dayTouchX = null, dayTouchY = null;
  $("screenDay").addEventListener("touchstart", (ev) => { dayTouchX = ev.touches[0].clientX; dayTouchY = ev.touches[0].clientY; }, { passive: true });
  $("screenDay").addEventListener("touchend", (ev) => {
    if (dayTouchX === null) return;
    const dx = ev.changedTouches[0].clientX - dayTouchX;
    const dy = ev.changedTouches[0].clientY - dayTouchY;
    dayTouchX = dayTouchY = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) goDay(dayView.area, addDays(dayView.day, 1));
    else if (dayView.day > startOfDay(now)) goDay(dayView.area, addDays(dayView.day, -1));
  });

  // Hosts' form: show the right date fields, hide price when free, and send.
  const submitForm = $("submitForm");
  submitForm.addEventListener("change", (ev) => {
    if (ev.target.name === "who") applyWho(submitForm);
    if (ev.target.name === "kind") {
      submitForm.querySelectorAll(".when-fields").forEach((el) => { el.hidden = el.dataset.kind !== ev.target.value; });
    }
    if (ev.target.name === "free") submitForm.querySelector(".price-field").hidden = ev.target.checked;
    if (ev.target.classList.contains("invalid")) ev.target.classList.remove("invalid");
  });
  submitForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const missing = validateSubmit(submitForm);
    if (missing.length) {
      $("submitError").textContent = "A few details are still needed — they're outlined above.";
      missing[0].focus();
      return;
    }
    $("submitError").textContent = "";
    const btn = submitForm.querySelector(".submit-btn");
    btn.disabled = true;
    btn.textContent = "Sending…";
    let result;
    try { result = await sendSubmission(submitForm); } catch (_) { result = false; }
    btn.disabled = false;
    btn.textContent = "Send for review";
    if (result === false) {
      $("submitError").textContent = "Something went wrong sending that. Please try again in a moment.";
      return;
    }
    if (result === "not-configured") {
      $("submitDoneTitle").textContent = "Thank you — almost there!";
      $("submitDoneText").textContent = "Online listing is being set up this week, so your details haven't been sent yet. Please check back soon — we'd love to include you.";
    } else {
      $("submitDoneTitle").textContent = "Thank you — it's on its way!";
      $("submitDoneText").textContent = "We'll take a look and add it to Good Nearby, usually within a week.";
      submitForm.reset();
      submitForm.querySelectorAll(".when-fields").forEach((el) => { el.hidden = el.dataset.kind !== "once"; });
      submitForm.querySelector(".price-field").hidden = false;
      submitForm.querySelector(".more-details").open = false;
      applyWho(submitForm);
    }
    submitForm.hidden = true;
    $("submitDone").hidden = false;
    $("submitDoneTitle").focus();
    window.scrollTo(0, 0);
  });

  // Weekend Favorites sign-up (on the first screen and the Weekend Favorites page).
  // The chosen area is sent to Buttondown as a tag, so each area can get its own edition.
  function fillAreaPicks() {
    const near = browseArea && browseArea !== "all" ? browseArea : "";
    document.querySelectorAll("select.area-pick").forEach((sel) => {
      if (!NEWSLETTER.askArea) { sel.remove(); return; }
      const chosen = sel.value || (near && areaById.get(near).area) || "";
      sel.innerHTML = `<option value="" disabled ${chosen ? "" : "selected"}>Your area…</option>` +
        AREAS.filter((a) => a.id !== "all").map((a) => `<option ${a.area === chosen ? "selected" : ""}>${escapeHtml(a.area)}</option>`).join("") +
        `<option value="Everywhere" ${chosen === "Everywhere" ? "selected" : ""}>A bit of everywhere</option>`;
    });
  }
  fillAreaPicks();
  document.querySelectorAll("form[data-signup]").forEach((signup) => {
    // The message area is the next [aria-live] paragraph after the form (a help line may sit between).
    let note = signup.nextElementSibling;
    while (note && !note.matches("[aria-live]")) note = note.nextElementSibling;
    const help = signup.nextElementSibling !== note ? signup.nextElementSibling : null;
    if (NEWSLETTER.buttondownUsername) {
      signup.action = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(NEWSLETTER.buttondownUsername)}`;
    }
    signup.addEventListener("submit", (ev) => {
      if (!NEWSLETTER.buttondownUsername) {
        ev.preventDefault();
        note.textContent = "Thank you! Sign-ups open very soon — we haven't saved your email yet, so please check back.";
        return;
      }
      // The form posts to Buttondown inside a small hidden frame next to it, so the page never moves and
      // no tab opens. The form is swapped right away for a clear "check your email" message.
      // Buttondown sends the frame back to /?signup=thanks (same site, so we can see it arrived).
      // If it doesn't come back, Buttondown wants a quick extra step ("are you human?"). Buttondown's pages
      // can't be shown inside another site, so a clearly labeled link to finish on Buttondown appears instead.
      const email = signup.querySelector("input[type=email]").value.trim();
      const frame = signup.parentElement.querySelector(`iframe[name="${signup.target}"]`);
      let settled = false;
      const onLoad = () => {
        let ours = false;
        try { ours = frame.contentWindow.location.origin === location.origin; } catch (_) { /* Buttondown's page */ }
        if (ours) { settled = true; frame.hidden = true; frame.removeEventListener("load", onLoad); return; }
        setTimeout(() => { const step = note.querySelector(".signup-step"); if (!settled && step) step.hidden = false; }, 4000);
      };
      frame.addEventListener("load", onLoad);
      setTimeout(() => {
        signup.reset();
        signup.hidden = true;
        if (help) help.hidden = true;
        note.classList.add("signup-done");
        note.innerHTML = `<strong>Thanks, you're almost signed up!</strong>
          We're emailing <strong>${escapeHtml(email)}</strong>. Open that email and tap <strong>Confirm subscription</strong>, and you're all set.
          <span class="signup-small signup-step" hidden><strong>One more step:</strong> our email service wants to check you're a person.
            <a href="https://buttondown.com/${encodeURIComponent(NEWSLETTER.buttondownUsername)}" target="_blank" rel="noopener">Finish signing up on Buttondown</a> (opens in a new tab).</span>
          <span class="signup-small">Don't see the email in a minute? Check Spam or Promotions.
          <button type="button" class="inline-link signup-again">Use a different email</button></span>`;
        note.querySelector(".signup-again").addEventListener("click", () => {
          note.classList.remove("signup-done");
          note.textContent = "";
          frame.hidden = true;
          signup.hidden = false;
          if (help) help.hidden = false;
          signup.querySelector("input[type=email]").focus();
        });
      }, 150);
    });
  });

  // ---------- "Where are you?" — asked once, remembered on this device ----------
  function renderWhere(note) {
    const box = $("whereBox");
    if (origin) {
      box.innerHTML = `<p class="where-set"><span class="pin" aria-hidden="true">📍</span> Near <strong>${escapeHtml(origin.name || "you")}</strong> · within ${driveLabel()}
        <button type="button" class="inline-link" id="whereChange">change</button></p>${driveChoice()}${
        allTowns.every((t) => distanceMiles(origin, t) * 1.7 + 4 > NEAR_MIN)
          ? `<p class="hint">We don't reach your area yet. Good Nearby covers Franklin, MetroWest, Boston and the South Shore for now, and we're growing. You'll see the closest things we have.</p>` : ""}`;
      return;
    }
    box.innerHTML = `<label class="visually-hidden" for="whereTown">Where are you?</label>
      <div class="where-row">
        <input id="whereTown" list="whereTowns" placeholder="📍 Town or ZIP" autocomplete="address-level2">
        <button type="button" class="where-btn" id="whereGeo" aria-label="Use my location">Near me</button>
      </div>
      <datalist id="whereTowns">${allTowns.map((t) => `<option value="${escapeHtml(t.name)}">`).join("")}</datalist>
      ${note ? `<p class="hint">${note}</p>` : ""}`;
  }
  function setOrigin(o) {
    origin = o; store("goodNearby.origin", o);
    const near = o && allTowns.reduce((b, t) => (distanceMiles(o, t) < distanceMiles(o, b) ? t : b), allTowns[0]);
    if (near) { browseArea = near.areaId; store("goodNearby.area", browseArea); }
    events.forEach((e) => { e.area = areaOf(e); });
    state.deck = [];
    renderWhere();
    fillAreaPicks();
  }
  document.addEventListener("change", (ev) => {
    if (ev.target.id !== "whereTown") return;
    const typed = ev.target.value.trim();
    const zip = (typed.match(/^(\d{5})(-\d{4})?$/) || [])[1];
    if (zip) {
      // A ZIP code: its location from data/zips.js (Census ZIP centers in and around our areas).
      const z = (window.GOOD_NEARBY_ZIPS || {})[zip];
      if (z) setOrigin({ lat: z[0], lng: z[1], name: z[2] ? `${z[2]} (${zip})` : zip });
      else renderWhere("That ZIP is outside the areas we cover — try a nearby town, or use your location.");
      return;
    }
    const t = townByName(typed);
    if (t) setOrigin({ lat: t.lat, lng: t.lng, name: t.name });
    else renderWhere("We don't know that town yet — try your ZIP code, a nearby town, or use your location.");
  });
  document.addEventListener("click", (ev) => {
    if (ev.target.id === "whereChange") { origin = null; store("goodNearby.origin", null); renderWhere(); $("whereTown")?.focus(); }
    if (ev.target.id !== "whereGeo") return;
    if (!("geolocation" in navigator)) { renderWhere("Your browser can't share location — type your town instead."); return; }
    ev.target.textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const o = { lat: +pos.coords.latitude.toFixed(2), lng: +pos.coords.longitude.toFixed(2) };
        const near = allTowns.reduce((b, t) => (distanceMiles(o, t) < distanceMiles(o, b) ? t : b), allTowns[0]);
        setOrigin({ ...o, name: near ? near.name : "you" });
      },
      () => renderWhere("No worries — type your town instead, or skip it."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  });

  // Newsletter services often drop everything after "#" when they redirect, so Buttondown points at
  // findgoodnearby.com/?signup=thanks (or =confirmed); turn that into the thank-you screen.
  const signupStep = new URLSearchParams(location.search).get("signup");
  if (signupStep === "thanks" || signupStep === "confirmed") {
    history.replaceState(null, "", `${location.pathname}#/weekend/${signupStep}`);
  }
  // A tab left open overnight would still say "Tomorrow" about yesterday's date —
  // so when someone comes back on a different day, quietly reload with today's dates.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && bostonNow().toDateString() !== now.toDateString()) location.reload();
  });
  window.addEventListener("hashchange", route);
  route();
})();
