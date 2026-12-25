import { useState } from 'react';
import { Check, Copy, Gift, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../data/seed';
import { SafeImage } from './SafeImage';

export function WelcomePopup() {
  const { welcomeOpen, closeWelcomePopup, applyVoucherCode, showToast, navigate } = useStore();
  const [copied, setCopied] = useState(false);

  if (!welcomeOpen) return null;

  const code = 'SELAMATDATANG';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast(`Kode ${code} berhasil disalin`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(`Gunakan kode: ${code}`);
    }
  };

  const handleUseNow = () => {
    applyVoucherCode(code);
    closeWelcomePopup();
    showToast(`Kode ${code} siap digunakan di keranjang`);
    navigate('/katalog');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
    >
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={closeWelcomePopup}
        aria-hidden="true"
      />

      <div className="relative bg-[#FAF9F7] rounded-xl border border-[#E6E2DC] max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <div className="hidden md:block relative bg-[#EFEAE4]">
          <SafeImage
            src={ASSETS.gamisLinen}
            alt="Koleksi Eleganza Hijab"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative p-6 sm:p-8 flex flex-col justify-center">
          <button
            type="button"
            onClick={closeWelcomePopup}
            aria-label="Tutup penawaran selamat datang"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-md text-[#6B655F] hover:text-[#22201E] hover:bg-[#EFEAE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E4F54] uppercase tracking-wider mb-2">
            <Gift className="w-4 h-4" />
            Penawaran Pengunjung Baru
          </div>

          <h2
            id="welcome-popup-title"
            className="font-display text-3xl font-semibold text-[#22201E] leading-tight text-balance"
          >
            Dapatkan Diskon 10% untuk Pembelian Pertama
          </h2>

          <p className="text-sm text-[#5A544E] mt-3 leading-relaxed">
            Selamat datang di Eleganza Hijab. Gunakan kode voucher khusus berikut saat checkout untuk potongan langsung 10% hingga Rp 50.000.
          </p>

          <div className="mt-5 flex items-center justify-between gap-2 bg-white border border-dashed border-[#8E4F54] rounded-lg px-3.5 py-2.5">
            <span className="font-semibold tracking-wider text-[#22201E] text-sm">
              {code}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8E4F54] hover:text-[#763F44] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Disalin' : 'Salin'}
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleUseNow}
              className="w-full py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Belanja &amp; Pakai Kode
            </button>
            <button
              type="button"
              onClick={closeWelcomePopup}
              className="w-full py-2 text-xs text-[#6B655F] hover:text-[#22201E] cursor-pointer"
            >
              Nanti saja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
