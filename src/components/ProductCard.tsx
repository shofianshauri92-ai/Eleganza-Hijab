import { ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, ProductSize } from '../types/store';
import { formatRupiah, getDiscountPercent, getEffectivePrice } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart } = useStore();
  const primaryVariant = product.variants[0];
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);

  const firstInStockSize = ((): ProductSize | null => {
    if (!primaryVariant) return null;
    const entries = Object.entries(primaryVariant.stockBySize) as [ProductSize, number][];
    const match = entries.find(([, qty]) => qty > 0);
    return match ? match[0] : null;
  })();

  const handleOpenDetail = () => {
    navigate(`/produk/${product.slug}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!primaryVariant || !firstInStockSize) {
      handleOpenDetail();
      return;
    }
    addToCart(product, primaryVariant.id, firstInStockSize, 1);
  };

  const tagLabel = product.badge || (discountPct > 0 ? `Hemat ${discountPct}%` : '');

  return (
    <article className="group flex flex-col h-full bg-white border border-[#E6E2DC] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3EFE9]">
        <button
          type="button"
          onClick={handleOpenDetail}
          className="block w-full h-full text-left cursor-pointer"
          aria-label={`Lihat detail ${product.name}`}
        >
          <SafeImage
            src={primaryVariant?.imageUrl ?? ''}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {tagLabel && (
          <span className="absolute top-3 left-3 bg-[#FAF9F7]/95 text-[#22201E] text-[11px] font-medium px-2.5 py-1 rounded-sm tracking-wide">
            {tagLabel}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4">
        <div className="text-[11px] text-[#6B655F] uppercase tracking-wider mb-1">
          {product.category}
        </div>

        <button
          type="button"
          onClick={handleOpenDetail}
          className="text-left text-[15px] font-semibold text-[#22201E] leading-snug hover:text-[#8E4F54] transition-colors cursor-pointer line-clamp-2"
        >
          {product.name}
        </button>

        <div className="mt-1.5 text-xs text-[#6B655F] truncate">
          {product.material}
        </div>

        {/* Swatch preview */}
        <div className="flex items-center gap-1.5 mt-3" aria-label={`Tersedia ${product.variants.length} warna`}>
          {product.variants.slice(0, 4).map((variant) => (
            <span
              key={variant.id}
              title={variant.colorName}
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: variant.colorHex }}
            />
          ))}
          <span className="text-[11px] text-[#6B655F] ml-1">
            {product.variants.length} warna
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-[#F0ECE6]">
          <div className="flex flex-col">
            {discountPct > 0 && (
              <span className="text-xs text-[#8A827A] line-through tabular-nums">
                {formatRupiah(product.price)}
              </span>
            )}
            <span className="text-[15px] font-semibold text-[#22201E] tabular-nums">
              {formatRupiah(effectivePrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#22201E] bg-[#F5F2EE] hover:bg-[#8E4F54] hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </article>
  );
}
