export type PageRoute =
  | 'home'
  | 'categories'
  | 'best-sellers'
  | 'new-arrivals'
  | 'offers'
  | 'product'
  | 'checkout'
  | 'order-confirmation'
  | 'admin'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'shipping'
  | 'returns';

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  categoryId: string;
  categoryName: string;
  status: 'active' | 'draft';
  position: number;
  stock: number;
  description: string;
  tagline?: string;
  highlights: string[];
  specifications?: { label: string; value: string }[];
  usageGuide?: string[];
  imageUrl: string;
  heroImageUrl?: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  isHero?: boolean;
  offerNote?: string;
  deliveryInfo: {
    shipping: string;
    payment: string;
    dispatch: string;
    support: string;
  };
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  iconKey:
    | 'perfume'
    | 'appliances'
    | 'books'
    | 'electronics'
    | 'fashion'
    | 'kitchen'
    | 'gifts';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CustomerAddress {
  fullName: string;
  mobile: string;
  houseNo: string;
  streetVillage: string;
  areaLocality: string;
  city: string;
  state: string;
  pinCode: string;
  quickAddress?: string;
}

export interface OrderSnapshotItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderSnapshot {
  items: OrderSnapshotItem[];
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'Cash on Delivery';
  address: CustomerAddress;
  deliveryAddressText: string;
  whatsappUrl: string;
  whatsappMessage: string;
  createdAt: string;
}
