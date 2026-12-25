import { ArrowRight, Check, FileText, Gift, ShieldCheck, Truck } from 'lucide-react';
import { FlashSaleSection } from '../components/FlashSaleSection';
import { HeroSlider } from '../components/HeroSlider';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { ASSETS, STORE_CATEGORIES } from '../data/seed';
import type { ProductCategory } from '../types/store';

const CATEGORY_META: Record<ProductCategory, string> = {
  'Hijab Segi Empat': 'Voal Lasercut',
  Pashmina: 'Silk & Ceruty',
  'Bergo/Instan': 'Jersey Adem',
  Gamis: 'Linen & Rayon',
  Tunik: 'Pleated & Basic',
  Kemeja: 'Oversize Modest',
  'Paket Bundling': 'Hemat Rp 60rb',
};

export function HomePage() {
  const { products, navigate, applyVoucherCode, showToast } = useStore();

  const bestSellers = [...products]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 4);

  const handleClaimBundle = () => {
    applyVoucherCode('PROMO10');
    showToast('Kode PROMO10 disiapkan di keranjang');
    navigate('/katalog?kategori=Hijab%20Segi%20Empat');
  };

  return (
    <main>
      <HeroSlider />

      {/* Interactive Category Navigation */}
      <section
        aria-labelledby="kategori-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14"
      >
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B655F] mb-1">
              Belanja Berdasarkan Kategori
            </p>
            <h2
              id="kategori-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E]"
            >
              Pilihan Koleksi
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/katalog')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8E4F54] hover:text-[#763F44] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Produk
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {STORE_CATEGORIES.map((category) => {
            const count = products.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  navigate(`/katalog?kategori=${encodeURIComponent(category)}`)
                }
                className="group text-left p-4 bg-white border border-[#E6E2DC] hover:border-[#8E4F54] rounded-lg transition-colors cursor-pointer"
              >
                <div className="text-sm font-semibold text-[#22201E] group-hover:text-[#8E4F54] transition-colors leading-snug">
                  {category}
                </div>
                <div className="text-xs text-[#6B655F] mt-1 tabular-nums">
                  {CATEGORY_META[category]} · {count}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <FlashSaleSection />

      {/* Best Sellers & Recommended */}
      <section
        aria-labelledby="terlaris-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B655F] mb-1">
              Paling Disukai Pelanggan
            </p>
            <h2
              id="terlaris-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E]"
            >
              Produk Terlaris &amp; Rekomendasi
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/katalog')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#22201E] hover:text-[#8E4F54] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Katalog Lengkap
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Bundling & Reseller Editorial Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-white border border-[#E6E2DC] rounded-xl overflow-hidden items-stretch">
          <div className="relative min-h-[300px] lg:min-h-[420px] bg-[#EFEAE4]">
            <SafeImage
              src={ASSETS.voalHijab}
              alt="Paket bundling 3 hijab premium Eleganza Hijab"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-medium uppercase tracking-wider text-[#4F6758] mb-2">
              Promo Bundling Otomatis
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E] leading-tight text-balance">
              Beli 3 Hijab Lebih Hemat, Otomatis Potong Rp 15.000
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5A544E] leading-relaxed max-w-lg">
              Bebas campur warna dan jenis antara Voal Lasercut, Pashmina Silk, dan Bergo Instan. Diskon bundling langsung terhitung otomatis di keranjang belanja tanpa perlu kode tambahan.
            </p>

            <ul className="mt-5 space-y-2 text-sm text-[#3F3A35]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#4F6758] shrink-0" />
                Bisa digabung dengan voucher gratis ongkir (min. Rp 150.000)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#4F6758] shrink-0" />
                Tersedia brosur PDF siap kirim ke grup WhatsApp reseller
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleClaimBundle}
                className="px-6 py-3 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Pilih 3 Hijab Sekarang
              </button>
              <button
                type="button"
                onClick={() => navigate('/brosur')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#FAF9F7] hover:bg-[#EFEAE4] border border-[#E6E2DC] text-[#22201E] text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                Brosur Promo PDF
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Trust Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E6E2DC] pt-10">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#8E4F54] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#22201E]">
                Jahitan Butik &amp; Bahan Pilihan
              </h3>
              <p className="text-xs text-[#6B655F] mt-1 leading-relaxed">
                Setiap hijab dan busana melalui pengecekan kualitas agar tegak, adem, dan awet dipakai.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-[#8E4F54] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#22201E]">
                Pengiriman Cepat &amp; Bisa COD
              </h3>
              <p className="text-xs text-[#6B655F] mt-1 leading-relaxed">
                Mendukung JNE, J&amp;T, dan SiCepat dengan pembayaran QRIS, Transfer Bank, atau Bayar di Tempat.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Gift className="w-5 h-5 text-[#8E4F54] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#22201E]">
                Program Reseller Ramah UMKM
              </h3>
              <p className="text-xs text-[#6B655F] mt-1 leading-relaxed">
                Unduh katalog PDF promo dan bagikan langsung ke grup WhatsApp pelangganmu dalam satu klik.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
