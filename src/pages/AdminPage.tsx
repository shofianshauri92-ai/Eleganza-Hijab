import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { ASSETS, STORE_CATEGORIES } from '../data/seed';
import type {
  OrderStatus,
  Product,
  ProductBadge,
  ProductCategory,
  ProductSize,
  Voucher,
} from '../types/store';
import { formatRupiah, getEffectivePrice, getTotalProductStock } from '../utils/commerce';

type AdminTab = 'produk' | 'banner' | 'voucher' | 'pesanan';

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

const BADGE_OPTIONS: ProductBadge[] = ['', 'Best Seller', 'Promo', 'Stok Terbatas', 'Baru'];

export function AdminPage() {
  const {
    products,
    saveProduct,
    deleteProduct,
    banners,
    toggleBannerActive,
    saveBanner,
    flashSale,
    updateFlashSale,
    vouchers,
    saveVoucher,
    deleteVoucher,
    toggleVoucherActive,
    orders,
    updateOrderStatus,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('produk');

  // Product modal editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  // Voucher creation state
  const [vCode, setVCode] = useState('');
  const [vDesc, setVDesc] = useState('');
  const [vType, setVType] = useState<'percent' | 'nominal' | 'shipping'>('percent');
  const [vValue, setVValue] = useState<number>(15);
  const [vMin, setVMin] = useState<number>(100000);
  const [vError, setVError] = useState<string | null>(null);

  const openNewProduct = () => {
    const id = `prod-${Date.now()}`;
    setEditingProduct({
      id,
      slug: `produk-baru-${Date.now()}`,
      name: '',
      category: 'Hijab Segi Empat',
      price: 89000,
      discountPrice: 69000,
      material: 'Voal Premium',
      description: 'Deskripsi singkat bahan dan keunggulan produk.',
      careInstructions: 'Cuci lembut dengan tangan.',
      badge: 'Baru',
      isFlashSale: false,
      soldCount: 0,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      variants: [
        {
          id: `v-${Date.now()}`,
          colorName: 'Dusty Rose',
          colorHex: '#C59A9E',
          imageUrl: ASSETS.voalHijab,
          gallery: [ASSETS.voalHijab],
          stockBySize: { 'All Size': 20 },
        },
      ],
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(JSON.parse(JSON.stringify(product)) as Product);
    setProductModalOpen(true);
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;
    const cleanSlug =
      editingProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || editingProduct.id;
    saveProduct({ ...editingProduct, slug: cleanSlug });
    setProductModalOpen(false);
    setEditingProduct(null);
    showToast('Data produk berhasil disimpan');
  };

  const handleUpdateVariantStock = (variantIdx: number, size: ProductSize, qty: number) => {
    if (!editingProduct) return;
    const nextVariants = editingProduct.variants.map((v, i) => {
      if (i !== variantIdx) return v;
      return {
        ...v,
        stockBySize: {
          ...v.stockBySize,
          [size]: Math.max(0, qty),
        },
      };
    });
    setEditingProduct({ ...editingProduct, variants: nextVariants });
  };

  const handleAddVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = vCode.trim().toUpperCase();
    if (!cleanCode) {
      setVError('Kode voucher wajib diisi.');
      return;
    }
    if (vValue <= 0) {
      setVError('Nilai diskon harus lebih dari 0.');
      return;
    }
    setVError(null);
    const newVoucher: Voucher = {
      id: `vc-${Date.now()}`,
      code: cleanCode,
      description: vDesc.trim() || `Diskon spesial ${cleanCode}`,
      discountType: vType,
      value: vValue,
      minPurchase: Math.max(0, vMin),
      maxDiscount: vType === 'percent' ? 50000 : undefined,
      active: true,
    };
    saveVoucher(newVoucher);
    setVCode('');
    setVDesc('');
    setVValue(10);
    setVMin(100000);
    showToast(`Voucher ${cleanCode} ditambahkan`);
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Dibatalkan')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2DC] pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B655F] mb-1">
            Panel Pemilik Toko
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#22201E]">
            Dashboard Admin
          </h1>
          <p className="text-sm text-[#6B655F] mt-1">
            Kelola produk, stok varian, banner promo, flash sale, voucher, dan pesanan masuk.
          </p>
        </div>

        <div className="flex items-center gap-6 text-right tabular-nums">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#6B655F]">Pesanan</p>
            <p className="text-xl font-semibold text-[#22201E]">{orders.length}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#6B655F]">Omzet Aktif</p>
            <p className="text-xl font-semibold text-[#8E4F54]">{formatRupiah(totalRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#EFEAE4] rounded-lg w-fit overflow-x-auto max-w-full" role="tablist">
        {(
          [
            { id: 'produk', label: `Produk (${products.length})` },
            { id: 'banner', label: 'Banner & Flash Sale' },
            { id: 'voucher', label: `Voucher (${vouchers.length})` },
            { id: 'pesanan', label: `Pesanan (${orders.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-white text-[#22201E] shadow-sm'
                : 'text-[#5A544E] hover:text-[#22201E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUK */}
      {tab === 'produk' && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-sans text-base font-semibold text-[#22201E]">Daftar Produk</h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8E4F54] hover:bg-[#763F44] text-white text-xs sm:text-sm font-medium rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Produk
            </button>
          </div>

          <div className="bg-white border border-[#E6E2DC] rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#E6E2DC] text-[11px] uppercase tracking-wider text-[#6B655F]">
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 text-right">Harga Normal</th>
                  <th className="py-3 px-4 text-right">Harga Promo</th>
                  <th className="py-3 px-4 text-right">Total Stok</th>
                  <th className="py-3 px-4">Flash Sale</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE6] tabular-nums">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FAF9F7]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={product.variants[0]?.imageUrl ?? ''}
                          alt={product.name}
                          className="w-10 h-12 rounded object-cover bg-[#EFEAE4] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#22201E] truncate max-w-[200px]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#6B655F]">
                            {product.variants.length} varian warna
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5A544E]">{product.category}</td>
                    <td className="py-3 px-4 text-right text-[#5A544E]">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#8E4F54]">
                      {formatRupiah(getEffectivePrice(product))}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-[#22201E]">
                      {getTotalProductStock(product)} pcs
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {product.isFlashSale ? (
                        <span className="text-[#8E4F54] font-semibold">Aktif</span>
                      ) : (
                        <span className="text-[#8A827A]">Tidak</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 text-[#5A544E] hover:text-[#22201E] hover:bg-[#EFEAE4] rounded cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProduct(product.id);
                            showToast(`Produk ${product.name} dihapus`);
                          }}
                          aria-label={`Hapus ${product.name}`}
                          className="p-1.5 text-[#8A827A] hover:text-[#9A2E2E] hover:bg-[#FDF1F1] rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: BANNER & FLASH SALE */}
      {tab === 'banner' && (
        <section className="space-y-8">
          {/* Flash Sale Control */}
          <div className="bg-white border border-[#E6E2DC] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-sans text-base font-semibold text-[#22201E]">
                  Pengaturan Flash Sale
                </h2>
                <p className="text-xs text-[#6B655F] mt-0.5">
                  Aktifkan atau nonaktifkan hitung mundur Flash Sale di halaman depan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateFlashSale({ active: !flashSale.active });
                  showToast(`Flash Sale ${!flashSale.active ? 'diaktifkan' : 'dinonaktifkan'}`);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                  flashSale.active
                    ? 'bg-[#1F6B45] text-white'
                    : 'bg-[#EFEAE4] text-[#5A544E]'
                }`}
              >
                {flashSale.active ? 'Status: Aktif' : 'Status: Nonaktif'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fs-title" className="block text-xs font-semibold text-[#22201E] mb-1">
                  Judul Section Flash Sale
                </label>
                <input
                  id="fs-title"
                  type="text"
                  value={flashSale.title}
                  onChange={(e) => updateFlashSale({ title: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    updateFlashSale({
                      endsAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
                    });
                    showToast('Countdown direset menjadi 8 jam ke depan');
                  }}
                  className="px-4 py-2 bg-[#22201E] text-white text-xs font-medium rounded-md cursor-pointer"
                >
                  Reset Timer (+8 Jam)
                </button>
              </div>
            </div>
          </div>

          {/* Hero Banners */}
          <div className="space-y-4">
            <h2 className="font-sans text-base font-semibold text-[#22201E]">
              Banner Promo Hero Slider
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {banners.map((banner) => (
                <div
                  key={banner.id}
                  className="bg-white border border-[#E6E2DC] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] bg-[#EFEAE4]">
                    <SafeImage
                      src={banner.imageUrl}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-3 flex-1 flex flex-col">
                    <input
                      type="text"
                      value={banner.title}
                      onChange={(e) => saveBanner({ ...banner, title: e.target.value })}
                      aria-label={`Judul banner ${banner.id}`}
                      className="w-full px-2.5 py-1.5 text-sm font-semibold bg-[#FAF9F7] border border-[#E6E2DC] rounded"
                    />
                    <p className="text-xs text-[#6B655F] line-clamp-2">{banner.subtitle}</p>
                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#5A544E]">
                        {banner.active ? 'Ditampilkan' : 'Disembunyikan'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBannerActive(banner.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                          banner.active
                            ? 'bg-[#F5EDED] text-[#8E4F54]'
                            : 'bg-[#22201E] text-white'
                        }`}
                      >
                        {banner.active ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: VOUCHER */}
      {tab === 'voucher' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAddVoucher}
            className="lg:col-span-4 bg-white border border-[#E6E2DC] rounded-xl p-5 space-y-3.5"
          >
            <h2 className="font-sans text-base font-semibold text-[#22201E]">
              Tambah Kode Voucher
            </h2>
            {vError && (
              <p className="text-xs text-[#9A2E2E] bg-[#FDF1F1] p-2 rounded">{vError}</p>
            )}
            <div>
              <label htmlFor="vc-code" className="block text-xs font-semibold mb-1">
                Kode Kupon
              </label>
              <input
                id="vc-code"
                type="text"
                value={vCode}
                onChange={(e) => setVCode(e.target.value)}
                placeholder="Contoh: HEMAT20"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md uppercase"
              />
            </div>
            <div>
              <label htmlFor="vc-desc" className="block text-xs font-semibold mb-1">
                Deskripsi Singkat
              </label>
              <input
                id="vc-desc"
                type="text"
                value={vDesc}
                onChange={(e) => setVDesc(e.target.value)}
                placeholder="Diskon khusus akhir pekan"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vc-type" className="block text-xs font-semibold mb-1">
                  Jenis Diskon
                </label>
                <select
                  id="vc-type"
                  value={vType}
                  onChange={(e) => setVType(e.target.value as 'percent' | 'nominal' | 'shipping')}
                  className="w-full px-2.5 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                >
                  <option value="percent">Persen (%)</option>
                  <option value="nominal">Nominal (Rp)</option>
                  <option value="shipping">Subsidi Ongkir</option>
                </select>
              </div>
              <div>
                <label htmlFor="vc-val" className="block text-xs font-semibold mb-1">
                  Nilai
                </label>
                <input
                  id="vc-val"
                  type="number"
                  min={1}
                  value={vValue}
                  onChange={(e) => setVValue(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md tabular-nums"
                />
              </div>
            </div>
            <div>
              <label htmlFor="vc-min" className="block text-xs font-semibold mb-1">
                Minimal Belanja (Rp)
              </label>
              <input
                id="vc-min"
                type="number"
                min={0}
                step={10000}
                value={vMin}
                onChange={(e) => setVMin(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              Simpan Voucher
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E6E2DC] rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E6E2DC] text-[11px] uppercase tracking-wider text-[#6B655F]">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Potongan</th>
                  <th className="py-3 px-4">Min. Belanja</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE6] tabular-nums">
                {vouchers.map((vc) => (
                  <tr key={vc.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#22201E]">{vc.code}</p>
                      <p className="text-xs text-[#6B655F]">{vc.description}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#8E4F54]">
                      {vc.discountType === 'percent'
                        ? `${vc.value}%`
                        : vc.discountType === 'shipping'
                        ? `Ongkir ${formatRupiah(vc.value)}`
                        : formatRupiah(vc.value)}
                    </td>
                    <td className="py-3 px-4 text-[#5A544E]">{formatRupiah(vc.minPurchase)}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleVoucherActive(vc.id)}
                        className={`text-xs font-medium underline cursor-pointer ${
                          vc.active ? 'text-[#1F6B45]' : 'text-[#8A827A]'
                        }`}
                      >
                        {vc.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteVoucher(vc.id)}
                        aria-label={`Hapus voucher ${vc.code}`}
                        className="p-1.5 text-[#8A827A] hover:text-[#9A2E2E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: PESANAN */}
      {tab === 'pesanan' && (
        <section className="space-y-4">
          <h2 className="font-sans text-base font-semibold text-[#22201E]">
            Daftar Pesanan Masuk
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-[#6B655F] bg-white border border-[#E6E2DC] rounded-xl p-8 text-center">
              Belum ada pesanan masuk.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#E6E2DC] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFEBE5] pb-3">
                    <div>
                      <p className="text-sm font-semibold text-[#22201E] tabular-nums">
                        {order.id} · {order.customerName}
                      </p>
                      <p className="text-xs text-[#6B655F]">
                        {order.whatsapp} · {order.courier} · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-[#8E4F54] tabular-nums">
                        {formatRupiah(order.total)}
                      </span>
                      <select
                        value={order.status}
                        aria-label={`Ubah status pesanan ${order.id}`}
                        onChange={(e) => {
                          updateOrderStatus(order.id, e.target.value as OrderStatus);
                          showToast(`Status ${order.id} diubah ke ${e.target.value}`);
                        }}
                        className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-[#5A544E]">{order.address}</p>
                  <ul className="text-xs text-[#22201E] space-y-1 tabular-nums">
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.productName} ({item.colorName} / {item.size}) × {item.quantity} —{' '}
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Editor Produk */}
      {productModalOpen && editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit produk"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setProductModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveProductForm}
            className="relative bg-white rounded-xl border border-[#E6E2DC] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFEBE5]">
              <h3 className="font-display text-2xl font-semibold text-[#22201E]">
                Form Produk
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Tutup form produk"
                className="p-1.5 hover:bg-[#F5F2EE] rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Kategori</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as ProductCategory,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                >
                  {STORE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Badge Produk</label>
                <select
                  value={editingProduct.badge}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      badge: e.target.value as ProductBadge,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                >
                  {BADGE_OPTIONS.map((b) => (
                    <option key={b || 'none'} value={b}>
                      {b || 'Tanpa Badge'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Harga Normal (Rp)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Harga Diskon (Rp, opsional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.discountPrice ?? ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      discountPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Material / Bahan</label>
                <input
                  type="text"
                  value={editingProduct.material}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, material: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFlashSale}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFlashSale: e.target.checked })
                    }
                    className="accent-[#8E4F54]"
                  />
                  Tampilkan di section Flash Sale
                </label>
              </div>
            </div>

            {/* Per-variant stock editor */}
            <div className="space-y-2 pt-2 border-t border-[#EFEBE5]">
              <p className="text-xs font-semibold text-[#22201E]">Stok per Varian Warna &amp; Ukuran</p>
              {editingProduct.variants.map((variant, vIdx) => (
                <div key={variant.id} className="bg-[#FAF9F7] p-3 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    {variant.colorName}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {(Object.entries(variant.stockBySize) as [ProductSize, number][]).map(
                      ([sz, qty]) => (
                        <label key={sz} className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#5A544E]">{sz}:</span>
                          <input
                            type="number"
                            min={0}
                            value={qty}
                            onChange={(e) =>
                              handleUpdateVariantStock(vIdx, sz, Number(e.target.value))
                            }
                            className="w-16 px-2 py-1 bg-white border border-[#E6E2DC] rounded tabular-nums"
                          />
                        </label>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 text-sm text-[#5A544E] border border-[#E6E2DC] rounded-md cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#8E4F54] hover:bg-[#763F44] text-white rounded-md cursor-pointer"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
