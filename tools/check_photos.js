// Checks that every category photo in app.js still loads (free stock photos sometimes get deleted).
// Usage: node tools/check_photos.js     (run during the monthly refresh)
"use strict";
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const ids = [...new Set([...src.matchAll(/photo: "([^"]+)"/g)].map((m) => m[1]))];
const url = (id) => (id.startsWith("http") ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=400&q=60`);
(async () => {
  let bad = 0;
  for (const id of ids) {
    try {
      const r = await fetch(url(id), { headers: { "User-Agent": "Mozilla/5.0" } });
      const ok = r.ok && (r.headers.get("content-type") || "").startsWith("image/");
      if (!ok) { bad++; console.log(`  ✗ ${r.status} ${url(id)}`); }
    } catch (e) { bad++; console.log(`  ✗ ${e.message} ${url(id)}`); }
  }
  console.log(bad ? `${bad} broken photo(s) — swap them in app.js CATEGORY.` : `✓ All ${ids.length} category photos load.`);
  process.exit(bad ? 1 : 0);
})();
