export interface UserProfile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'guest' | 'customer' | 'vendor' | 'admin';
  status: string;
  profileImage: string;
  bio?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  socialLinks?: {
    discord?: string;
    steam?: string;
    twitter?: string;
  };
  rewards: {
    totalPoints: number;
    pointsEarned: number;
    pointsRedeemed: number;
    membershipTier: 'bronze' | 'silver' | 'gold' | 'diamond';
  };
  referralCode: string;
  kyc?: {
    status: string;
    aadharNumber?: string;
    panNumber?: string;
  };
  bankDetails?: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    accountType: string;
  };
}

export interface Pricing {
  basePrice: number;
  salePrice: number | null;
  isOnSale: boolean;
  discountPercentage: number;
  currency: string;
}

export interface Inventory {
  stockType: 'digital';
  totalStock: number;
  availableStock: number;
  soldCount: number;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export interface Product {
  _id: string;
  productId: string;
  productName: string;
  slug: string;
  shortDescription: string;
  description: string;
  productType: 'game_key' | 'subscription' | 'gift_card';
  brand: string;
  tags: string[];
  platforms: string[];
  region: string;
  vendor: string;
  vendorName: string;
  sku: string;
  pricing: Pricing;
  inventory: Inventory;
  media: {
    mainImage: { url: string };
    images: Array<{ url: string; isPrimary: boolean }>;
  };
  ratings: {
    averageRating: number;
    totalReviews: number;
  };
  status: 'active' | 'paused' | 'suspended';
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product | string;
  productName: string;
  productImage: string;
  sku: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Cart {
  _id: string;
  cartId: string;
  user: string;
  items: CartItem[];
  summary: {
    itemCount: number;
    uniqueItems: number;
    subtotal: number;
    totalDiscount: number;
    totalTax: number;
    total: number;
    currency: string;
  };
}

export interface OrderItem {
  product: string;
  productName: string;
  productImage: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productType: string;
  itemStatus: string;
  digitalDelivery: {
    isDigital: boolean;
    deliveredAt: string;
    deliveryKey: string;
    downloadLink: string;
  };
}

export interface Order {
  _id: string;
  orderId: string;
  orderNumber: string;
  user: string;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  status: 'pending' | 'completed' | 'cancelled';
  payment: {
    method: string;
    status: string;
    amount: number;
    currency: string;
    paidAt?: string;
  };
  pricing: {
    itemCount: number;
    subtotal: number;
    totalDiscount: number;
    totalTax: number;
    total: number;
  };
  digitalDelivery?: {
    isDigitalOrder: boolean;
    deliveryKeys: Array<{
      productId: string;
      key: string;
      deliveredAt: string;
      downloadLink: string;
    }>;
  };
  createdAt: string;
}

export interface WalletTransaction {
  _id: string;
  transactionId: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  relatedOrder?: string;
  balanceBefore: number;
  balanceAfter: number;
  status: 'completed' | 'pending' | 'failed';
  performedAt: string;
}

export interface Wallet {
  _id: string;
  walletId: string;
  owner: string;
  balance: {
    currentBalance: number;
    totalEarned: number;
    totalSpent: number;
    totalRefunded: number;
  };
  currency: string;
  status: string;
  transactions: WalletTransaction[];
}

export interface SupportTicket {
  _id: string;
  ticketId: string;
  ticketNumber: string;
  createdBy: string;
  creatorName: string;
  subject: string;
  description: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  createdAt: string;
}
