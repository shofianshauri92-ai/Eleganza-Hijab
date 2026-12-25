import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  MessageCircle,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../data/seed';
import { buildWhatsAppUrl } from '../utils/commerce';

export function LinkBioPage() {
  const { settings, navigate, applyVoucherCode, showToast } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopyWelcome = async () => {
    try {
      await navigator.clipboard.writeText('SELAMATDATANG');
      setCopied(true);
      applyVoucherCode('SELAMATDATANG');
      showToast('Kode SELAMATDATANG disalin & diaktifkan');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Gunakan kode SELAMATDATANG saat checkout.');
    }
  };

  const waAdminHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Admin ${settings.brandName}, saya datang dari Link Bio Instagram/TikTok dan ingin tanya stok produk.`
  );

  return (
    <main className="min-h-[82vh] bg-[#FAF9F7] px-4 py-10 sm:py-14">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <div className="text-center space-y-3">
          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-[#8E4F54] bg-[#EFEAE4] shadow-sm">
            <SafeImage
              src={ASSETS.gamisLinen}
              alt={settings.brandName}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#22201E]">
              {settings.brandName}
            </h1>
            <p className="text-xs text-[#6B655F] mt-0.5">
              {settings.instagramHandle} · {settings.city}
            </p>
          </div>
          <p className="text-sm text-[#4C4742] leading-relaxed max-w-sm mx-auto">
            {settings.tagline}
          </p>
        </div>

        {/* Highlight Promo Card */}
        <div className="bg-white border border-[#8E4F54]/40 rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E4F54]">
              Voucher Member Baru · Diskon 10%
            </p>
            <p className="text-base font-bold tracking-wider text-[#22201E] mt-0.5">
              SELAMATDATANG
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyWelcome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#8E4F54] hover:bg-[#763F44] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Disalin' : 'Salin Kode'}
          </button>
        </div>

        {/* Primary Storefront Quick Links */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-between px-5 py-4 bg-[#22201E] hover:bg-[#3A3632] text-white rounded-xl transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Flame className="w-5 h-5 text-[#E8A598]" />
              Promo Hari Ini &amp; Flash Sale
            </span>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/katalog')}
            className="w-full flex items-center justify-between px-5 py-4 bg-white hover:bg-[#F5EDED] border border-[#E6E2DC] text-[#22201E] rounded-xl transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Sparkles className="w-5 h-5 text-[#8E4F54]" />
              Katalog Koleksi Terbaru 2026
            </span>
            <ExternalLink className="w-4 h-4 text-[#8A827A]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/brosur')}
            className="w-full flex items-center justify-between px-5 py-4 bg-white hover:bg-[#F5EDED] border border-[#E6E2DC] text-[#22201E] rounded-xl transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <FileText className="w-5 h-5 text-[#8E4F54]" />
              Brosur Promo Reseller (PDF)
            </span>
            <ExternalLink className="w-4 h-4 text-[#8A827A]" />
          </button>

          <a
            href={waAdminHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-5 py-4 bg-[#1F6B45] hover:bg-[#175536] text-white rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Chat Admin WhatsApp</span>
            </span>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>

          <PWAInstallButton variant="bio" alwaysShowGuide />
        </div>

        {/* Marketplace Links */}
        <div className="pt-2 space-y-2.5">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-[#6B655F]">
            Belanja di Marketplace Resmi
          </p>

          <a
            href={settings.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-5 py-3.5 bg-white hover:bg-[#FAF6F4] border border-[#E6E2DC] text-[#22201E] rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              <ShoppingBag className="w-4 h-4 text-[#C2542D]" />
              Shopee Official Store
            </span>
            <ExternalLink className="w-4 h-4 text-[#8A827A]" />
          </a>

          <a
            href={settings.tokopediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-5 py-3.5 bg-white hover:bg-[#F3F8F4] border border-[#E6E2DC] text-[#22201E] rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              <ShoppingBag className="w-4 h-4 text-[#31784D]" />
              Tokopedia Official Store
            </span>
            <ExternalLink className="w-4 h-4 text-[#8A827A]" />
          </a>

          <a
            href={settings.tiktokShopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-5 py-3.5 bg-white hover:bg-[#F5F4F2] border border-[#E6E2DC] text-[#22201E] rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              <ShoppingBag className="w-4 h-4 text-[#22201E]" />
              TikTok Shop ({settings.tiktokHandle})
            </span>
            <ExternalLink className="w-4 h-4 text-[#8A827A]" />
          </a>
        </div>

        <p className="text-center text-xs text-[#6B655F] pt-3">
          {settings.resellerGroupText}
        </p>
      </div>
    </main>
  );
}
