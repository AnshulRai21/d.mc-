export interface SellerProduct {
  _id: string;
  productId?: string;
  productName: string;
  shortDescription?: string;
  description?: string;
  productType: string;
  brand: string;
  sku: string;
  slug: string;
  status: string;
  isActive: boolean;
  pricing: {
    basePrice: number;
    salePrice: number | null;
    costPrice?: number;
    isOnSale: boolean;
    currency: string;
    discountPercentage?: number;
  };
  inventory: {
    stockType: string;
    totalStock: number;
    availableStock: number;
    soldCount: number;
    stockStatus: string;
  };
  media: {
    mainImage: { url: string };
    images?: Array<{ url: string; isPrimary?: boolean }>;
    thumbnailUrl?: string;
    bannerUrl?: string;
    videoUrls?: string[];
  };
  platforms: string[];
  region?: string;
  viewCount?: number;
  analytics?: {
    viewCount?: number;
  };
}

export interface MetricSummary {
  totalProducts: number;
  activeProducts: number;
  totalSales: number;
  revenue: number;
  orders: number;
  conversionRate: number;
}

export interface ProductAnalytics {
  _id: string;
  productName: string;
  sku: string;
  views: number;
  sales: number;
  revenue: number;
  wishlistCount: number;
  rating: number;
  reviewsCount: number;
  status?: string;
  stock?: number;
}

export interface SellerOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  vendorTotal: number;
  itemsCount: number;
  status: string;
  createdAt: string;
}

export interface PromotionOffer {
  _id: string;
  promotionId: string;
  promotionName: string;
  promotionType: string;
  discountStrategy: {
    type: 'percentage' | 'fixed';
    value: number;
  };
  timeSettings: {
    startDate: string;
    endDate: string;
  };
  products: Array<{ _id: string; productName: string; sku: string }>;
  status: 'active' | 'paused' | 'ended';
}

export interface CouponCode {
  _id: string;
  couponId: string;
  couponCode: string;
  couponName: string;
  couponType: string;
  discount: {
    type: 'percentage' | 'fixed';
    value: number;
    maximumDiscount?: number;
  };
  minimumPurchase: number;
  validity: {
    startDate: string;
    endDate: string;
    isActive: boolean;
  };
  usageLimit: {
    totalUsageLimit: number;
    usagePerUser: number;
    totalTimesUsed: number;
  };
  status: string;
}

export interface StoreProfile {
  storeName: string;
  description: string;
  logoUrl?: string;
  logo?: string;
  bannerUrl?: string;
  banner?: string;
  policies: {
    refundPolicy: string;
    shippingPolicy: string;
  };
  contactInfo: {
    email: string;
    phone: string;
    address: string;
  };
  socialLinks: {
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
}
