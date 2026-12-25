import { useEffect } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SocialProofToast } from './components/SocialProofToast';
import { WelcomePopup } from './components/WelcomePopup';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { BrochurePage } from './pages/BrochurePage';
import { CatalogPage } from './pages/CatalogPage';
import { HomePage } from './pages/HomePage';
import { LinkBioPage } from './pages/LinkBioPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function AppRouter() {
  const { currentPath, toastMessage, settings } = useStore();

  useEffect(() => {
    if (currentPath.startsWith('/katalog')) {
      document.title = `Katalog Produk – ${settings.brandName}`;
    } else if (currentPath.startsWith('/brosur')) {
      document.title = `Brosur Promo Reseller PDF – ${settings.brandName}`;
    } else if (currentPath.startsWith('/bio')) {
      document.title = `Link Bio – ${settings.brandName}`;
    } else if (currentPath.startsWith('/admin')) {
      document.title = `Dashboard Admin – ${settings.brandName}`;
    } else if (!currentPath.startsWith('/produk/')) {
      document.title = `${settings.brandName} – Butik Hijab & Busana Muslimah`;
    }
  }, [currentPath, settings.brandName]);

  let content: React.ReactNode = <HomePage />;
  if (currentPath === '/katalog') {
    content = <CatalogPage />;
  } else if (currentPath.startsWith('/produk/')) {
    const slug = decodeURIComponent(currentPath.replace('/produk/', '').split('/')[0] ?? '');
    content = <ProductDetailPage slug={slug} />;
  } else if (currentPath === '/brosur') {
    content = <BrochurePage />;
  } else if (currentPath === '/bio') {
    content = <LinkBioPage />;
  } else if (currentPath === '/admin') {
    content = <AdminPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#22201E]">
      <Navbar />
      <div className="flex-1">{content}</div>
      {currentPath !== '/bio' && <Footer />}

      <CartDrawer />
      <WelcomePopup />
      <SocialProofToast />
      <FloatingWhatsApp />
      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#22201E] text-white text-xs font-medium px-4 py-2.5 rounded-md shadow-lg no-print"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
