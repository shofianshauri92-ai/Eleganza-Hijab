import { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Printer } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppUrl,
  formatResellerBroadcastMessage,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/commerce';

export function BrochurePage() {
  const { products, settings, showToast } = useStore();

  const [storeTitle, setStoreTitle] = useState(settings.brandName);
  const [brochureHeading, setBrochureHeading] = useState('Katalog Promo & Koleksi Reseller');
  const [promoNote, setPromoNote] = useState(
    'Open PO & Ready Stock! Promo bundling beli 3 hijab otomatis diskon Rp 15.000. Pengiriman setiap hari dari Bandung.'
  );
  const [waNumber, setWaNumber] = useState(settings.whatsappNumber);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    products.slice(0, 6).map((p) => p.id)
  );
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);

  const availableProducts = useMemo(
    () => (onlyPromo ? products.filter((p) => p.discountPrice && p.discountPrice < p.price) : products),
    [onlyPromo, products]
  );

  const chosenProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [products, selectedIds]
  );

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(availableProducts.map((p) => p.id));
  };

  const broadcastText = useMemo(
    () =>
      formatResellerBroadcastMessage({
        title: brochureHeading,
        promoNote,
        storeName: storeTitle,
        whatsappNumber: waNumber,
        products: chosenProducts,
      }),
    [brochureHeading, chosenProducts, promoNote, storeTitle, waNumber]
  );

  const handleCopyBroadcast = async () => {
    try {
      await navigator.clipboard.writeText(broadcastText);
      setCopiedBroadcast(true);
      showToast('Teks broadcast WA disalin');
      setTimeout(() => setCopiedBroadcast(false), 2000);
    } catch {
      showToast('Silakan salin teks broadcast secara manual.');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="no-print border-b border-[#E6E2DC] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#8E4F54] mb-1">
            Alat Promosi Reseller
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#22201E] text-balance">
            Katalog PDF &amp; Brosur Promo
          </h1>
          <p className="text-sm text-[#6B655F] mt-2 max-w-2xl">
            Atur judul, catatan promo, dan produk pilihan. Klik Simpan PDF untuk mengunduh brosur rapi siap kirim ke grup WhatsApp reseller.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#22201E] hover:bg-[#3A3632] text-white text-sm font-medium rounded-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Unduh / Cetak PDF
          </button>
          <button
            type="button"
            onClick={handleCopyBroadcast}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E6E2DC] hover:bg-[#F5F2EE] text-[#22201E] text-sm font-medium rounded-md cursor-pointer"
          >
            {copiedBroadcast ? <Check className="w-4 h-4 text-[#1F6B45]" /> : <Copy className="w-4 h-4" />}
            {copiedBroadcast ? 'Disalin' : 'Salin Teks Broadcast'}
          </button>
          <a
            href={buildWhatsAppUrl('', broadcastText).replace('https://wa.me/?', 'https://wa.me/?')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1F6B45] hover:bg-[#175536] text-white text-sm font-medium rounded-md"
          >
            <MessageCircle className="w-4 h-4" />
            Kirim ke Grup WA
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Sidebar (hidden on print) */}
        <aside className="no-print lg:col-span-4 bg-white border border-[#E6E2DC] rounded-xl p-5 space-y-5">
          <h2 className="font-sans text-sm font-semibold text-[#22201E]">
            Kustomisasi Brosur Reseller
          </h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="br-store" className="block text-xs font-semibold text-[#22201E] mb-1">
                Nama Toko / Reseller
              </label>
              <input
                id="br-store"
                type="text"
                value={storeTitle}
                onChange={(e) => setStoreTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
              />
            </div>

            <div>
              <label htmlFor="br-heading" className="block text-xs font-semibold text-[#22201E] mb-1">
                Judul Brosur
              </label>
              <input
                id="br-heading"
                type="text"
                value={brochureHeading}
                onChange={(e) => setBrochureHeading(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
              />
            </div>

            <div>
              <label htmlFor="br-wa" className="block text-xs font-semibold text-[#22201E] mb-1">
                Nomor WhatsApp Order
              </label>
              <input
                id="br-wa"
                type="text"
                value={waNumber}
                onChange={(e) => setWaNumber(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
              />
            </div>

            <div>
              <label htmlFor="br-note" className="block text-xs font-semibold text-[#22201E] mb-1">
                Catatan Promo
              </label>
              <textarea
                id="br-note"
                rows={3}
                value={promoNote}
                onChange={(e) => setPromoNote(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
              />
            </div>
          </div>

          <hr className="border-[#EFEBE5]" />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#22201E]">
                Pilih Produk ({chosenProducts.length})
              </span>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs text-[#8E4F54] hover:underline cursor-pointer"
              >
                Pilih Semua
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4C4742] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyPromo}
                onChange={(e) => setOnlyPromo(e.target.checked)}
                className="accent-[#8E4F54]"
              />
              Hanya tampilkan produk diskon
            </label>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {availableProducts.map((product) => (
                <label
                  key={product.id}
                  className="flex items-start gap-2.5 text-xs text-[#22201E] p-2 rounded-md hover:bg-[#FAF9F7] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(product.id)}
                    onChange={() => toggleProduct(product.id)}
                    className="mt-0.5 accent-[#8E4F54]"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="font-medium block truncate">{product.name}</span>
                    <span className="text-[#6B655F] tabular-nums">
                      {formatRupiah(getEffectivePrice(product))}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Printable A4 Brochure Sheet */}
        <section
          aria-label="Pratinjau brosur promo"
          className="lg:col-span-8 print-only-area bg-white border border-[#E6E2DC] rounded-xl p-6 sm:p-10 shadow-sm"
        >
          {/* Brochure Header */}
          <div className="border-b-2 border-[#8E4F54] pb-6 mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E4F54]">
                {storeTitle}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E] mt-1 leading-tight">
                {brochureHeading}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A544E] mt-2 max-w-xl leading-relaxed">
                {promoNote}
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-[11px] uppercase tracking-wider text-[#6B655F]">
                Kode Member Baru
              </p>
              <p className="text-base font-bold text-[#8E4F54] tracking-wider">
                SELAMATDATANG (-10%)
              </p>
              <p className="text-xs text-[#5A544E] mt-1 tabular-nums">
                Order WA: +{waNumber.replace(/\D/g, '')}
              </p>
            </div>
          </div>

          {chosenProducts.length === 0 ? (
            <p className="text-sm text-[#6B655F] py-12 text-center">
              Pilih minimal satu produk di panel kiri untuk ditampilkan pada brosur.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {chosenProducts.map((product) => {
                const effective = getEffectivePrice(product);
                const discPct = getDiscountPercent(product);
                return (
                  <div
                    key={product.id}
                    className="print-break-avoid border border-[#E6E2DC] rounded-lg overflow-hidden bg-[#FAF9F7]"
                  >
                    <div className="relative aspect-[3/4] bg-[#EFEAE4]">
                      <SafeImage
                        src={product.variants[0]?.imageUrl ?? ''}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      {discPct > 0 && (
                        <span className="absolute top-2 left-2 bg-[#8E4F54] text-white text-[10px] font-semibold px-2 py-0.5 rounded-sm tabular-nums">
                          HEMAT {discPct}%
                        </span>
                      )}
                    </div>
                    <div className="p-3 bg-white">
                      <p className="text-[10px] uppercase tracking-wider text-[#6B655F]">
                        {product.category}
                      </p>
                      <h3 className="font-sans text-xs font-semibold text-[#22201E] mt-0.5 leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-[#6B655F] mt-1 line-clamp-1">
                        {product.variants.map((v) => v.colorName).join(', ')}
                      </p>
                      <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-sm font-bold text-[#8E4F54]">
                          {formatRupiah(effective)}
                        </span>
                        {discPct > 0 && (
                          <span className="text-[10px] text-[#8A827A] line-through">
                            {formatRupiah(product.price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Brochure Footer */}
          <div className="mt-8 pt-5 border-t border-[#E6E2DC] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5A544E]">
            <span>Harga dapat berubah sewaktu-waktu selama masa promo berlangsung.</span>
            <span className="font-semibold text-[#22201E]">
              Bundling: Beli 3 Hijab Diskon Rp 15.000
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
