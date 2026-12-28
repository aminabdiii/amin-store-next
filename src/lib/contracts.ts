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
