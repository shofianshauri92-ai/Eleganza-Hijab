import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/commerce';

export function FloatingWhatsApp() {
  const { settings, currentPath } = useStore();

  if (currentPath === '/admin' || currentPath === '/bio') return null;

  const href = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Admin ${settings.brandName}, saya ingin konsultasi produk dan ukuran hijab/pakaian.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp admin untuk tanya ukuran dan produk"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1F6B45] hover:bg-[#175536] text-white text-xs sm:text-sm font-medium shadow-lg transition-transform duration-150 hover:-translate-y-0.5 no-print"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">Tanya Ukuran</span>
    </a>
  );
}
