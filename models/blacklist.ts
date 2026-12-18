import mongoose, { Schema, Model } from "mongoose";

// Daftar sanksi. Email/telepon di sini TIDAK BOLEH dipakai lagi untuk mendaftar, login,
// mengubah profil, maupun memesan. Nilai disimpan dalam bentuk ter-normalisasi (lib/identity.ts).
export interface IBlacklist {
  email?: string;
  phone?: string;
  name?: string;
  role?: string;
  userId?: string;
  reason: string;
  blockedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const blacklistSchema = new Schema<IBlacklist>(
  {
    email: { type: String, index: true, sparse: true },
    phone: { type: String, index: true, sparse: true },
    name: { type: String, default: "" },
    role: { type: String, default: "" },
    userId: { type: String, default: "" },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    blockedBy: { type: String, required: true },
  },
  { timestamps: true }
);

const Blacklist: Model<IBlacklist> =
  mongoose.models?.Blacklist || mongoose.model<IBlacklist>("Blacklist", blacklistSchema);

export default Blacklist;
