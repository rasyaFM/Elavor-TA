// Membandingkan proyek Anda dengan daftar berkas (scripts/manifest.json) yang sudah diuji.
// Jalankan dari root proyek:   node scripts/cek-berkas.mjs
// Melaporkan berkas yang HILANG (tidak ada / salah folder) dan yang BERBEDA (versi lama/terubah).
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const root = process.cwd();
const manifestPath = path.join(root, "scripts", "manifest.json");
if (!fs.existsSync(manifestPath)) { console.log("scripts/manifest.json tidak ditemukan. Salin dari zip terlebih dahulu."); process.exit(1); }
const { files } = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const hash = (p) => crypto.createHash("sha256").update(fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 16);

const hilang = [], beda = [];
for (const [rel, h] of Object.entries(files)) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) hilang.push(rel);
  else if (hash(p) !== h) beda.push(rel);
}
const total = Object.keys(files).length;
console.log(`Memeriksa ${total} berkas...\n`);
if (hilang.length) { console.log(`❌ HILANG (${hilang.length}) — tidak ada di proyek Anda:`); hilang.forEach((f) => console.log("   • " + f)); console.log(""); }
if (beda.length) { console.log(`⚠️  BERBEDA (${beda.length}) — isinya tidak sama dengan versi yang diuji (mungkin versi lama, atau Anda mengubahnya):`); beda.forEach((f) => console.log("   • " + f)); console.log(""); }
if (!hilang.length && !beda.length) console.log("✅ Semua berkas sama persis dengan versi yang diuji.");
else console.log("Salin berkas-berkas di atas dari zip (timpa), lalu jalankan ulang pemeriksa ini.");
process.exitCode = hilang.length || beda.length ? 1 : 0;
