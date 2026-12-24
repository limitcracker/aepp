#!/usr/bin/env node
// Φέρνει τον διερμηνευτή js-glossa από το αποθετήριο του δημιουργού του και τον
// πακετάρει στο aepp/scripts/lib/glossajs.cjs. Θέλει Node.js 18+, npm, git και σύνδεση.
import { execFileSync, execSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "https://github.com/armados/js-glossa";
const COMMIT = "fe23538cdc7fe444ccada1f9e7a1dc8e73b36dcc";
const target = join(dirname(fileURLToPath(import.meta.url)), "aepp", "scripts", "lib", "glossajs.cjs");
const tmp = mkdtempSync(join(tmpdir(), "aepp-setup-"));

try {
  const git = (...args) => execFileSync("git", args, { cwd: tmp, stdio: "inherit" });
  git("init", "-q");
  git("fetch", "-q", "--depth", "1", REPO, COMMIT);
  git("checkout", "-q", "FETCH_HEAD");

  // Μόνο ό,τι χρειάζεται ο διερμηνευτής, όχι όλες οι εξαρτήσεις του js-glossa.
  writeFileSync(join(tmp, "package.json"), JSON.stringify({ private: true }));
  rmSync(join(tmp, "package-lock.json"), { force: true });
  execSync("npm install --no-update-notifier --no-audit --no-fund --loglevel=error ohm-js@15.5.0 esbuild@0.25.0", { cwd: tmp, stdio: "inherit" });

  const { build } = createRequire(join(tmp, "package.json"))("esbuild");
  await build({
    entryPoints: [join(tmp, "src", "main.js")],
    outfile: join(tmp, "glossajs.cjs"),
    bundle: true,
    platform: "node",
    format: "cjs",
    keepNames: true,
    charset: "utf8",
    logLevel: "error",
    banner: { js: `// js-glossa (${REPO}), commit ${COMMIT.slice(0, 7)}. Περιέχει ohm-js 15.5.0 (MIT).` },
  });
  copyFileSync(join(tmp, "glossajs.cjs"), target);
  console.log("Έτοιμο: " + target);
} finally {
  try { rmSync(tmp, { recursive: true, force: true }); } catch { /* προσωρινός φάκελος, το λειτουργικό θα τον καθαρίσει */ }
}
