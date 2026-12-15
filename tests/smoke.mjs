import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const required = [
  "index.html", "account.html", "dashboard.html", "study-planner.html",
  "syllabus.html", "library.html", "practice.html", "mock-tests.html",
  "flashcards.html", "scholarships.html", "pathways.html", "saved.html",
  "admin.html", "offline.html", "sw.js", "manifest.webmanifest",
  "supabase-client.js", "supabase-config.js"
];
for (const file of required) assert.ok(existsSync(join(root, file)), `Missing required app file: ${file}`);

const htmlFiles = readdirSync(root).filter(file => file.endsWith(".html"));
const missingAssets = [];
for (const file of htmlFiles) {
  const html = readFileSync(join(root, file), "utf8");
  for (const match of html.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(target)) continue;
    const pathname = target.split("?")[0];
    if (!pathname || pathname.startsWith("#")) continue;
    if (!existsSync(join(root, pathname))) missingAssets.push(`${file} -> ${pathname}`);
  }
}
assert.deepEqual(missingAssets, [], `Broken local asset references:\n${missingAssets.join("\n")}`);

const sw = readFileSync(join(root, "sw.js"), "utf8");
const shell = [...sw.matchAll(/["']\.\/([^"']+)["']/g)].map(match => match[1]);
const missingShell = [...new Set(shell)].filter(file => !existsSync(join(root, file)));
assert.deepEqual(missingShell, [], `Service-worker shell references missing files: ${missingShell.join(", ")}`);

const browserScripts = readdirSync(root).filter(file => file.endsWith(".js"));
const leakedSecrets = [];
for (const file of browserScripts) {
  const source = readFileSync(join(root, file), "utf8");
  const executableSource = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
  if (/\bservice_role\b|SUPABASE_SERVICE_ROLE_KEY|GEMINI_API_KEY|RESEND_API_KEY|EDUNIME_CRON_SECRET|sb_secret_[A-Za-z0-9_-]+/.test(executableSource)) leakedSecrets.push(file);
  const checked = spawnSync(process.execPath, ["--check", join(root, file)], { encoding: "utf8" });
  assert.equal(checked.status, 0, `JavaScript syntax failed in ${file}:\n${checked.stderr}`);
}
assert.deepEqual(leakedSecrets, [], `Server-only secrets referenced in browser JavaScript: ${leakedSecrets.join(", ")}`);

console.log(`Edunime smoke checks passed: ${required.length} required files, ${htmlFiles.length} HTML pages, ${browserScripts.length} JavaScript files, service-worker assets and browser secret scan.`);
