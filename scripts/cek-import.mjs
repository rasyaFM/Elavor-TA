// Pemeriksa import: mendaftar SEMUA file yang diimpor kode tetapi tidak ada di proyek.
// Jalankan dari root proyek:   node scripts/cek-import.mjs
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const roots = ["app", "components", "lib", "models", "types"];
const rootFiles = ["auth.ts", "auth.config.ts", "proxy.ts"];
const exts = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".css"];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(name.name) && !name.name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

function exists(base) {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return true;
  if (exts.some((e) => fs.existsSync(base + e))) return true;
  return exts.some((e) => fs.existsSync(path.join(base, "index" + e)));
}

const files = [...roots.flatMap((r) => walk(path.join(root, r))), ...rootFiles.map((f) => path.join(root, f)).filter(fs.existsSync)];
const re = /(?:from\s+|import\s*\(\s*|import\s+|require\(\s*)["']([^"']+)["']/g;
const missing = new Map();

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(re)) {
    const spec = m[1];
    let target = null;
    if (spec.startsWith("@/")) target = path.join(root, spec.slice(2));
    else if (spec.startsWith("./") || spec.startsWith("../")) target = path.resolve(path.dirname(file), spec);
    else if (spec === "auth") target = path.join(root, "auth"); // alias baseUrl: import ... from "auth"
    if (!target) continue;
    if (!exists(target)) {
      const key = path.relative(root, target).replaceAll("\\", "/");
      if (!missing.has(key)) missing.set(key, []);
      missing.get(key).push(path.relative(root, file).replaceAll("\\", "/"));
    }
  }
}

if (missing.size === 0) {
  console.log("✅ Semua import terpenuhi. Tidak ada file yang hilang.");
} else {
  console.log(`❌ ${missing.size} file hilang (belum ada di proyek):\n`);
  for (const [file, users] of missing) console.log(`  • ${file}\n      dipakai oleh: ${[...new Set(users)].join(", ")}`);
  console.log("\nSalin file-file di atas dari zip, lalu jalankan ulang pemeriksa ini.");
  process.exitCode = 1;
}
