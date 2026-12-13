// Tipe bersama untuk form order

export type TAddon = {
  /** Kunci lokal (add-on dari paket tidak punya id di database) */
  key: string;
  name: string;
  price: number;
  description?: string;
};

export type TRequestItem = {
  id: number;
  name: string;
  price: number;
  request: true;
};

export type TBuyer = {
  address: string;
  phone: string;
  postalCode: string;
  city: string;
  country: string;
};

export type TBuyerErrors = Partial<Record<keyof TBuyer | "date", string>>;
