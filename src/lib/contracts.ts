export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface Media {
  id: string;
  url: string;
}

export interface Category {
  id: number;
  slug: string;
  titleFa?: string | null;
  title: string;
  image?: Media | null;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: string;
  discount: number;
  rating: string;
  views: number;
  shippingLeadDays: number;
  isPreSale: boolean;
  isAvailable: boolean;
  saleEnabled: boolean;
  archivedAt?: string | null;
  currency: "USD";
  category: Category;
  images: (Media & { position: number })[];
  options: { id: number; name: string; values: { id: number; value: string }[] }[];
  variants: { id: number; stock: number; options: Record<string, string> }[];
}

export interface Article {
  createdAt?: string;
  id: number;
  title: string;
  content: string;
  image: Media | null;
}

export interface User {
  id: string;
  email: string;
  username: string;
  active: boolean;
  createdAt: string;
  fullName: string;
  role: "ADMIN" | "CUSTOMER";
  avatar: Media | null;
}

export interface ApiFailure {
  statusCode?: number;
  code?: string;
  requestId?: string;
  message?: string | string[];
}

export type Faq = { id: number; title: string; description: string };
export type Brand = { id: number; title: string; image: Media | null };
export type Feature = Faq & { image: Media | null };

export interface Review {
  id: number;
  productId: number;
  userId: string;
  content: string;
  rating: number;
  approved: boolean;
  createdAt: string;
  user: { fullName: string; avatarUrl: string | null };
}
export interface CartItem {
  variantId: number;
  productId: number;
  quantity: number;
  title: string;
  price: string;
  discount: number;
  netUnitPrice: string;
  lineTotal: string;
  stock: number;
  isAvailable: boolean;
  imageUrl: string | null;
  options: Record<string, string>;
}
export interface Cart {
  cartItems: CartItem[];
  total: string;
  currency: "USD";
  requiresResolution: boolean;
  adjusted?: boolean;
  merged?: boolean;
}
export interface Order {
  id: number;
  userId: string | null;
  status: "PLACED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  total: string;
  currency: string;
  deliveryDate: string | null;
  createdAt: string;
  paymentStatus: "LEGACY_UNKNOWN" | "NOT_COLLECTED";
  items: {
    id: number;
    productId: number | null;
    title: string;
    imageUrl: string | null;
    quantity: number;
    netUnitPrice: string;
    options: Record<string, string>;
  }[];
}
