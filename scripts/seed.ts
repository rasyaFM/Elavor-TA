import mongoose from "mongoose";
import { genSaltSync, hashSync } from "bcrypt-ts";
import User from "../models/user";
import Package from "../models/package";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI tidak ditemukan di .env.local");
  process.exit(1);
}

const hashPass = (password: string) => {
  const salt = genSaltSync(10);
  return hashSync(password, salt);
};

async function seedDatabase() {
  try {
    console.log("⏳ Menghubungkan ke MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI!);
    console.log("✅ Terhubung ke MongoDB!");

    // 1. Bersihkan data lama agar tidak duplikat (Opsional: komentar 2 baris ini jika ingin mempertahankan data lama)
    await User.deleteMany({});
    await Package.deleteMany({});
    console.log("🧹 Koleksi User dan Package lama dibersihkan.");

    // 2. Buat Akun Demo (Admin, 2 Organizer, 1 Klien)
    const defaultPassword = hashPass("password123");

    const users = await User.insertMany([
      {
        name: "Super Admin Elavor",
        email: "admin@elavor.com",
        password: defaultPassword,
        role: "admin",
        phone: "081234567890",
        address: "Jakarta Selatan, DKI Jakarta",
      },
      {
        name: "Lumiere Wedding & Event",
        email: "lumiere@elavor.com",
        password: defaultPassword,
        role: "organizer",
        phone: "081298765432",
        address: "Menteng, Jakarta Pusat",
      },
      {
        name: "Harmoni Stage Production",
        email: "harmoni@elavor.com",
        password: defaultPassword,
        role: "organizer",
        phone: "081355556666",
        address: "Bandung, Jawa Barat",
      },
      {
        name: "Raka Pratama (Demo Klien)",
        email: "klien@elavor.com",
        password: defaultPassword,
        role: "klien",
        phone: "085711112222",
        address: "Depok, Jawa Barat",
      },
    ]);

    const organizer1 = users[1];
    const organizer2 = users[2];
    console.log("👤 4 Akun demo berhasil dibuat (Password semua akun: password123)");

    // 3. Buat 6 Paket Acara Lengkap dengan Gambar Lokal & Custom Add-Ons
    const packages = await Package.insertMany([
      {
        name: "Royal Symphony Wedding",
        userId: organizer1._id.toString(),
        description:
          "Paket pernikahan mewah all-in-one dengan dekorasi pelaminan modern, live orchestra, tata cahaya panggung profesional, serta tim wedding organizer penuh.",
        category: { id: 1, name: "wedding" },
        price: 75000000,
        image: "1708456376857premium_wedding.jpg",
        customItem: [
          { name: "Extra Photobooth 360 Unlimited", price: 3500000, description: "3 jam sesi foto interaktif" },
          { name: "Live String Quartet", price: 5000000, description: "4 musisi akustik klasik" },
          { name: "Drone Documentation & Same-Day Edit", price: 4500000, description: "Video highlight langsung tayang" },
        ],
      },
      {
        name: "Intimate Acoustic Wedding",
        userId: organizer1._id.toString(),
        description:
          "Konsep pernikahan hangat dan intim untuk 100-150 tamu dengan sentuhan floral minimalis, akustik band, dan dokumentasi sinematik.",
        category: { id: 1, name: "wedding" },
        price: 38000000,
        image: "1708456537013musical_wedding.jpg",
        customItem: [
          { name: "Upgraded Floral Arch", price: 4000000, description: "Bunga segar impor" },
          { name: "MC Bilingual (ID/EN)", price: 2500000, description: "Pembawa acara profesional" },
        ],
      },
      {
        name: "Grand Arena Music Festival",
        userId: organizer2._id.toString(),
        description:
          "Produksi konser musik skala besar lengkap dengan rigging stage, line-array sound system 40.000 watt, LED videotron utama, dan manajemen kerumunan.",
        category: { id: 2, name: "music" },
        price: 120000000,
        image: "1708455913323Premium_Music.jpg",
        customItem: [
          { name: "Pyrotechnics & Confetti Cannon", price: 8500000, description: "Efek panggung penutup acara" },
          { name: "VIP Artist Lounge Setup", price: 6000000, description: "Fasilitas ruang tunggu bintang tamu" },
        ],
      },
      {
        name: "Campus & Teen Music Fest",
        userId: organizer2._id.toString(),
        description:
          "Paket pentas seni dan konser kampus dengan panggung dinamis, lighting atraktif, sistem tiket digital, serta dokumentasi multi-kamera.",
        category: { id: 2, name: "music" },
        price: 45000000,
        image: "1708456046269Teen_Music_Fest.jpg",
        customItem: [
          { name: "Live Streaming Multi-Platform", price: 3500000, description: "Siaran langsung YouTube & Instagram" },
          { name: "Additional Subwoofer Array", price: 4000000, description: "Penguatan bass area outdoor" },
        ],
      },
      {
        name: "Corporate Brand Launch & Expo",
        userId: organizer1._id.toString(),
        description:
          "Peluncuran produk dan konferensi bisnis dengan desain booth interaktif, sistem registrasi tamu QR, media press kit, dan tata panggung korporat.",
        category: { id: 3, name: "branding" },
        price: 55000000,
        image: "1708455619037branding(2).jpg",
        customItem: [
          { name: "Interactive Touch Screen Display", price: 4500000, description: "2 unit layar katalog digital" },
          { name: "Press Release & Media Invitation", price: 5000000, description: "Publikasi ke 15 media nasional" },
        ],
      },
      {
        name: "Magical Kids & Sweet 17 Birthday",
        userId: organizer2._id.toString(),
        description:
          "Perayaan ulang tahun tematik lengkap dengan dekorasi balon artistik, dessert table kustom, sulap/hiburan interaktif, dan dokumentasi foto.",
        category: { id: 4, name: "birthday" },
        price: 18500000,
        image: "1708459535638Child_Birthday.jpg",
        customItem: [
          { name: "Custom 3-Tier Theme Cake", price: 2000000, description: "Kue ulang tahun sesuai tema" },
          { name: "Magician & Interactive Games", price: 1800000, description: "Hiburan interaktif 90 menit" },
        ],
      },
    ]);

    console.log(`📦 ${packages.length} Paket acara berhasil ditambahkan!`);
    console.log("\n🎉 Seeding selesai! Anda bisa login menggunakan:");
    console.log("   - Admin     : admin@elavor.com / password123");
    console.log("   - Organizer : lumiere@elavor.com / password123");
    console.log("   - Klien     : klien@elavor.com / password123");
  } catch (error) {
    console.error("❌ Gagal menjalankan seed:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedDatabase();
