import { useState } from 'react';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  url: string;
  description?: string;
}

export function ShareModal({ open, onClose, title, url, description }: ShareModalProps) {
  const { showToast } = useStore();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareText = `${title}${description ? ` — ${description}` : ''}\n${url}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Link produk disalin ke clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Salin link secara manual dari kolom.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan produk"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white rounded-xl border border-[#E6E2DC] max-w-md w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-[#22201E]">Bagikan Produk</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup popup bagikan"
            className="p-1.5 rounded-md hover:bg-[#F5F2EE] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#6B655F]">
          Bagikan tautan {title} ke WhatsApp, grup reseller, atau media sosial.
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            value={url}
            aria-label="Tautan produk"
            className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DC] rounded-md text-[#22201E]"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#22201E] text-white text-xs font-medium rounded-md hover:bg-[#3A3632] whitespace-nowrap cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Disalin' : 'Salin Link'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 bg-[#1F6B45] hover:bg-[#175536] text-white text-xs font-medium rounded-md transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <a
            href={fbHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center py-2.5 px-2 bg-[#FAF9F7] hover:bg-[#EFEAE4] text-[#22201E] border border-[#E6E2DC] text-xs font-medium rounded-md transition-colors"
          >
            Facebook
          </a>
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center py-2.5 px-2 bg-[#FAF9F7] hover:bg-[#EFEAE4] text-[#22201E] border border-[#E6E2DC] text-xs font-medium rounded-md transition-colors"
          >
            X / Twitter
          </a>
        </div>
      </div>
    </div>
  );
}
