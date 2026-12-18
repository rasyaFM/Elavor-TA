import mongoose, { Schema, Model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  password?: string;
  image?: string;
  address?: string;
  phone?: string;
  role: "klien" | "organizer" | "admin";
  request: boolean;
  /** "blocked" = akun diblokir admin (tidak bisa login/bertransaksi). Lihat models/blacklist.ts */
  status?: "active" | "blocked";
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    image: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    role: {
      type: String,
      enum: ["klien", "organizer", "admin"],
      default: "klien",
    },
    request: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "blocked"], default: "active" },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUser> =
  mongoose.models?.User || mongoose.model<IUser>("User", userSchema);

export default User;
