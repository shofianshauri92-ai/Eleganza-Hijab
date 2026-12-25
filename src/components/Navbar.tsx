import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { withBasePath } from '../utils/assetUrl';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_ITEMS = [
  { label: 'Beranda', href: '/' },
  { label: 'Katalog', href: '/katalog' },
  { label: 'Brosur', href: '/brosur' },
  { label: 'Link Bio', href: '/bio' },
  { label: 'Admin', href: '/admin' },
];

export function Navbar() {
  const {
    currentPath,
    navigate,
    cart,
    setCartDrawerOpen,
    promoBarVisible,
    dismissPromoBar,
    openWelcomePopup,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNav = (href: string) => {
    setMobileMenuOpen(false);
    navigate(href);
  };

  return (
    <div className="sticky top-0 z-40 no-print">
      {promoBarVisible && (
        <div className="bg-[#22201E] text-[#FAF9F7] text-xs px-4 py-1.5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={openWelcomePopup}
            className="hover:underline underline-offset-4 cursor-pointer truncate max-w-[85%]"
          >
            Diskon 10% member baru · Kode <span className="font-semibold tracking-wide">SELAMATDATANG</span>
          </button>
          <button
            type="button"
            onClick={dismissPromoBar}
            aria-label="Tutup banner promo"
            className="text-[#FAF9F7]/70 hover:text-white shrink-0 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#FAF9F7]/95 backdrop-blur border-b border-[#E6E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single element) */}
          <a
            href={withBasePath('/')}
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#22201E] whitespace-nowrap shrink-0"
          >
            Eleganza Hijab
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A544E]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.href);
              return (
                <a
                  key={item.href}
                  href={withBasePath(item.href)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.href);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#22201E] ${
                    isActive
                      ? 'text-[#22201E] border-b border-[#8E4F54]'
                      : 'border-b border-transparent'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Cart action (+ mobile menu toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Buka keranjang belanja, ${totalQty} item`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#8E4F54] hover:bg-[#763F44] text-white text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Keranjang ({totalQty})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#22201E] border border-[#E6E2DC] rounded-md bg-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="md:hidden border-t border-[#E6E2DC] bg-[#FAF9F7] px-4 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.href);
              return (
                <a
                  key={item.href}
                  href={withBasePath(item.href)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.href);
                  }}
                  className={`py-2.5 px-3 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F5EDED] text-[#8E4F54]'
                      : 'text-[#22201E] hover:bg-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-2 mt-1 border-t border-[#E6E2DC]">
              <PWAInstallButton variant="solid" alwaysShowGuide className="w-full" />
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
