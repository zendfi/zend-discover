// A stand-in for Zend's public store API, for working on the site without the backend.
//   node scripts/mock-api.mjs [port] [small]      then:  ZEND_API=http://localhost:4010 npm run dev
// The shapes match src/app_store.rs. `small` serves 4 apps (the real catalogue today).
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";

const port = Number(process.argv[2] ?? 4010);
const small = process.argv.includes("small");
const dev = (name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") });
const mk = (slug, name, category, developer, tagline, users, extra = {}) => ({
  slug, name, tagline, icon_url: null, category, developer: dev(developer), people_using: users,
  people_label: users === 0 ? "New" : users === 1 ? "1 person uses this" : `${users >= 1000 ? (users / 1000).toFixed(1) + "K" : users} people use this`,
  results: extra.results ?? null, preview: extra.preview ?? null,
});
const svg = (c) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='860'><rect width='480' height='860' fill='${c}'/><text x='240' y='440' font-size='44' fill='white' text-anchor='middle' font-family='sans-serif'>Screenshot</text></svg>`)}`;
const all = [
  mk("coinflip", "Coin Flip", "games", "Zend", "Flip a coin with a friend in your chat. Winner gets bragging rights.", 128, { results: "app", preview: svg("#052f26") }),
  mk("owambe", "Owambe Rooms", "games", "Zend", "Give away your play money fast in a room of strangers. Biggest bag at the end loses.", 71, { results: "app", preview: svg("#7a1d5c") }),
  mk("accident", "Accident", "games", "Accident", "Guess your friend's secret code before they guess yours. Every answer is checked.", 96, { results: "checked" }),
  mk("ziro", "Ziro", "tools", "Zend", "Take payments with a palm scan.", 22),
  ...(small ? [] : [
    mk("quiznight", "Quiz Night", "events", "Pages Co", "Trivia for the whole group chat.", 15),
    mk("splitit", "Split It", "friends", "Pages Co", "Split a bill without the awkward maths.", 340),
    mk("tabletalk", "Table Talk", "friends", "Zend", "Questions that get people talking.", 41),
    mk("neighbours", "Neighbours", "community", "Lagos Labs", "What's on in your street.", 9),
    mk("lunchclub", "Lunch Club", "friends", "Lagos Labs", "Pick where the team eats, fairly.", 1200),
    mk("tictac", "Tic Tac", "games", "Pages Co", "A quick game while you wait.", 0),
  ]),
];
const nav = ["games", "friends", "events", "community", "tools"]
  .map((key) => ({ key, title: { games: "Games", friends: "With friends", events: "Events", community: "Community", tools: "Tools" }[key], count: all.filter((a) => a.category === key).length }))
  .filter((n) => n.count);
const byUse = (xs) => [...xs].sort((a, b) => b.people_using - a.people_using);
const home = () => ({
  featured: all.slice(0, 2).map((a) => ({ ...a, blurb: a.slug === "owambe" ? "Spend it all before the music stops." : null })),
  your_people: [], new: small ? [] : byUse(all).slice(0, 5), popular: small ? [] : byUse(all).slice(0, 9),
  categories: small ? [] : ["games", "friends"].map((key) => ({ key, title: nav.find((n) => n.key === key).title, total: all.filter((a) => a.category === key).length, apps: byUse(all.filter((a) => a.category === key)) })).filter((s) => s.apps.length >= 3),
  collections: [], all: small ? byUse(all) : null, nav, total: all.length,
});
const detail = (a) => ({
  ...a,
  about: a.slug === "owambe" ? "Everyone in the room starts with the same pile of play money.\n\nGift it, bid it away, and try not to be holding the most when the timer ends." : null,
  whats_new: a.slug === "owambe" ? { version: "0.2.0", date: "2026-12-08", text: "Rooms are faster and the loser reveal is louder." } : null,
  screenshots: a.preview ? [1, 2, 3].map((i) => ({ url: a.preview, thumb_url: a.preview, width: 480, height: 860 })) : [],
  facts: [
    { value: a.people_using ? String(a.people_using) : "New", label: a.people_using ? "people use this" : "just arrived" },
    ...(a.category === "games" ? [{ value: "#" + (byUse(all.filter((x) => x.category === "games")).findIndex((x) => x.slug === a.slug) + 1), label: "in Games" }] : []),
    ...(a.results ? [{ value: a.results === "checked" ? "Checked" : "By the app", label: a.results === "checked" ? "results" : "decides results" }] : []),
  ],
  safety: {
    review: { label: "Checked by Zend", date: "2026-11-22" },
    lines: ["Can post to your feed and chats, only when you do something in the app. You can turn this off.", "Can add the people you played with as friends, only when you tap."],
    money: "This app can't move your money.", results: a.results ? (a.results === "checked" ? "Checked afterwards so nobody can cheat" : `Results decided by ${a.name}`) : null, bot: null,
  },
  information: { developer: a.developer, category: a.category, category_title: nav.find((n) => n.key === a.category)?.title ?? "Apps", listed_since: "2026-11-22", version: "0.2.0", website: "https://usezend.app", support: "support@usezend.app", privacy: "https://www.usezend.app/privacy" },
  more_from_developer: all.filter((x) => x.slug !== a.slug && x.developer.slug === a.developer.slug).slice(0, 6),
  similar: all.filter((x) => x.slug !== a.slug && x.category === a.category).slice(0, 6),
  share_url: `http://localhost:3000/apps/${a.slug}`,
});

// Sign-in: the mock plays Zend's own page (/connect/discover, which allows at once) and the code,
// token, me and logout routes, with the same checks as src/app_store_auth.rs.
const RETURN = process.env.MOCK_RETURN ?? "http://localhost:3000/auth/callback";
const codes = new Map(); // code -> { challenge, redirect }
const sessions = new Set();
const sha = (v) => createHash("sha256").update(v).digest("base64url");
const body = (req) => new Promise((ok) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { try { ok(JSON.parse(b)); } catch { ok({}); } }); });
createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  const send = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  if (u.pathname === "/connect/discover") {
    const state = u.searchParams.get("state") ?? "", challenge = u.searchParams.get("challenge") ?? "", back = u.searchParams.get("return") ?? "";
    if (back !== RETURN || state.length < 16 || challenge.length !== 43) return send(400, { error: "INVALID_REDIRECT" });
    const code = randomBytes(32).toString("base64url");
    codes.set(code, { challenge, redirect: back });
    setTimeout(() => codes.delete(code), 60000);
    const to = new URL(back); to.searchParams.set("code", code); to.searchParams.set("state", state);
    res.writeHead(302, { location: to.toString() }); return res.end();
  }
  if (u.pathname === "/api/zend/v2/store/token" && req.method === "POST") {
    const b = await body(req); const e = codes.get(b.code); codes.delete(b.code);
    if (!e || e.redirect !== b.redirect_uri || sha(b.code_verifier ?? "") !== e.challenge) return send(400, { error: "INVALID_CODE", message: "That sign-in expired. Try again." });
    const token = "zst_" + randomBytes(32).toString("base64url"); sessions.add(token);
    console.log("session for", b.label);
    return send(200, { token, expires_at: new Date(Date.now() + 30 * 864e5).toISOString(), user: { name: "Kemi Adeyemi", avatar: null } });
  }
  const bearer = (req.headers.authorization ?? "").replace("Bearer ", "");
  if (u.pathname === "/api/zend/v2/store/me") {
    if (!sessions.has(bearer)) return send(401, { error: "SESSION_EXPIRED" });
    const mine = all.filter((a) => ["coinflip", "owambe"].includes(a.slug));
    return send(200, { user: { name: "Kemi Adeyemi", avatar: null }, your_people: all.filter((a) => ["accident", "splitit"].includes(a.slug)).map((a) => ({ ...a, friends_using: 3 })), friends: { accident: 3, splitit: 3 }, connected: mine.map((a) => a.slug), connected_apps: mine.map((a) => ({ ...a, connected: true })) });
  }
  if (u.pathname === "/api/zend/v2/store/logout" && req.method === "POST") { sessions.delete(bearer); return send(200, { ok: true }); }
  const p = u.pathname.replace("/api/zend/v2/store", "");
  if (p === "/home") return send(200, home());
  if (p === "/search") {
    const q = (u.searchParams.get("q") ?? "").toLowerCase();
    return send(200, { apps: all.filter((a) => (a.name + a.tagline + a.developer.name).toLowerCase().includes(q)).slice(0, u.searchParams.get("suggest") ? 6 : 24) });
  }
  if (p === "/apps") {
    const cat = u.searchParams.get("category"); const sort = u.searchParams.get("sort") ?? "popular";
    let xs = all.filter((a) => !cat || a.category === cat);
    xs = sort === "name" ? [...xs].sort((a, b) => a.name.localeCompare(b.name)) : sort === "new" ? [...xs].reverse() : byUse(xs);
    const off = Number(u.searchParams.get("cursor") ?? 0), lim = Number(u.searchParams.get("limit") ?? 24);
    return send(200, { apps: xs.slice(off, off + lim), total: xs.length, next_cursor: off + lim < xs.length ? String(off + lim) : null });
  }
  const m = /^\/apps\/([^/]+)$/.exec(p);
  if (m) { const a = all.find((x) => x.slug === m[1]); return a ? send(200, detail(a)) : send(404, { error: "NOT_FOUND" }); }
  const d = /^\/developers\/([^/]+)$/.exec(p);
  if (d) { const xs = all.filter((a) => a.developer.slug === d[1]); return xs.length ? send(200, { developer: xs[0].developer, apps: xs }) : send(404, { error: "NOT_FOUND" }); }
  send(404, { error: "NOT_FOUND" });
}).listen(port, () => console.log(`mock Zend store API on http://localhost:${port} (${small ? "4" : all.length} apps)`));
