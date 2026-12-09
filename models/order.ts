import mongoose, { Schema, Model } from "mongoose";

export type OrderStatus =
  | "Requested"
  | "Accepted"
  | "Rejected"
  | "Decline"
  | "Paid"
  | "Completed"
  | "Cancelled";

export interface ITransaction {
  id: number;
  price: number;
  status: "Unpaid" | "Paid";
  paymentTime?: Date;
}

export interface IOrderCustomItem {
  itemId?: string;
  name: string;
  price: number;
  providerId?: string;
  providerRole?: "organizer" | "vendor";
}

export interface IOrder {
  profile: Record<string, unknown>;
  organizerId: string;
  package: Record<string, unknown>;
  time: Date;
  status: OrderStatus;
  totalPrice: number;
  transaction: ITransaction[];
  customItem: IOrderCustomItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    profile: { type: Schema.Types.Mixed, required: true },
    organizerId: { type: String, required: true, index: true },
    package: { type: Schema.Types.Mixed, required: true },
    time: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Requested", "Accepted", "Rejected", "Decline", "Paid", "Completed", "Cancelled"],
      default: "Requested",
      index: true,
    },
    totalPrice: { type: Number, required: true, min: 0 },
    transaction: { type: Schema.Types.Mixed, default: [] },
    customItem: { type: Schema.Types.Mixed, default: [] },
  },
  {
    timestamps: true,
  }
);

const Order: Model<IOrder> =
  mongoose.models?.Order || mongoose.model<IOrder>("Order", orderSchema);

export default Order;
