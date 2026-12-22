// Regression tests for scripts/detect.mjs. Zero dependencies: `node --test scripts/detect.test.mjs`
// avoid-ai-design-ignore-file  (this file holds intentional slop fixtures as strings)
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DETECT = new URL("./detect.mjs", import.meta.url).pathname;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aad-"));
const app = path.join(tmp, "app");
fs.mkdirSync(app, { recursive: true });
const put = (name, body) => { const p = path.join(app, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); return p; };
const run = (args, input) => spawnSync(process.execPath, [DETECT, ...args], { input, encoding: "utf8", cwd: tmp });
const ids = (file, extra = []) => {
  const r = run(["--json", ...extra, file]);
  return new Set(JSON.parse(r.stdout).findings.map((f) => f.id));
};

const SLOP_TSX = `import { Sparkles, Zap, Rocket, ArrowRight } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { motion } from "framer-motion";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });
export default function Page() {
  return (
    <main className="container mx-auto px-4">
      <nav className="fixed top-0 backdrop-blur-md bg-white/70">Acme</nav>
      <section className="container mx-auto px-4 text-center">
        <span className="rounded-full bg-indigo-50 px-3 py-1">✨ New: AI features</span>
        <h1 className="text-6xl">Elevate your workflow with <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">AI</span></h1>
        <button className="bg-indigo-600 text-white rounded-2xl shadow-lg">Get Started →</button>
      </section>
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} />
      <div className="grid md:grid-cols-3 gap-6">
        <div className="rounded-2xl shadow-lg p-6"><div className="h-12 w-12 rounded-xl bg-indigo-500/10"><Zap /></div></div>
        <div className="rounded-2xl shadow-lg p-6"><div className="h-12 w-12 rounded-xl bg-indigo-500/10"><Rocket /></div></div>
        <div className="rounded-2xl shadow-lg p-6"><div className="h-12 w-12 rounded-xl bg-indigo-500/10"><Sparkles /></div></div>
      </div>
      <div className="border-l-4 border-indigo-500 p-4">Faster, smarter, simpler.</div>
      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=a" alt="" />
      <div className="max-w-7xl mx-auto">x</div>
      <Spotlight />
    </main>
  );
}
`;
const CLEAN_HTML = `<!doctype html><html lang="en"><head><style>
  @font-face { font-family: "Tidewater Grotesk"; src: url(t.woff2) format("woff2"); }
  :root { --ground:#e9eef2; --ink:#16232d; --route:#1f6f8b; --mut:#45525c; }
  body { font-family: "Tidewater Grotesk", Georgia, serif; background: var(--ground); color: var(--ink); }
  .note { color: var(--mut); }
  .link { box-shadow: inset 0 -2px 0 var(--route); }
  a:focus-visible, button:focus-visible { outline: 3px solid var(--route); }
</style></head><body>
  <h1>Next boat to Orcas: 14:20</h1>
  <p class="note">Service runs every 50 minutes until 22:10.</p>
  <div class="rows"><div class="row"></div><div class="row"></div><div class="row"></div></div>
  <p><span>Anacortes → Orcas</span></p>
  <button>Buy a walk-on ticket</button>
</body></html>
`;

test("flags the stock React/Tailwind page", () => {
  const found = ids(put("src/Page.tsx", SLOP_TSX));
  for (const id of ["C1", "C2", "C6", "T1", "L1", "L2", "L6", "K2", "K3", "K4", "K6", "K10", "I3", "M1", "SD5", "CP1", "CP3", "CP4", "IM4"])
    assert.ok(found.has(id), `expected ${id}`);
});

test("a deliberate page produces no findings and exit 0", () => {
  const file = put("src/clean.html", CLEAN_HTML);
  const r = run(["--json", file]);
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout).findings, []);
});

test("no false positives: skeleton rows (SD7), inset underline (C5), route arrow (CP3), chip tint as button (C2)", () => {
  const found = ids(put("src/clean2.html", CLEAN_HTML));
  for (const id of ["SD7", "C5", "CP3", "C2"]) assert.ok(!found.has(id), `did not expect ${id}`);
  assert.equal([...ids(put("src/Page2.tsx", SLOP_TSX))].filter((i) => i === "C2").length, 1);
});

test("L4 counts proof strips, not percentages in a data table", () => {
  const strip = '<div><b>12,000+</b><span>Teams</span></div><div><b>8B</b></div><div>12,000<b>+</b></div><div><b>99.99%</b></div>';
  assert.ok(ids(put("l4/strip.html", strip)).has("L4"));
  const table = "<table><tr><td>100%</td><td>71%</td><td>58%</td><td>52%</td></tr></table>";
  assert.ok(!ids(put("l4/table.html", table)).has("L4"));
});

test("untouched shadcn theme", () => {
  const css = put("shadcn/globals.css", ":root {\n  --primary: oklch(0.205 0 0);\n  --radius: 0.625rem;\n}\n");
  const found = ids(css);
  assert.ok(found.has("K1") && found.has("K8"));
  assert.ok(ids(put("shadcn/components.json", '{ "tailwind": { "baseColor": "zinc" } }')).has("K1"));
});

test("second-order clusters: cream + terracotta (SD1), near-black + acid green (SD2)", () => {
  assert.ok(ids(put("sd/cream.tsx", '<body className="bg-amber-50"><h2 className="text-orange-700">Heirloom</h2></body>')).has("SD1"));
  assert.ok(ids(put("sd/dark.tsx", '<body className="bg-zinc-950"><span className="text-lime-400">Live</span></body>')).has("SD2"));
  assert.ok(ids(put("sd/cream.html", "<style>body{background:#f4f1ea}.a{color:#d97757}</style><h1>Ledger</h1>")).has("SD1"));
});

test("a face declared but never loaded (T7)", () => {
  assert.ok(ids(put("t7.html", '<style>body{font-family:"Söhne",system-ui}</style><h1>Rates</h1>')).has("T7"));
});

test("ignore comments: line, file with IDs, whole file", () => {
  const line = SLOP_TSX.replace('<div className="border-l-4', '{/* avoid-ai-design-ignore: K4 */}\n      <div className="border-l-4');
  assert.ok(!ids(put("ign/line.tsx", line)).has("K4"));
  const some = ids(put("ign/ids.tsx", "// avoid-ai-design-ignore-file: C1, T1\n" + SLOP_TSX));
  assert.ok(!some.has("C1") && !some.has("T1") && some.has("C6"));
  assert.equal(ids(put("ign/all.tsx", "// avoid-ai-design-ignore-file\n" + SLOP_TSX)).size, 0);
});

test("skips slop-example files and example folders unless --include-examples", () => {
  const marked = put("marked.html", "<!-- slop-example -->\n<style>.g{background:linear-gradient(90deg,#6366f1,#a855f7)}</style>");
  assert.equal(ids(marked).size, 0);
  assert.ok(ids(marked, ["--include-examples"]).has("C1"));
});

test("hook mode: exit 2 with stderr on tells, 0 when clean, 0 for fixtures and bad input", () => {
  const bad = run(["--hook"], JSON.stringify({ tool_input: { file_path: put("src/Hook.tsx", SLOP_TSX) } }));
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /P0 C1/);
  assert.equal(run(["--hook"], JSON.stringify({ tool_input: { file_path: path.join(app, "src/clean.html") } })).status, 0);
  const fx = path.join(tmp, "fixtures", "Slop.tsx"); fs.mkdirSync(path.dirname(fx), { recursive: true }); fs.writeFileSync(fx, SLOP_TSX);
  assert.equal(run(["--hook"], JSON.stringify({ tool_input: { file_path: fx } })).status, 0);
  assert.equal(run(["--hook"], "not json").status, 0);
});

test("exit code 2 on P0/P1, and --min filters", () => {
  const file = path.join(app, "src/Page.tsx");
  assert.equal(run([file]).status, 2);
  const p0 = JSON.parse(run(["--json", "--min=P0", file]).stdout);
  assert.ok(p0.findings.length > 0 && p0.findings.every((f) => f.severity === "P0"));
});

test("v0.5: vendor-named palettes (SD9) and the one-note palette (C10)", () => {
  assert.ok(ids(put("v5/slate.html", "<style>body{background:#0f1f33;color:#eef3f8}</style><h1>Ops</h1>")).has("SD9"));
  assert.ok(ids(put("v5/espresso.html", "<style>body{background:#2a1d14}.a{color:#e8761c}</style><h1>Roast</h1>")).has("SD9"));
  assert.ok(ids(put("v5/sand.html", "<style>body{background:#e9dcc4}</style><h1>Linen</h1>")).has("SD9"));
  const oneNote = "<style>:root{--g:#f4f6f8;--i:#10233b;--m:#4a5a6e;--a:#2f64a8;--b:#9ebfe3;--c:#16447f}body{background:var(--g);color:var(--i)}.x{color:var(--m);border-color:var(--a)}.y{background:var(--b)}.z{background:var(--c)}</style><h1>Rates</h1>";
  assert.ok(ids(put("v5/onenote.html", oneNote)).has("C10"));
  assert.ok(!ids(put("v5/two.html", oneNote.replace("--b:#9ebfe3", "--b:#d9952b").replace("--g:#f4f6f8", "--g:#f3f3f1"))).has("C10"));
});

test("v0.5: orbs, grid backdrop, big-number hero, pulse dot, tinted checks, stars", () => {
  const tsx = `<main className="bg-white">
    <div className="absolute -z-10 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl" />
    <section className="bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)]">
      <span className="relative flex h-2 w-2"><span className="animate-ping rounded-full bg-green-400" /></span>
      <p className="text-7xl font-bold">98%</p>
      <h1>Ship it</h1>
    </section>
    <h2>Plans</h2>
    <ul>
      <li><span className="rounded-full bg-green-500/10 p-1"><Check /></span> One</li>
      <li><span className="rounded-full bg-green-500/10 p-1"><Check /></span> Two</li>
      <li><span className="rounded-full bg-green-500/10 p-1"><Check /></span> Three</li>
    </ul>
    <div><Star /><Star /><Star /><Star /><Star /></div>
  </main>`;
  const found = ids(put("v5/Hero.tsx", tsx));
  for (const id of ["C11", "L10", "L11", "K13", "K14", "IM5"]) assert.ok(found.has(id), `expected ${id}`);
});

test("v0.5: motion habits (M7, M8, M9) and copy (CP7, CP8) and comment trail (F2)", () => {
  const html = `<style>
    @keyframes typing { from { width: 0 } }
    .card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,.1); }
    @keyframes marquee { to { transform: translateX(-50%); } }
    .logos { animation: marquee 30s linear infinite; }
  </style>
  <!-- Hero Section --><h1>Not another dashboard. A decision engine.</h1>
  <p>No setup. No code. Just results.</p>
  <!-- Features Section --><p>Trusted by 10,000+ teams worldwide.</p>
  <!-- Pricing Section --><p>Pricing</p>`;
  const found = ids(put("v5/motion.html", html));
  for (const id of ["M7", "M8", "M9", "CP7", "CP8", "F2"]) assert.ok(found.has(id), `expected ${id}`);
});

test("v0.5: stack score marks six or more distinct tells as a template", () => {
  const out = JSON.parse(run(["--json", path.join(app, "src/Page.tsx")]).stdout);
  const s = Object.values(out.stacks)[0];
  assert.ok(s.distinct >= 6 && s.template === true);
});

test("v0.6: product UI (A1-A5)", () => {
  const dash = `export default function Dashboard() {
    return (<main>
      <div className="grid grid-cols-4 gap-4">
        <div><p>Total Revenue</p><p className="text-2xl">$45,231.89</p><p>+20.1% from last month</p></div>
        <div><p>Subscriptions</p><p className="text-2xl">+2350</p><p>+180.1% from last month</p></div>
      </div>
      <section><h3>AI Insights</h3><p>Your signups rose this week.</p></section>
      <section><h3>Tip of the day</h3><p>Pin your favorite reports.</p></section>
      <section><h3>Getting started</h3><ul><li>Invite your team</li></ul></section>
      <section><p>No reports yet</p><p>Get started by creating your first report.</p></section>
      <Toast title="Something went wrong" />
    </main>);
  }`;
  const found = ids(put("v6/Dashboard.tsx", dash));
  for (const id of ["A2", "A3", "A4", "A5"]) assert.ok(found.has(id), `expected ${id}`);
  const onboarding = `export function Onboarding() {
    const steps = [{ title: "Welcome" }, { title: "Connect" }, { title: "Invite" }];
    return (<div>
      <h1>{steps[i].title}</h1>
      <div className="flex gap-2">{steps.map((_, n) => <span key={n} className="rounded-full h-2 w-2 bg-gray-300" />)}</div>
      <button>Skip</button><button>Next</button>
    </div>);
  }`;
  assert.ok(ids(put("v6/Onboarding.tsx", onboarding)).has("A1"));
});

test("v0.6: tilted mockup (L12), placeholders (IM6), initial-only testimonials (CP9), starter leftovers (F3), mono controls (SD4m)", () => {
  const html = `<!doctype html><html><head><title>Create Next App</title><style>
    .shot { transform: perspective(1200px) rotateX(12deg); }
    button { font-family: "JetBrains Mono", monospace; }
  </style></head><body>
    <img class="shot" src="app.png" alt="">
    <blockquote>Changed how we ship. <cite>Sarah K., Product Manager</cite></blockquote>
    <blockquote>We cut churn in half. <cite>Mike T., Founder</cite></blockquote>
    <p>Acme Inc · m@example.com</p>
    <button>Run</button>
  </body></html>`;
  const found = ids(put("v6/page.html", html));
  for (const id of ["L12", "IM6", "CP9", "F3", "SD4m"]) assert.ok(found.has(id), `expected ${id}`);
});

test("v0.6: no false positives on a specific error and a real empty state", () => {
  const ok = `<!doctype html><html><head><style>a:focus-visible{outline:2px solid #333}</style></head><body>
    <p>Couldn't save the report: the event source "billing" is disconnected. Reconnect it in Sources.</p>
    <p>This cohort has no users who signed up in week 32.</p>
  </body></html>`;
  const found = ids(put("v6/ok.html", ok));
  for (const id of ["A2", "A3", "CP9"]) assert.ok(!found.has(id), `did not expect ${id}`);
});

test("v0.7: a red status color on cream is not the Claude look (SD1), a clay accent still is", () => {
  const status = "<style>:root{--ground:#f5f4ef;--accent:#1e6b58;--neg:#b3452c}body{background:var(--ground)}.cta{background:var(--accent)}.delta{color:var(--neg)}.st-Lost{color:#9a3a2d}input:invalid{border-color:#c2412d}</style><h1>Orders</h1>";
  const found = ids(put("v7/status.html", status));
  assert.ok(!found.has("SD1"), "status red is not an accent");
  assert.ok(found.has("SD9"), "the cream ground is still reported");
  const clay = "<style>:root{--ground:#f5f4ef;--accent:#b8432a}body{background:var(--ground)}.cta{background:var(--accent)}</style><h1>Bread</h1>";
  assert.ok(ids(put("v7/clay.html", clay)).has("SD1"));
});

test("v0.7: flat vivid hero (SD10), CSS and Tailwind, and no hit on a small accent or a pale ground", () => {
  assert.ok(ids(put("v7/yellow.html", "<style>.hero{background:#ffd126}</style><header class='hero'><h1>Ship it</h1></header>")).has("SD10"));
  assert.ok(ids(put("v7/pink.html", "<style>:root{--bg:#f3bcc6}body{background:var(--bg)}</style><h1>Bread</h1>")).has("SD10"));
  assert.ok(ids(put("v7/tw.html", "<body><header class=\"bg-yellow-300 p-8\"><h1>Notes</h1></header></body>")).has("SD10"));
  assert.ok(!ids(put("v7/btn.html", "<style>body{background:#fff}.hero .btn{background:#ffd126}</style><h1>Notes</h1>")).has("SD10"));
  assert.ok(!ids(put("v7/pale.html", "<style>body{background:#eef1ef}</style><h1>Trees</h1>")).has("SD10"));
});

test("v0.7: stock cast of names (CP10) needs three of them", () => {
  assert.ok(ids(put("v7/cast.html", "<td>Priya Raman</td><td>Marcus Webb</td><td>Maya Chen</td>")).has("CP10"));
  assert.ok(!ids(put("v7/team.html", "<td>Priya Raman</td><td>Olga Sidorova</td><td>Kenji Mori</td>")).has("CP10"));
});
