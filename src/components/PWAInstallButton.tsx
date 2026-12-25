import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'solid' | 'outline' | 'footer' | 'bio';
  alwaysShowGuide?: boolean;
  className?: string;
}

export function PWAInstallButton({
  variant = 'outline',
  alwaysShowGuide = false,
  className = '',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) return null;

  const canShow = isInstallable || isIOS || isAndroid || alwaysShowGuide;
  if (!canShow) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  };

  const buttonClasses = (() => {
    if (variant === 'solid') {
      return 'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md transition-colors cursor-pointer';
    }
    if (variant === 'footer') {
      return 'inline-flex items-center gap-2 text-sm text-[#CFC9C1] hover:text-white transition-colors cursor-pointer';
    }
    if (variant === 'bio') {
      return 'w-full flex items-center justify-between px-5 py-3.5 bg-[#F5EDED] hover:bg-[#EBDCDC] border border-[#8E4F54]/35 text-[#22201E] rounded-xl transition-colors cursor-pointer';
    }
    return 'inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-white hover:bg-[#F5EDED] border border-[#E6E2DC] text-[#22201E] text-xs font-medium rounded-md transition-colors cursor-pointer';
  })();

  return (
    <>
      <button type="button" onClick={handleClick} className={`${buttonClasses} ${className}`}>
        {variant === 'bio' ? (
          <>
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Smartphone className="w-4 h-4 text-[#8E4F54] shrink-0" />
              <span>Install Aplikasi di HP</span>
            </span>
            <Download className="w-4 h-4 text-[#8E4F54] shrink-0" />
          </>
        ) : (
          <>
            <Download className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Install Aplikasi</span>
          </>
        )}
      </button>

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan instalasi aplikasi"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setGuideOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-white border border-[#E6E2DC] rounded-xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#22201E]">
                {isIOS ? 'Install di iPhone / iPad' : 'Install di HP Android'}
              </h3>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Tutup panduan instalasi"
                className="p-1.5 rounded-md hover:bg-[#F5F2EE] text-[#22201E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#4C4742] space-y-2 list-decimal pl-5 leading-relaxed">
                <li>
                  Buka halaman ini menggunakan browser <strong>Safari</strong>.
                </li>
                <li>
                  Ketuk ikon <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                </li>
                <li>
                  Gulir lalu pilih <strong>Tambahkan ke Layar Utama</strong> (Add to Home Screen).
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> — ikon <strong>Eleganza Hijab</strong> akan muncul di layar utama HP Anda.
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-[#4C4742] space-y-2 list-decimal pl-5 leading-relaxed">
                <li>
                  Buka tautan toko di browser <strong>Google Chrome</strong> pada HP Android.
                </li>
                <li>
                  Ketuk ikon menu <strong>titik tiga (⋮)</strong> di pojok kanan atas browser.
                </li>
                <li>
                  Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.
                </li>
                <li>
                  Konfirmasi <strong>Instal</strong> untuk membuka Eleganza Hijab layar penuh seperti aplikasi asli.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="w-full py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
