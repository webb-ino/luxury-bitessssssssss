// Shared domain types. Firestore M3 builds on these shapes.

export type Localized = { en: string; hi: string };

export type Tag = Localized;

export type Allergen =
  | 'gluten'
  | 'dairy'
  | 'egg'
  | 'nuts'
  | 'seeds'
  | 'soy'
  | 'sesame';

export type Product = {
  id: string;
  slug: string;
  name: Localized;
  description: Localized;
  categoryId: string;
  price: number;
  images: string[];
  tags: Tag[];
  allergens: Allergen[];
  stock: number | null; // null = unlimited
  dailyLimit: number | null;
  soldOut: boolean;
  hidden: boolean;
  sortOrder: number;
};

export type Category = {
  id: string;
  name: Localized;
  slug: string;
  sortOrder: number;
};

export type CartLine = {
  productId: string;
  slug: string;
  name: Localized;
  unitPrice: number;
  qty: number;
  image?: string;
};

export type FulfilmentType = 'pickup' | 'delivery';

export type OrderDraft = {
  items: CartLine[];
  fulfilment: {
    type: FulfilmentType;
    address?: string;
    date: string;
    timeSlot: string;
  };
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  notes?: string;
  whatsappConsent: boolean;
};

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type Order = OrderDraft & {
  id: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  whatsapp_sent_manually?: boolean;
  whatsapp_sent_at?: string;
  createdAt: string;
};

export type OrderCounters = Record<OrderStatus, number>;
