// Pemeriksa kelengkapan file proyek Elavor.
// Jalankan dari root proyek:   node scripts/check-imports.mjs
// Mencari semua import ("@/..." maupun relatif) yang menunjuk ke file yang TIDAK ADA,
// lalu menampilkan file apa yang hilang dan file mana yang membutuhkannya.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const SKIP = new Set(["node_modules", ".next", ".git", "public"]);
const EXT = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json"];
const files = [];

(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) files.push(full);
  }
})(root);

const exists = (base) => {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return true;
  if (EXT.some((e) => fs.existsSync(base + e))) return true;
  return EXT.some((e) => fs.existsSync(path.join(base, "index" + e)));
};

const IMPORT = /(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)["'](@\/[^"']+|\.{1,2}\/[^"']+)["']/g;
const missing = new Map();

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(IMPORT)) {
    const spec = m[1];
    const target = spec.startsWith("@/") ? path.join(root, spec.slice(2)) : path.resolve(path.dirname(file), spec);
    if (!exists(target)) {
      const rel = path.relative(root, target).replaceAll("\\", "/");
      if (!missing.has(rel)) missing.set(rel, new Set());
      missing.get(rel).add(path.relative(root, file).replaceAll("\\", "/"));
    }
  }
}

if (missing.size === 0) {
  console.log(`\n✔ Semua import terpenuhi (${files.length} file diperiksa). Tidak ada file yang hilang.\n`);
} else {
  console.log(`\n✘ Ditemukan ${missing.size} file yang HILANG:\n`);
  for (const [file, users] of missing) {
    console.log(`  • ${file}.ts(x)`);
    for (const u of users) console.log(`      dibutuhkan oleh: ${u}`);
  }
  console.log("\nSalin file-file di atas dari zip yang saya kirim (perhatikan lokasi foldernya), lalu jalankan pemeriksa ini lagi.\n");
  process.exitCode = 1;
}
