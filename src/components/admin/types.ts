// Shapes returned by the Express admin API (see back-end/README.md).

export type OrderStatus = "Processing" | "In Transit" | "Delivered" | "Cancelled";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type StockStatus = "in" | "low" | "out";
export type MessageStatus = "new" | "read" | "archived";
export type ReviewStatus = "Published" | "Pending" | "Flagged";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface OrderLine {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  email: string;
  name?: string;
  shippingAddress: string;
  paymentMethod: string;
  promoCode: string | null;
  items: OrderLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface AdminProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  brand?: string;
  description?: string;
  badge?: string;
  stock: number;
  stockStatus: StockStatus;
  isFeatured?: boolean;
  isBestSeller?: boolean;
}

export interface Overview {
  kpis: {
    paidRevenue: number;
    unpaidOrdersValue: number;
    orders: number;
    openOrders: number;
    averageOrderValue: number;
    products: number;
    lowStock: number;
    outOfStock: number;
    customers: number;
    subscribers: number;
  };
  inbox: { newMessages: number; pendingReviews: number };
  salesByDay: { date: string; sales: number; orders: number }[];
  ordersByStatus: Record<OrderStatus, number>;
  topProducts: { id: string; name: string; image: string; units: number; sales: number }[];
  lowStock: { id: string; name: string; sku: string; stock: number; image: string }[];
  recentOrders: Order[];
}

export interface Customer {
  email: string;
  name: string | null;
  registered: boolean;
  joinedAt: string | null;
  orders: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

export interface InboxMessage {
  id: string;
  createdAt: string;
  status: MessageStatus;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface Review {
  id: string;
  clientName: string;
  productId: string;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  status: ReviewStatus;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string | null;
  action: string;
  target: string | null;
  detail: string | null;
  ip: string;
}
