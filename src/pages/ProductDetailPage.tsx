import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ShareModal } from '../components/ShareModal';
import { SizeChartModal } from '../components/SizeChartModal';
import { useStore } from '../context/StoreContext';
import type { ProductSize } from '../types/store';
import { withBasePath } from '../utils/assetUrl';
import {
  buildWhatsAppUrl,
  formatDirectBuyWhatsAppMessage,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/commerce';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { products, navigate, addToCart, settings } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstVariant = product.variants[0];
    setSelectedVariantId(firstVariant?.id ?? '');
    setSelectedImageIdx(0);
    setQuantity(1);

    const entries = Object.entries(firstVariant?.stockBySize ?? {}) as [ProductSize, number][];
    const inStock = entries.find(([, qty]) => qty > 0);
    setSelectedSize(inStock ? inStock[0] : entries[0]?.[0] ?? 'All Size');
    document.title = `${product.name} – ${settings.brandName}`;
  }, [product, settings.brandName]);

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#22201E]">
          Produk tidak ditemukan
        </h1>
        <p className="text-sm text-[#6B655F]">
          Koleksi yang kamu cari mungkin sudah dihapus atau tautan tidak valid.
        </p>
        <button
          type="button"
          onClick={() => navigate('/katalog')}
          className="px-5 py-2.5 bg-[#8E4F54] text-white text-sm font-medium rounded-md cursor-pointer"
        >
          Kembali ke Katalog
        </button>
      </main>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const gallery =
    activeVariant?.gallery && activeVariant.gallery.length > 0
      ? activeVariant.gallery
      : [activeVariant?.imageUrl ?? ''];

  const activePhoto = gallery[selectedImageIdx] ?? gallery[0] ?? '';

  const sizeEntries = Object.entries(activeVariant?.stockBySize ?? {}) as [ProductSize, number][];
  const currentStock = selectedSize ? activeVariant?.stockBySize[selectedSize] ?? 0 : 0;

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${withBasePath(`/produk/${product.slug}`)}`
      : `https://eleganzahijab.id/produk/${product.slug}`;

  const directWaMessage = formatDirectBuyWhatsAppMessage({
    brandName: settings.brandName,
    productName: product.name,
    colorName: activeVariant?.colorName ?? '-',
    size: selectedSize ?? 'All Size',
    quantity,
    unitPrice: effectivePrice,
    productUrl: currentUrl,
  });

  const handleVariantSwitch = (variantId: string) => {
    setSelectedVariantId(variantId);
    setSelectedImageIdx(0);
    const nextVariant = product.variants.find((v) => v.id === variantId);
    if (!nextVariant) return;
    const stockForCurrent = selectedSize ? nextVariant.stockBySize[selectedSize] ?? 0 : 0;
    if (stockForCurrent <= 0) {
      const entries = Object.entries(nextVariant.stockBySize) as [ProductSize, number][];
      const nextInStock = entries.find(([, qty]) => qty > 0);
      if (nextInStock) setSelectedSize(nextInStock[0]);
    }
    setQuantity(1);
  };

  const handleAdd = () => {
    if (!activeVariant || !selectedSize || currentStock <= 0) return;
    addToCart(product, activeVariant.id, selectedSize, quantity);
  };

  const related = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate('/katalog')}
        className="inline-flex items-center gap-1.5 text-sm text-[#6B655F] hover:text-[#22201E] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
          <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#F3EFE9] border border-[#E6E2DC]">
            <SafeImage
              src={activePhoto}
              alt={`${product.name} - ${activeVariant?.colorName ?? ''}`}
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`Lihat foto ${idx + 1}`}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                    idx === selectedImageIdx ? 'border-[#8E4F54]' : 'border-transparent hover:border-[#C7BFB7]'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${product.name} tampilan ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module Right */}
        <div className="lg:col-span-6 bg-white border border-[#E6E2DC] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B655F]">
              <span className="uppercase tracking-wider">{product.category}</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#B88B4A] text-[#B88B4A]" />
                {product.rating.toFixed(1)} · {product.reviewCount} ulasan · Terjual {product.soldCount}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E] mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl sm:text-3xl font-semibold text-[#8E4F54]">
                {formatRupiah(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-[#8A827A] line-through">
                    {formatRupiah(product.price)}
                  </span>
                  <span className="text-xs font-semibold text-[#8E4F54]">
                    Hemat {discountPct}%
                  </span>
                </>
              )}
            </div>
          </div>

          <hr className="border-[#EFEBE5]" />

          {/* Color Swatch Selector */}
          <div>
            <div className="flex items-center justify-between text-sm mb-2.5">
              <span className="font-semibold text-[#22201E]">
                Warna: <span className="font-normal text-[#5A544E]">{activeVariant?.colorName}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const isSelected = variant.id === activeVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleVariantSwitch(variant.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#8E4F54] bg-[#F5EDED] text-[#22201E]'
                        : 'border-[#E6E2DC] bg-white text-[#4C4742] hover:border-[#8E4F54]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    {variant.colorName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector + Live Stock */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-semibold text-[#22201E]">
                Ukuran:{' '}
                <span className="font-normal text-[#5A544E]">{selectedSize ?? '-'}</span>
              </span>
              <button
                type="button"
                onClick={() => setSizeChartOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E4F54] hover:underline cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Panduan Ukuran
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {sizeEntries.map(([sz, qty]) => {
                const out = qty <= 0;
                const isSelected = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(sz);
                      setQuantity(1);
                    }}
                    className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[#22201E] text-white border-[#22201E]'
                        : 'bg-white text-[#22201E] border-[#E6E2DC] hover:border-[#22201E]'
                    }`}
                  >
                    {sz} {out ? '(Habis)' : ''}
                  </button>
                );
              })}
            </div>

            <p className="text-xs mt-2 tabular-nums">
              {currentStock > 0 ? (
                <span className="text-[#1F6B45] font-medium">
                  Stok tersedia: {currentStock} pcs
                </span>
              ) : (
                <span className="text-[#9A2E2E] font-medium">Stok varian ini sedang habis</span>
              )}
            </p>
          </div>

          {/* Quantity + CTA buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E6E2DC] rounded-md bg-[#FAF9F7]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="px-3 py-2.5 text-[#22201E] hover:bg-[#EFEAE4] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, currentStock), q + 1))}
                  disabled={quantity >= currentStock}
                  aria-label="Tambah jumlah"
                  className="px-3 py-2.5 text-[#22201E] hover:bg-[#EFEAE4] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={currentStock <= 0}
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#8E4F54] hover:bg-[#763F44] disabled:opacity-50 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Tambah ke Keranjang
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={buildWhatsAppUrl(settings.whatsappNumber, directWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#1F6B45] hover:bg-[#175536] text-white text-sm font-medium rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Beli Langsung via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#FAF9F7] hover:bg-[#EFEAE4] border border-[#E6E2DC] text-[#22201E] text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                Bagikan Produk
              </button>
            </div>
          </div>

          <hr className="border-[#EFEBE5]" />

          {/* Fabric & Care Info */}
          <div className="space-y-4 text-sm text-[#4C4742] leading-relaxed">
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#22201E] mb-1">
                Deskripsi Produk
              </h2>
              <p>{product.description}</p>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#22201E] mb-1">
                Informasi Bahan
              </h2>
              <p>{product.material}</p>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#22201E] mb-1">
                Petunjuk Perawatan
              </h2>
              <p>{product.careInstructions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="pt-20">
        <h2 className="font-display text-3xl font-semibold text-[#22201E] mb-6">
          Mungkin Kamu Juga Suka
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <SizeChartModal
        open={sizeChartOpen}
        onClose={() => setSizeChartOpen(false)}
        category={product.category}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={product.name}
        url={currentUrl}
        description={formatRupiah(effectivePrice)}
      />
    </main>
  );
}
