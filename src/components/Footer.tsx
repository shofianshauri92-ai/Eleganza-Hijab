import { useStore } from '../context/StoreContext';
import { withBasePath } from '../utils/assetUrl';
import { buildWhatsAppUrl } from '../utils/commerce';
import { PWAInstallButton } from './PWAInstallButton';

export function Footer() {
  const { navigate, settings } = useStore();

  const handleLink = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(href);
  };

  return (
    <footer className="bg-[#22201E] text-[#EAE6E0] mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-3">
          <div className="font-display text-3xl font-semibold text-white">Eleganza Hijab</div>
          <p className="text-sm text-[#CFC9C1] max-w-md leading-relaxed">
            {settings.tagline}
          </p>
          <p className="text-xs text-[#A8A198] pt-2">
            {settings.city} · {settings.email} · {settings.instagramHandle}
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white mb-4">
            Belanja
          </h3>
          <ul className="space-y-2.5 text-sm text-[#CFC9C1]">
            <li>
              <a href={withBasePath('/katalog')} onClick={handleLink('/katalog')} className="hover:text-white transition-colors">
                Semua Koleksi
              </a>
            </li>
            <li>
              <a
                href={withBasePath('/katalog?kategori=Hijab%20Segi%20Empat')}
                onClick={handleLink('/katalog?kategori=Hijab%20Segi%20Empat')}
                className="hover:text-white transition-colors"
              >
                Hijab Segi Empat
              </a>
            </li>
            <li>
              <a
                href={withBasePath('/katalog?kategori=Pashmina')}
                onClick={handleLink('/katalog?kategori=Pashmina')}
                className="hover:text-white transition-colors"
              >
                Pashmina Silk
              </a>
            </li>
            <li>
              <a
                href={withBasePath('/katalog?kategori=Gamis')}
                onClick={handleLink('/katalog?kategori=Gamis')}
                className="hover:text-white transition-colors"
              >
                Gamis &amp; Tunik
              </a>
            </li>
            <li>
              <a
                href={withBasePath('/katalog?kategori=Paket%20Bundling')}
                onClick={handleLink('/katalog?kategori=Paket%20Bundling')}
                className="hover:text-white transition-colors"
              >
                Paket Bundling
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white mb-4">
            Promosi &amp; Reseller
          </h3>
          <ul className="space-y-2.5 text-sm text-[#CFC9C1]">
            <li>
              <a href={withBasePath('/brosur')} onClick={handleLink('/brosur')} className="hover:text-white transition-colors">
                Brosur Promo PDF
              </a>
            </li>
            <li>
              <a href={withBasePath('/bio')} onClick={handleLink('/bio')} className="hover:text-white transition-colors">
                Link Bio Instagram &amp; TikTok
              </a>
            </li>
            <li>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Halo Admin ${settings.brandName}, saya ingin info pendaftaran reseller.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Konsultasi WhatsApp
              </a>
            </li>
            <li>
              <a href={withBasePath('/admin')} onClick={handleLink('/admin')} className="hover:text-white transition-colors">
                Dashboard Pemilik Toko
              </a>
            </li>
            <li>
              <PWAInstallButton variant="footer" alwaysShowGuide />
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A8A198]">
          <span>© 2026 {settings.brandName}. Seluruh hak cipta dilindungi.</span>
          <span>Pengiriman via JNE · J&amp;T · SiCepat · Pembayaran QRIS / Transfer / COD</span>
        </div>
      </div>
    </footer>
  );
}
