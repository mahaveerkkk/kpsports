export type Category = 'cricket' | 'football' | 'polo' | 'activewear';

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: Category;
  basePrice: number;
  moq: number;
  rating: number;
  tag: string;
  image: string;
  gallery?: string[];
  description: string;
  features: string[];
  fabrics?: string[];
  collars?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface PlayerRosterEntry {
  name: string;
  number: string;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | '3XL';
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  title: string;
  image: string;
  category: Category;
  unitPrice: number;
  basePrice: number;
  quantity: number;
  teamName: string;
  fabric: string;
  collar: string;
  sponsorLogo?: string;
  playerRoster: PlayerRosterEntry[];
  customDesignPreview?: string;
}

export type PaymentStatus = 'Pending' | 'Advance Paid' | 'Fully Paid' | 'Failed';
export type ProductionStatus =
  | 'Pending'
  | 'Design Approved'
  | 'In Printing'
  | 'Quality Check'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  teamName?: string;
  shippingAddress: string;
  items: CartItem[];
  subtotal: number;
  gst: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentId: string;
  razorpayOrderId?: string;
  paymentStatus: PaymentStatus;
  productionStatus: ProductionStatus;
  adminNotes?: string;
  createdAt: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Converted' | 'Archived';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  quantity: number;
  message: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface StoreSettings {
  announcementText: string;
  whatsappNumber: string;
  gstPercent: number;
  advancePercent: number;
  defaultMoq: number;
}
