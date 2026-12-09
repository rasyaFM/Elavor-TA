import mongoose, { Schema, Model } from "mongoose";

export interface ICustomItem {
  name: string;
  price: number;
  description?: string;
}

export interface ICategory {
  id?: string | number;
  name: string;
}

export interface IPackage {
  name: string;
  userId: string;
  description: string;
  category: ICategory;
  price: number;
  image?: string;
  customItem: ICustomItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

const customItemSchema = new Schema<ICustomItem>(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String },
  },
  { _id: false }
);

const packageSchema = new Schema<IPackage>(
  {
    name: { type: String, required: true, trim: true },
    userId: { type: String, required: true, index: true },
    description: { type: String, required: true },
    category: {
      id: { type: String },
      name: { type: String, required: true },
    },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },
    customItem: { type: [customItemSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

const Package: Model<IPackage> =
  mongoose.models?.Package || mongoose.model<IPackage>("Package", packageSchema);

export default Package;
