import { useEffect, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INITIAL_SOCIAL_PROOF } from '../data/seed';

export function SocialProofToast() {
  const { currentPath } = useStore();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (dismissed) return;
    if (currentPath === '/admin' || currentPath === '/brosur' || currentPath === '/bio') {
      setVisible(false);
      return;
    }

    const firstTimer = window.setTimeout(() => {
      setVisible(true);
    }, 3500);

    const cycleTimer = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % INITIAL_SOCIAL_PROOF.length);
        setVisible(true);
      }, 900);
    }, 10000);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(cycleTimer);
    };
  }, [currentPath, dismissed]);

  if (dismissed || !visible || currentPath === '/admin' || currentPath === '/brosur' || currentPath === '/bio') {
    return null;
  }

  const entry = INITIAL_SOCIAL_PROOF[index];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-30 max-w-[270px] sm:max-w-[300px] bg-white/95 backdrop-blur border border-[#E6E2DC] rounded-lg shadow-lg p-2.5 flex items-start gap-2.5 transition-all duration-300 no-print"
    >
      <div className="w-8 h-8 rounded-full bg-[#F5EDED] text-[#8E4F54] flex items-center justify-center shrink-0 mt-0.5">
        <ShoppingBag className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 text-xs leading-snug text-[#22201E]">
        <p>
          <span className="font-semibold">{entry.customerName}</span> dari{' '}
          <span className="font-medium">{entry.city}</span> baru saja membeli{' '}
          <span className="font-semibold text-[#8E4F54]">{entry.productName}</span>
        </p>
        <p className="text-[11px] text-[#6B655F] mt-0.5">{entry.minutesAgo} menit lalu</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Tutup notifikasi pembelian"
        className="text-[#8A827A] hover:text-[#22201E] p-0.5 shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
