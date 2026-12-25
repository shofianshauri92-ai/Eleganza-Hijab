import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { ALL_SIZES, STORE_CATEGORIES } from '../data/seed';
import type { ProductCategory, ProductSize, SortOption } from '../types/store';
import { filterAndSortProducts, formatRupiah } from '../utils/commerce';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'terbaru', label: 'Terbaru' },
  { value: 'terlaris', label: 'Terlaris' },
  { value: 'termurah', label: 'Harga Termurah' },
  { value: 'diskon', label: 'Diskon Terbesar' },
];

export function CatalogPage() {
  const { products, currentSearch } = useStore();

  const initialCategory = useMemo<ProductCategory | 'Semua'>(() => {
    const params = new URLSearchParams(currentSearch);
    const cat = params.get('kategori');
    if (cat && STORE_CATEGORIES.includes(cat as ProductCategory)) {
      return cat as ProductCategory;
    }
    return 'Semua';
  }, [currentSearch]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'Semua'>(initialCategory);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [size, setSize] = useState<ProductSize | 'Semua'>('Semua');
  const [color, setColor] = useState<string>('Semua');
  const [sort, setSort] = useState<SortOption>('terbaru');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      for (const variant of product.variants) {
        if (!map.has(variant.colorName)) {
          map.set(variant.colorName, variant.colorHex);
        }
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        category,
        maxPrice,
        size,
        color,
        sort,
      }),
    [products, search, category, maxPrice, size, color, sort]
  );

  const handleReset = () => {
    setSearch('');
    setCategory('Semua');
    setMaxPrice(350000);
    setSize('Semua');
    setColor('Semua');
    setSort('terbaru');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="border-b border-[#E6E2DC] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B655F] mb-1">
            Katalog Eleganza Hijab
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#22201E]">
            {category === 'Semua' ? 'Semua Koleksi' : category}
          </h1>
          <p className="text-sm text-[#6B655F] mt-2 tabular-nums">
            Menampilkan {filteredProducts.length} dari {products.length} produk
          </p>
        </div>

        {/* Real-time search + sort bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#8A827A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari hijab, pashmina, bahan..."
              aria-label="Cari produk"
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Urutkan produk"
              className="flex-1 sm:flex-none px-3 py-2.5 text-sm bg-white border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Urut: {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-[#E6E2DC] rounded-md text-sm font-medium text-[#22201E] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* Category quick tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 -mx-1 px-1">
        {(['Semua', ...STORE_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#22201E] text-white'
                : 'bg-white border border-[#E6E2DC] text-[#4C4742] hover:border-[#8E4F54]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filter Sidebar */}
        <aside
          aria-label="Filter katalog"
          className={`lg:col-span-3 bg-white border border-[#E6E2DC] rounded-xl p-5 space-y-6 ${
            filtersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#22201E]">Filter Produk</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs text-[#8E4F54] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Tutup panel filter"
                className="lg:hidden p-1 text-[#6B655F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Max price filter */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="price-range" className="font-semibold text-[#22201E]">
                Harga Maksimal
              </label>
              <span className="text-[#8E4F54] font-semibold tabular-nums">
                {formatRupiah(maxPrice)}
              </span>
            </div>
            <input
              id="price-range"
              type="range"
              min={50000}
              max={350000}
              step={10000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#8E4F54]"
            />
            <div className="flex justify-between text-[11px] text-[#6B655F] mt-1 tabular-nums">
              <span>Rp 50rb</span>
              <span>Rp 350rb</span>
            </div>
          </div>

          {/* Size filter */}
          <div>
            <span className="block text-xs font-semibold text-[#22201E] mb-2.5">Ukuran</span>
            <div className="flex flex-wrap gap-2">
              {(['Semua', ...ALL_SIZES] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSize(sz)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    size === sz
                      ? 'bg-[#8E4F54] text-white border-[#8E4F54]'
                      : 'bg-[#FAF9F7] text-[#22201E] border-[#E6E2DC] hover:border-[#8E4F54]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color filter */}
          <div>
            <span className="block text-xs font-semibold text-[#22201E] mb-2.5">Warna</span>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setColor('Semua')}
                className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  color === 'Semua'
                    ? 'bg-[#F5EDED] text-[#8E4F54] font-semibold'
                    : 'text-[#4C4742] hover:bg-[#FAF9F7]'
                }`}
              >
                Semua Warna
              </button>
              {allColors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c.name)}
                  className={`w-full flex items-center gap-2.5 text-left px-2.5 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                    color === c.name
                      ? 'bg-[#F5EDED] text-[#8E4F54] font-semibold'
                      : 'text-[#4C4742] hover:bg-[#FAF9F7]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-9" aria-label="Hasil produk">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E6E2DC] rounded-xl p-12 text-center space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#22201E]">
                Produk tidak ditemukan
              </h2>
              <p className="text-sm text-[#6B655F] max-w-md mx-auto">
                Tidak ada koleksi yang cocok dengan filter atau kata kunci saat ini. Coba reset filter untuk melihat semua koleksi kami.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
