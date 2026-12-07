// npm run demo: builds the template's public demo with the fuller sample content in demo/content.
// The template itself ships short sample content (content/), because every new owner has to delete
// it; the demo site is what people look at before they choose a look, so it shows a full board.
// Builds a copy of this folder in .demo/ (gitignored) with demo/content in place of content/, the
// editor in try-it mode (DEMO_EDITOR=1), and leaves the site in .demo/dist.
//   npm run demo -- --deploy sample-corkboard-site   also publishes it as that Worker (wrangler
//   builds it again with the same settings first)
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(".");
const out = resolve(".demo");
const at = process.argv.indexOf("--deploy");
const worker = at > -1 ? process.argv[at + 1] : null;
if (at > -1 && !worker) { console.error("demo: --deploy needs the Worker's name, e.g. --deploy sample-corkboard-site"); process.exit(2); }
if (!existsSync("demo/content")) { console.error("demo: no demo/content here."); process.exit(2); }

const SKIP = new Set(["node_modules", "dist", ".astro", ".wrangler", ".git", ".demo", "demo", "content"]);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
// one top-level entry at a time: Node won't copy a folder into a folder inside itself
for (const f of readdirSync(root)) if (!SKIP.has(f)) cpSync(`${root}/${f}`, `${out}/${f}`, { recursive: true });
cpSync("demo/content", `${out}/content`, { recursive: true });
symlinkSync(`${root}/node_modules`, `${out}/node_modules`);

// prepare.mjs reads the repository from git; .demo has no .git of its own, so name this one.
const repo = (() => { try { return /github\.com[:/](.+?)(?:\.git)?$/.exec(execSync("git remote get-url origin").toString().trim())?.[1] || ""; } catch { return ""; } })();
const env = { ...process.env, DEMO_EDITOR: "1", ...(repo && { SITE_REPO: repo }) };
const run = (cmd) => execSync(cmd, { cwd: out, env, stdio: "inherit" });
if (worker) run(`npx wrangler deploy --name ${worker}`);
else { run("npm run build"); console.log(`demo: built in ${out}/dist`); }
