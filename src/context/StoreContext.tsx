import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BANNERS,
  INITIAL_FLASH_SALE,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  INITIAL_VOUCHERS,
} from '../data/seed';
import type {
  CartItem,
  CourierOption,
  FlashSaleSettings,
  HeroBanner,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductSize,
  StoreSettings,
  Voucher,
} from '../types/store';
import { stripBasePath, withBasePath } from '../utils/assetUrl';
import {
  calculateCartTotals,
  evaluateVoucher,
  generateOrderId,
  getEffectivePrice,
} from '../utils/commerce';

const STORAGE_KEYS = {
  cart: 'noura_cart_v1',
  voucher: 'noura_voucher_v1',
  products: 'noura_products_v1',
  banners: 'noura_banners_v1',
  vouchers: 'noura_vouchers_v1',
  orders: 'noura_orders_v1',
  flashSale: 'noura_flashsale_v1',
  welcomeDismissed: 'noura_welcome_dismissed_v1',
  promoBarDismissed: 'noura_promobar_dismissed_v1',
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export interface PlaceOrderInput {
  customerName: string;
  whatsapp: string;
  address: string;
  courier: CourierOption;
  paymentMethod: PaymentMethod;
  notes?: string;
}

interface StoreContextValue {
  // Navigation
  currentPath: string;
  currentSearch: string;
  navigate: (to: string) => void;

  // Data
  settings: StoreSettings;
  products: Product[];
  banners: HeroBanner[];
  vouchers: Voucher[];
  orders: OrderRecord[];
  flashSale: FlashSaleSettings;

  // Cart & Voucher
  cart: CartItem[];
  activeVoucherCode: string | null;
  activeVoucher: Voucher | null;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, variantId: string, size: ProductSize, quantity?: number) => void;
  updateCartQty: (key: string, nextQty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyVoucherCode: (code: string) => { ok: boolean; message: string };
  removeVoucher: () => void;

  // Checkout
  placeOrder: (input: PlaceOrderInput) => OrderRecord;

  // Admin CRUD
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  saveBanner: (banner: HeroBanner) => void;
  toggleBannerActive: (id: string) => void;
  updateFlashSale: (next: Partial<FlashSaleSettings>) => void;
  saveVoucher: (voucher: Voucher) => void;
  deleteVoucher: (id: string) => void;
  toggleVoucherActive: (id: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Promos & UI Feedback
  welcomeOpen: boolean;
  openWelcomePopup: () => void;
  closeWelcomePopup: () => void;
  promoBarVisible: boolean;
  dismissPromoBar: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? stripBasePath(window.location.pathname) : '/'
  );
  const [currentSearch, setCurrentSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );

  const [products, setProducts] = useState<Product[]>(() =>
    readJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [banners, setBanners] = useState<HeroBanner[]>(() =>
    readJson<HeroBanner[]>(STORAGE_KEYS.banners, INITIAL_BANNERS)
  );
  const [vouchers, setVouchers] = useState<Voucher[]>(() =>
    readJson<Voucher[]>(STORAGE_KEYS.vouchers, INITIAL_VOUCHERS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJson<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [flashSale, setFlashSale] = useState<FlashSaleSettings>(() => {
    const stored = readJson<FlashSaleSettings>(STORAGE_KEYS.flashSale, INITIAL_FLASH_SALE);
    // Keep initial demo flash sale alive if expired on boot
    if (new Date(stored.endsAt).getTime() <= Date.now()) {
      return {
        ...stored,
        endsAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      };
    }
    return stored;
  });

  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>(STORAGE_KEYS.cart, []));
  const [activeVoucherCode, setActiveVoucherCode] = useState<string | null>(() =>
    readJson<string | null>(STORAGE_KEYS.voucher, null)
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [promoBarVisible, setPromoBarVisible] = useState<boolean>(
    () => !readJson<boolean>(STORAGE_KEYS.promoBarDismissed, false)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const settings = INITIAL_STORE_SETTINGS;

  // Persist to localStorage
  useEffect(() => writeJson(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeJson(STORAGE_KEYS.banners, banners), [banners]);
  useEffect(() => writeJson(STORAGE_KEYS.vouchers, vouchers), [vouchers]);
  useEffect(() => writeJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeJson(STORAGE_KEYS.flashSale, flashSale), [flashSale]);
  useEffect(() => writeJson(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeJson(STORAGE_KEYS.voucher, activeVoucherCode), [activeVoucherCode]);

  // History navigation listener
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(stripBasePath(window.location.pathname));
      setCurrentSearch(window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [pathname, searchPart] = to.split('?');
    const normalizedPath = pathname
      ? pathname.startsWith('/')
        ? pathname
        : `/${pathname}`
      : '/';
    const normalizedSearch = searchPart ? `?${searchPart}` : '';
    const historyUrl = withBasePath(`${normalizedPath}${normalizedSearch}`);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', historyUrl);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setCurrentPath(normalizedPath);
    setCurrentSearch(normalizedSearch);
  }, []);

  // Polite welcome popup for first-time visitors (>= 10s dwell + interaction intent)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const alreadyDismissed = readJson<boolean>(STORAGE_KEYS.welcomeDismissed, false);
    if (alreadyDismissed) return;
    if (currentPath === '/admin' || currentPath === '/bio' || currentPath === '/brosur') return;

    let interacted = false;
    let dwelled = false;
    let shown = false;

    const tryShow = () => {
      if (shown || !interacted || !dwelled) return;
      shown = true;
      setWelcomeOpen(true);
    };

    const onInteract = () => {
      interacted = true;
      tryShow();
    };

    const timer = window.setTimeout(() => {
      dwelled = true;
      tryShow();
    }, 10500);

    window.addEventListener('scroll', onInteract, { passive: true, once: true });
    window.addEventListener('pointerdown', onInteract, { passive: true, once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onInteract);
      window.removeEventListener('pointerdown', onInteract);
    };
  }, [currentPath]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const activeVoucher = useMemo(() => {
    if (!activeVoucherCode) return null;
    return vouchers.find((v) => v.code.toUpperCase() === activeVoucherCode.toUpperCase()) ?? null;
  }, [activeVoucherCode, vouchers]);

  const addToCart = useCallback(
    (product: Product, variantId: string, size: ProductSize, quantity: number = 1) => {
      const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      if (!variant) return;
      const availableStock = variant.stockBySize[size] ?? 0;
      if (availableStock <= 0) {
        showToast('Maaf, stok varian ini sedang habis.');
        return;
      }

      const key = `${product.id}__${variant.id}__${size}`;
      const unitPrice = getEffectivePrice(product);

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(availableStock, existing.quantity + quantity);
          return prev.map((item) => (item.key === key ? { ...item, quantity: nextQty, maxStock: availableStock } : item));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            productName: product.name,
            category: product.category,
            variantId: variant.id,
            colorName: variant.colorName,
            colorHex: variant.colorHex,
            size,
            unitPrice,
            originalPrice: product.price,
            quantity: Math.min(availableStock, Math.max(1, quantity)),
            imageUrl: variant.imageUrl,
            maxStock: availableStock,
          },
        ];
      });

      setCartDrawerOpen(true);
      showToast(`${product.name} ditambahkan ke keranjang`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(item.maxStock, nextQty) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setActiveVoucherCode(null);
  }, []);

  const applyVoucherCode = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const totals = calculateCartTotals(cart, null, 'JNE Reguler');
      const subtotalAfterBundle = Math.max(0, totals.subtotal - totals.bundleInfo.discount);
      const evalRes = evaluateVoucher(code, vouchers, subtotalAfterBundle, totals.shippingCost);
      if (!evalRes.valid || !evalRes.voucher) {
        return { ok: false, message: evalRes.error ?? 'Kode voucher tidak valid.' };
      }
      setActiveVoucherCode(evalRes.voucher.code);
      return { ok: true, message: `Voucher ${evalRes.voucher.code} berhasil diterapkan.` };
    },
    [cart, vouchers]
  );

  const removeVoucher = useCallback(() => {
    setActiveVoucherCode(null);
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): OrderRecord => {
      const totals = calculateCartTotals(cart, activeVoucher, input.courier);
      const order: OrderRecord = {
        id: generateOrderId(orders.length),
        createdAt: new Date().toISOString(),
        customerName: input.customerName.trim(),
        whatsapp: input.whatsapp.trim(),
        address: input.address.trim(),
        courier: input.courier,
        paymentMethod: input.paymentMethod,
        notes: input.notes?.trim() || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          colorName: item.colorName,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        subtotal: totals.subtotal,
        bundleDiscount: totals.bundleInfo.discount,
        voucherCode: totals.voucherDiscount > 0 ? activeVoucher?.code : undefined,
        voucherDiscount: totals.voucherDiscount,
        shippingCost: totals.shippingCost,
        total: totals.total,
        status: 'Menunggu Konfirmasi',
      };

      setOrders((prev) => [order, ...prev]);

      // Decrease stock gently for purchased variants
      setProducts((prev) =>
        prev.map((prod) => {
          const matchingItems = cart.filter((ci) => ci.productId === prod.id);
          if (matchingItems.length === 0) return prod;
          const totalSoldAdd = matchingItems.reduce((sum, ci) => sum + ci.quantity, 0);
          return {
            ...prod,
            soldCount: prod.soldCount + totalSoldAdd,
            flashSaleSold: prod.isFlashSale
              ? (prod.flashSaleSold ?? 0) + totalSoldAdd
              : prod.flashSaleSold,
            variants: prod.variants.map((variant) => {
              const vItems = matchingItems.filter((ci) => ci.variantId === variant.id);
              if (vItems.length === 0) return variant;
              const nextStock = { ...variant.stockBySize };
              for (const vi of vItems) {
                const cur = nextStock[vi.size] ?? 0;
                nextStock[vi.size] = Math.max(0, cur - vi.quantity);
              }
              return { ...variant, stockBySize: nextStock };
            }),
          };
        })
      );

      setCart([]);
      setActiveVoucherCode(null);
      return order;
    },
    [activeVoucher, cart, orders.length]
  );

  // Admin CRUD handlers
  const saveProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const saveBanner = useCallback((banner: HeroBanner) => {
    setBanners((prev) => {
      const exists = prev.some((b) => b.id === banner.id);
      return exists ? prev.map((b) => (b.id === banner.id ? banner : b)) : [banner, ...prev];
    });
  }, []);

  const toggleBannerActive = useCallback((id: string) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b)));
  }, []);

  const updateFlashSale = useCallback((next: Partial<FlashSaleSettings>) => {
    setFlashSale((prev) => ({ ...prev, ...next }));
  }, []);

  const saveVoucher = useCallback((voucher: Voucher) => {
    setVouchers((prev) => {
      const normalized = { ...voucher, code: voucher.code.trim().toUpperCase() };
      const exists = prev.some((v) => v.id === normalized.id);
      return exists
        ? prev.map((v) => (v.id === normalized.id ? normalized : v))
        : [normalized, ...prev];
    });
  }, []);

  const deleteVoucher = useCallback((id: string) => {
    setVouchers((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const toggleVoucherActive = useCallback((id: string) => {
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, active: !v.active } : v)));
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const openWelcomePopup = useCallback(() => setWelcomeOpen(true), []);
  const closeWelcomePopup = useCallback(() => {
    setWelcomeOpen(false);
    writeJson(STORAGE_KEYS.welcomeDismissed, true);
  }, []);

  const dismissPromoBar = useCallback(() => {
    setPromoBarVisible(false);
    writeJson(STORAGE_KEYS.promoBarDismissed, true);
  }, []);

  const value: StoreContextValue = {
    currentPath,
    currentSearch,
    navigate,
    settings,
    products,
    banners,
    vouchers,
    orders,
    flashSale,
    cart,
    activeVoucherCode,
    activeVoucher,
    cartDrawerOpen,
    setCartDrawerOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyVoucherCode,
    removeVoucher,
    placeOrder,
    saveProduct,
    deleteProduct,
    saveBanner,
    toggleBannerActive,
    updateFlashSale,
    saveVoucher,
    deleteVoucher,
    toggleVoucherActive,
    updateOrderStatus,
    welcomeOpen,
    openWelcomePopup,
    closeWelcomePopup,
    promoBarVisible,
    dismissPromoBar,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
