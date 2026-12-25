import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function HeroSlider() {
  const { banners, navigate } = useStore();
  const activeBanners = banners.filter((b) => b.active);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = activeBanners.length > 0 ? activeIndex % activeBanners.length : 0;

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) return null;

  const slide = activeBanners[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeBanners.length);
  };

  return (
    <section
      aria-label="Promo utama"
      className="relative w-full h-[460px] sm:h-[520px] lg:h-[560px] overflow-hidden bg-[#E7E1D9]"
    >
      <SafeImage
        key={slide.id}
        src={slide.imageUrl}
        alt={slide.title}
        className="w-full h-full object-cover object-center transition-opacity duration-500"
      />

      {/* Measured contrast scrim for crisp editorial text readability */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#1E1A18]/80 via-[#1E1A18]/45 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-xl text-white py-8">
          <p className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#F2E5E6] mb-3">
            {slide.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] text-balance text-white">
            {slide.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
            {slide.subtitle}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(slide.ctaHref)}
              className="px-6 py-3 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {slide.ctaLabel}
            </button>
            {slide.secondaryLabel && slide.secondaryHref && (
              <button
                type="button"
                onClick={() => navigate(slide.secondaryHref!)}
                className="px-5 py-3 bg-white/15 hover:bg-white/25 backdrop-blur text-white border border-white/40 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {slide.secondaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      {activeBanners.length > 1 && (
        <>
          <div className="absolute bottom-5 right-5 flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Banner sebelumnya"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#22201E] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Banner berikutnya"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#22201E] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-6 left-4 sm:left-6 lg:left-8 flex items-center gap-2" role="tablist" aria-label="Pilih slide banner">
            {activeBanners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`Slide ${idx + 1}: ${b.kicker}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
