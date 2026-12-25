import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCountdown, formatRupiah, getDiscountPercent, getEffectivePrice } from '../utils/commerce';
import { SafeImage } from './SafeImage';

export function FlashSaleSection() {
  const { products, flashSale, navigate } = useStore();
  const [countdown, setCountdown] = useState(() => formatCountdown(flashSale.endsAt));

  useEffect(() => {
    setCountdown(formatCountdown(flashSale.endsAt));
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(flashSale.endsAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [flashSale.endsAt]);

  const saleItems = products.filter((p) => p.isFlashSale);
  if (!flashSale.active || saleItems.length === 0) return null;

  return (
    <section
      aria-labelledby="flash-sale-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
    >
      <div className="bg-white border border-[#E6E2DC] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#EFEBE5]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#8E4F54] mb-1">
              Promo Terbatas
            </p>
            <h2
              id="flash-sale-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#22201E]"
            >
              {flashSale.title}
            </h2>
            <p className="text-sm text-[#6B655F] mt-1">{flashSale.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#6B655F]">
              <Clock className="w-4 h-4 text-[#8E4F54]" />
              <span>Berakhir dalam</span>
            </span>
            <div
              className="flex items-center gap-1.5 tabular-nums font-semibold text-sm text-white"
              aria-label={`Sisa waktu ${countdown.hours} jam ${countdown.minutes} menit ${countdown.seconds} detik`}
            >
              <span className="bg-[#22201E] px-2.5 py-1.5 rounded">{countdown.hours}</span>
              <span className="text-[#22201E]">:</span>
              <span className="bg-[#22201E] px-2.5 py-1.5 rounded">{countdown.minutes}</span>
              <span className="text-[#22201E]">:</span>
              <span className="bg-[#8E4F54] px-2.5 py-1.5 rounded">{countdown.seconds}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          {saleItems.slice(0, 4).map((product) => {
            const effective = getEffectivePrice(product);
            const discPct = getDiscountPercent(product);
            const sold = product.flashSaleSold ?? 0;
            const quota = product.flashSaleQuota ?? Math.max(sold + 10, 20);
            const pct = Math.min(100, Math.round((sold / quota) * 100));
            const remaining = Math.max(0, quota - sold);

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate(`/produk/${product.slug}`)}
                className="group text-left flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-[#F3EFE9]">
                  <SafeImage
                    src={product.variants[0]?.imageUrl ?? ''}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {discPct > 0 && (
                    <span className="absolute top-3 left-3 bg-[#8E4F54] text-white text-[11px] font-semibold px-2.5 py-1 rounded-sm tabular-nums">
                      -{discPct}%
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-sans text-sm font-semibold text-[#22201E] group-hover:text-[#8E4F54] transition-colors line-clamp-1">
                  {product.name}
                </h3>

                <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                  <span className="text-[15px] font-semibold text-[#8E4F54]">
                    {formatRupiah(effective)}
                  </span>
                  {discPct > 0 && (
                    <span className="text-xs text-[#8A827A] line-through">
                      {formatRupiah(product.price)}
                    </span>
                  )}
                </div>

                <div className="mt-2.5">
                  <div className="h-1.5 w-full bg-[#EFEBE5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#8E4F54] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#6B655F] mt-1 tabular-nums">
                    <span>Terjual {sold}</span>
                    <span>Sisa {remaining} pcs</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
