export type ProductCategory =
  | 'Hijab Segi Empat'
  | 'Pashmina'
  | 'Bergo/Instan'
  | 'Gamis'
  | 'Tunik'
  | 'Kemeja'
  | 'Paket Bundling';

export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'All Size';

export type ProductBadge = 'Best Seller' | 'Promo' | 'Stok Terbatas' | 'Baru' | '';

export interface ProductVariant {
  id: string;
  colorName: string;
  colorHex: string;
  imageUrl: string;
  gallery: string[];
  stockBySize: Partial<Record<ProductSize, number>>;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  discountPrice?: number;
  material: string;
  description: string;
  careInstructions: string;
  badge: ProductBadge;
  isFlashSale: boolean;
  flashSaleSold?: number;
  flashSaleQuota?: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
  variants: ProductVariant[];
}

export interface HeroBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  imageUrl: string;
  active: boolean;
}

export interface Voucher {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'nominal' | 'shipping';
  value: number;
  minPurchase: number;
  maxDiscount?: number;
  active: boolean;
}

export interface CartItem {
  key: string; // productId__variantId__size
  productId: string;
  productName: string;
  category: ProductCategory;
  variantId: string;
  colorName: string;
  colorHex: string;
  size: ProductSize;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  imageUrl: string;
  maxStock: number;
}

export type OrderStatus =
  | 'Menunggu Konfirmasi'
  | 'Diproses'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export type CourierOption =
  | 'JNE Reguler'
  | 'J&T Express'
  | 'SiCepat BEST'
  | 'Ambil di Toko';

export type PaymentMethod = 'Transfer Bank' | 'QRIS' | 'COD';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  whatsapp: string;
  address: string;
  courier: CourierOption;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: {
    productId: string;
    productName: string;
    colorName: string;
    size: ProductSize;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  bundleDiscount: number;
  voucherCode?: string;
  voucherDiscount: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
}

export interface FlashSaleSettings {
  active: boolean;
  title: string;
  subtitle: string;
  endsAt: string; // ISO date string
}

export interface SocialProofEntry {
  id: string;
  customerName: string;
  city: string;
  productName: string;
  minutesAgo: number;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string; // digits only e.g. 6281234567890
  instagramHandle: string;
  tiktokHandle: string;
  shopeeUrl: string;
  tokopediaUrl: string;
  tiktokShopUrl: string;
  city: string;
  email: string;
  resellerGroupText: string;
}

export type SortOption = 'terbaru' | 'termurah' | 'terlaris' | 'diskon';

export interface CatalogFilterState {
  search: string;
  category: ProductCategory | 'Semua';
  maxPrice: number;
  size: ProductSize | 'Semua';
  color: string;
  sort: SortOption;
}
