import type {
  CartItem,
  CatalogFilterState,
  CourierOption,
  OrderRecord,
  Product,
  ProductCategory,
  ProductSize,
  Voucher,
} from '../types/store';

export const HIJAB_CATEGORIES: ProductCategory[] = [
  'Hijab Segi Empat',
  'Pashmina',
  'Bergo/Instan',
];

export const HIJAB_BUNDLE_MIN_QTY = 3;
export const HIJAB_BUNDLE_DISCOUNT_PER_SET = 15000;

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

export function getDiscountPercent(product: Pick<Product, 'price' | 'discountPrice'>): number {
  const effective = getEffectivePrice(product);
  if (effective >= product.price || product.price <= 0) return 0;
  return Math.round(((product.price - effective) / product.price) * 100);
}

export function getTotalProductStock(product: Product): number {
  return product.variants.reduce((sum, variant) => {
    const variantTotal = Object.values(variant.stockBySize).reduce<number>(
      (acc, qty) => acc + (typeof qty === 'number' && qty > 0 ? qty : 0),
      0
    );
    return sum + variantTotal;
  }, 0);
}

export function getAvailableSizes(product: Product): ProductSize[] {
  const sizes = new Set<ProductSize>();
  for (const variant of product.variants) {
    for (const [size, qty] of Object.entries(variant.stockBySize)) {
      if (typeof qty === 'number' && qty >= 0) {
        sizes.add(size as ProductSize);
      }
    }
  }
  return Array.from(sizes);
}

export function getShippingCost(courier: CourierOption): number {
  switch (courier) {
    case 'Ambil di Toko':
      return 0;
    case 'J&T Express':
      return 14000;
    case 'SiCepat BEST':
      return 18000;
    case 'JNE Reguler':
    default:
      return 15000;
  }
}

export function calculateHijabQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    return HIJAB_CATEGORIES.includes(item.category) ? sum + item.quantity : sum;
  }, 0);
}

export function calculateBundleDiscount(items: CartItem[]): {
  hijabCount: number;
  sets: number;
  discount: number;
  remainingForNextBundle: number;
} {
  const hijabCount = calculateHijabQuantity(items);
  const sets = Math.floor(hijabCount / HIJAB_BUNDLE_MIN_QTY);
  const remainder = hijabCount % HIJAB_BUNDLE_MIN_QTY;
  return {
    hijabCount,
    sets,
    discount: sets * HIJAB_BUNDLE_DISCOUNT_PER_SET,
    remainingForNextBundle: remainder === 0 ? 0 : HIJAB_BUNDLE_MIN_QTY - remainder,
  };
}

export interface VoucherEvaluation {
  valid: boolean;
  discount: number;
  error?: string;
  voucher?: Voucher;
}

export function evaluateVoucher(
  codeInput: string,
  vouchers: Voucher[],
  subtotalAfterBundle: number,
  shippingCost: number
): VoucherEvaluation {
  const normalized = codeInput.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discount: 0, error: 'Masukkan kode voucher terlebih dahulu.' };
  }

  const voucher = vouchers.find((v) => v.code.toUpperCase() === normalized);
  if (!voucher) {
    return { valid: false, discount: 0, error: `Kode "${normalized}" tidak ditemukan.` };
  }
  if (!voucher.active) {
    return { valid: false, discount: 0, error: `Kode "${normalized}" sedang tidak aktif.` };
  }
  if (subtotalAfterBundle < voucher.minPurchase) {
    return {
      valid: false,
      discount: 0,
      error: `Minimal belanja ${formatRupiah(voucher.minPurchase)} untuk memakai ${voucher.code}.`,
    };
  }

  let discount = 0;
  if (voucher.discountType === 'percent') {
    discount = Math.round((subtotalAfterBundle * voucher.value) / 100);
    if (voucher.maxDiscount && discount > voucher.maxDiscount) {
      discount = voucher.maxDiscount;
    }
  } else if (voucher.discountType === 'nominal') {
    discount = Math.min(voucher.value, subtotalAfterBundle);
  } else if (voucher.discountType === 'shipping') {
    discount = Math.min(voucher.value, shippingCost);
  }

  return { valid: true, discount, voucher };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  bundleInfo: ReturnType<typeof calculateBundleDiscount>;
  voucherDiscount: number;
  shippingCost: number;
  total: number;
}

export function calculateCartTotals(
  items: CartItem[],
  activeVoucher: Voucher | null,
  courier: CourierOption = 'JNE Reguler'
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const bundleInfo = calculateBundleDiscount(items);
  const subtotalAfterBundle = Math.max(0, subtotal - bundleInfo.discount);
  const shippingCost = items.length > 0 ? getShippingCost(courier) : 0;

  let voucherDiscount = 0;
  if (activeVoucher && items.length > 0) {
    const res = evaluateVoucher(activeVoucher.code, [activeVoucher], subtotalAfterBundle, shippingCost);
    voucherDiscount = res.valid ? res.discount : 0;
  }

  const total = Math.max(0, subtotalAfterBundle + shippingCost - voucherDiscount);
  return {
    itemCount,
    subtotal,
    bundleInfo,
    voucherDiscount,
    shippingCost,
    total,
  };
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState
): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'Semua' && product.category !== filters.category) {
      return false;
    }

    const effectivePrice = getEffectivePrice(product);
    if (filters.maxPrice > 0 && effectivePrice > filters.maxPrice) {
      return false;
    }

    if (query) {
      const haystack = `${product.name} ${product.category} ${product.material} ${product.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    if (filters.size !== 'Semua') {
      const hasSizeInStock = product.variants.some((variant) => {
        const qty = variant.stockBySize[filters.size as ProductSize];
        return typeof qty === 'number' && qty > 0;
      });
      if (!hasSizeInStock) return false;
    }

    if (filters.color !== 'Semua') {
      const hasColor = product.variants.some(
        (variant) => variant.colorName.toLowerCase() === filters.color.toLowerCase()
      );
      if (!hasColor) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'termurah':
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      break;
    case 'terlaris':
      sorted.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case 'diskon':
      sorted.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
      break;
    case 'terbaru':
    default:
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }

  return sorted;
}

export function formatCountdown(targetIso: string, nowMs: number = Date.now()): {
  hours: string;
  minutes: string;
  seconds: string;
  expired: boolean;
} {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (!Number.isFinite(diff) || diff <= 0) {
    return { hours: '00', minutes: '00', seconds: '00', expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return {
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
    expired: false,
  };
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function formatDirectBuyWhatsAppMessage(params: {
  brandName: string;
  productName: string;
  colorName: string;
  size: ProductSize;
  quantity: number;
  unitPrice: number;
  productUrl?: string;
}): string {
  const lines = [
    `Halo Admin ${params.brandName}, saya ingin pesan langsung:`,
    '',
    `Produk: ${params.productName}`,
    `Warna: ${params.colorName}`,
    `Ukuran: ${params.size}`,
    `Jumlah: ${params.quantity} pcs`,
    `Harga Satuan: ${formatRupiah(params.unitPrice)}`,
    `Total Sementara: ${formatRupiah(params.unitPrice * params.quantity)}`,
  ];
  if (params.productUrl) {
    lines.push(`Link: ${params.productUrl}`);
  }
  lines.push('', 'Apakah stok masih tersedia?');
  return lines.join('\n');
}

export function formatOrderWhatsAppMessage(order: OrderRecord, brandName: string): string {
  const itemLines = order.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.productName} (${item.colorName} / ${item.size}) × ${item.quantity} = ${formatRupiah(
        item.unitPrice * item.quantity
      )}`
  );

  const lines = [
    `Halo Admin ${brandName}, saya sudah membuat pesanan di website:`,
    '',
    `No. Pesanan: ${order.id}`,
    `Nama: ${order.customerName}`,
    `No. WA: ${order.whatsapp}`,
    `Alamat: ${order.address}`,
    `Kurir: ${order.courier}`,
    `Pembayaran: ${order.paymentMethod}`,
    '',
    'Detail Pesanan:',
    ...itemLines,
    '',
    `Subtotal: ${formatRupiah(order.subtotal)}`,
  ];

  if (order.bundleDiscount > 0) {
    lines.push(`Diskon Bundling Hijab: -${formatRupiah(order.bundleDiscount)}`);
  }
  if (order.voucherCode && order.voucherDiscount > 0) {
    lines.push(`Voucher (${order.voucherCode}): -${formatRupiah(order.voucherDiscount)}`);
  }
  lines.push(`Ongkos Kirim: ${formatRupiah(order.shippingCost)}`);
  lines.push(`Total Bayar: ${formatRupiah(order.total)}`);
  if (order.notes) {
    lines.push(`Catatan: ${order.notes}`);
  }
  lines.push('', 'Mohon info konfirmasi pesanan & total akhirnya ya Kak. Terima kasih.');
  return lines.join('\n');
}

export function formatResellerBroadcastMessage(params: {
  title: string;
  promoNote: string;
  storeName: string;
  whatsappNumber: string;
  products: Product[];
}): string {
  const lines = [
    `*${params.title.toUpperCase()}*`,
    `${params.storeName}`,
    '',
    params.promoNote,
    '',
    '*Daftar Koleksi Promo:*',
    ...params.products.map((product, i) => {
      const effective = getEffectivePrice(product);
      const disc = getDiscountPercent(product);
      const colors = product.variants.map((v) => v.colorName).join(', ');
      return `${i + 1}. ${product.name}\n   Harga: ${formatRupiah(effective)}${
        disc > 0 ? ` (normal ${formatRupiah(product.price)}, hemat ${disc}%)` : ''
      }\n   Warna: ${colors}`;
    }),
    '',
    'Kode Voucher Spesial: *SELAMATDATANG* (Diskon 10%)',
    `Order / Tanya Stok WA: https://wa.me/${params.whatsappNumber.replace(/\D/g, '')}`,
  ];
  return lines.join('\n');
}

export function generateOrderId(existingCount: number, now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const seq = String(existingCount + 1).padStart(3, '0');
  return `NR-${yyyy}${mm}${dd}-${seq}`;
}
