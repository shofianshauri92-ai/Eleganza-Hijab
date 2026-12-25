import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBundleDiscount,
  calculateCartTotals,
  evaluateVoucher,
  filterAndSortProducts,
  formatCountdown,
  formatOrderWhatsAppMessage,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from './commerce';
import { stripBasePath, withBasePath } from './assetUrl';
import { INITIAL_ORDERS, INITIAL_PRODUCTS, INITIAL_VOUCHERS } from '../data/seed';
import type { CartItem } from '../types/store';

function makeCartItem(overrides: Partial<CartItem>): CartItem {
  return {
    key: 'k1',
    productId: 'prod-1',
    productName: 'Voal Premium Lasercut Alora',
    category: 'Hijab Segi Empat',
    variantId: 'v-1',
    colorName: 'Dusty Rose',
    colorHex: '#C59A9E',
    size: 'All Size',
    unitPrice: 59000,
    originalPrice: 79000,
    quantity: 1,
    imageUrl: '/img.jpg',
    maxStock: 10,
    ...overrides,
  };
}

test('formatRupiah formats Indonesian currency cleanly', () => {
  assert.equal(formatRupiah(59000), 'Rp 59.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(-500), 'Rp 0');
});

test('getEffectivePrice and getDiscountPercent respect discountPrice', () => {
  assert.equal(getEffectivePrice({ price: 100000, discountPrice: 75000 }), 75000);
  assert.equal(getDiscountPercent({ price: 100000, discountPrice: 75000 }), 25);
  assert.equal(getEffectivePrice({ price: 100000 }), 100000);
  assert.equal(getDiscountPercent({ price: 100000 }), 0);
});

test('calculateBundleDiscount applies Rp 15.000 per 3 hijab items only', () => {
  const twoHijabs = [
    makeCartItem({ category: 'Hijab Segi Empat', quantity: 2 }),
    makeCartItem({ key: 'k2', category: 'Gamis', quantity: 2 }),
  ];
  const resTwo = calculateBundleDiscount(twoHijabs);
  assert.equal(resTwo.discount, 0);
  assert.equal(resTwo.remainingForNextBundle, 1);

  const threeHijabs = [
    makeCartItem({ category: 'Hijab Segi Empat', quantity: 1 }),
    makeCartItem({ key: 'k2', category: 'Pashmina', quantity: 2 }),
  ];
  const resThree = calculateBundleDiscount(threeHijabs);
  assert.equal(resThree.discount, 15000);
  assert.equal(resThree.remainingForNextBundle, 0);
});

test('evaluateVoucher handles percent, nominal, shipping, and validation errors', () => {
  const welcome = evaluateVoucher('selamatdatang', INITIAL_VOUCHERS, 200000, 15000);
  assert.equal(welcome.valid, true);
  assert.equal(welcome.discount, 20000);

  const ongkir = evaluateVoucher('GRATISONGKIR', INITIAL_VOUCHERS, 160000, 15000);
  assert.equal(ongkir.valid, true);
  assert.equal(ongkir.discount, 15000);

  const belowMin = evaluateVoucher('TERAKHIR50', INITIAL_VOUCHERS, 100000, 15000);
  assert.equal(belowMin.valid, false);
  assert.match(belowMin.error ?? '', /Minimal belanja/);

  const missing = evaluateVoucher('KODEPALSU', INITIAL_VOUCHERS, 200000, 15000);
  assert.equal(missing.valid, false);
});

test('calculateCartTotals combines bundle discount, voucher, and shipping', () => {
  const items = [makeCartItem({ unitPrice: 60000, quantity: 3 })];
  const promo10 = INITIAL_VOUCHERS.find((v) => v.code === 'PROMO10') ?? null;
  const totals = calculateCartTotals(items, promo10, 'JNE Reguler');
  // Subtotal = 180.000, bundle = -15.000 => 165.000, voucher 10% = -16.500, shipping = +15.000 => 163.500
  assert.equal(totals.subtotal, 180000);
  assert.equal(totals.bundleInfo.discount, 15000);
  assert.equal(totals.voucherDiscount, 16500);
  assert.equal(totals.shippingCost, 15000);
  assert.equal(totals.total, 163500);
});

test('filterAndSortProducts filters by category, query, size, and sorts by price', () => {
  const gamisOnly = filterAndSortProducts(INITIAL_PRODUCTS, {
    search: '',
    category: 'Gamis',
    maxPrice: 500000,
    size: 'M',
    color: 'Semua',
    sort: 'termurah',
  });
  assert.equal(gamisOnly.length, 1);
  assert.equal(gamisOnly[0].slug, 'gamis-linen-hana');

  const cheapestFirst = filterAndSortProducts(INITIAL_PRODUCTS, {
    search: '',
    category: 'Semua',
    maxPrice: 500000,
    size: 'Semua',
    color: 'Semua',
    sort: 'termurah',
  });
  assert.ok(getEffectivePrice(cheapestFirst[0]) <= getEffectivePrice(cheapestFirst[1]));
});

test('formatCountdown returns padded strings and expired flag', () => {
  const now = new Date('2026-12-25T00:00:00Z').getTime();
  const future = new Date(now + (2 * 3600 + 5 * 60 + 9) * 1000).toISOString();
  const active = formatCountdown(future, now);
  assert.deepEqual(active, { hours: '02', minutes: '05', seconds: '09', expired: false });

  const past = new Date(now - 1000).toISOString();
  assert.equal(formatCountdown(past, now).expired, true);
});

test('formatOrderWhatsAppMessage includes order id, items, voucher, and total', () => {
  const msg = formatOrderWhatsAppMessage(INITIAL_ORDERS[0], 'Eleganza Hijab');
  assert.match(msg, /NR-20261224-001/);
  assert.match(msg, /SELAMATDATANG/);
  assert.match(msg, /Siti Rahmawati/);
  assert.match(msg, /Rp 178\.800/);
});

test('stripBasePath and withBasePath handle root and GitHub Pages subpaths', () => {
  assert.equal(stripBasePath('/katalog', '/'), '/katalog');
  assert.equal(stripBasePath('/eleganza-hijab', '/eleganza-hijab/'), '/');
  assert.equal(stripBasePath('/eleganza-hijab/', '/eleganza-hijab/'), '/');
  assert.equal(stripBasePath('/eleganza-hijab/katalog', '/eleganza-hijab/'), '/katalog');
  assert.equal(stripBasePath('/eleganza-hijab/produk/voal-alora', '/eleganza-hijab/'), '/produk/voal-alora');

  assert.equal(withBasePath('/', '/'), '/');
  assert.equal(withBasePath('/katalog?kategori=Gamis', '/'), '/katalog?kategori=Gamis');
  assert.equal(withBasePath('/', '/eleganza-hijab/'), '/eleganza-hijab/');
  assert.equal(withBasePath('/katalog', '/eleganza-hijab/'), '/eleganza-hijab/katalog');
  assert.equal(
    withBasePath('/katalog?kategori=Gamis', '/eleganza-hijab/'),
    '/eleganza-hijab/katalog?kategori=Gamis'
  );
});
