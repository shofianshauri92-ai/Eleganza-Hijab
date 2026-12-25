import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CourierOption, OrderRecord, PaymentMethod } from '../types/store';
import {
  buildWhatsAppUrl,
  calculateCartTotals,
  formatOrderWhatsAppMessage,
  formatRupiah,
} from '../utils/commerce';
import { SafeImage } from './SafeImage';

type DrawerStep = 'cart' | 'checkout' | 'success';

const COURIERS: { label: CourierOption; estimate: string; priceLabel: string }[] = [
  { label: 'JNE Reguler', estimate: '2–4 hari', priceLabel: 'Rp 15.000' },
  { label: 'J&T Express', estimate: '2–3 hari', priceLabel: 'Rp 14.000' },
  { label: 'SiCepat BEST', estimate: '1–2 hari', priceLabel: 'Rp 18.000' },
  { label: 'Ambil di Toko', estimate: 'Bandung', priceLabel: 'Gratis' },
];

const PAYMENT_METHODS: PaymentMethod[] = ['Transfer Bank', 'QRIS', 'COD'];

export function CartDrawer() {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    activeVoucher,
    applyVoucherCode,
    removeVoucher,
    placeOrder,
    settings,
    navigate,
    showToast,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherFeedback, setVoucherFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [courier, setCourier] = useState<CourierOption>('JNE Reguler');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  if (!cartDrawerOpen) return null;

  const totals = calculateCartTotals(cart, activeVoucher, courier);

  const handleClose = () => {
    setCartDrawerOpen(false);
    setTimeout(() => {
      if (step === 'success') setStep('cart');
      setFormError(null);
    }, 150);
  };

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyVoucherCode(voucherInput);
    setVoucherFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setVoucherInput('');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !whatsapp.trim() || !address.trim()) {
      setFormError('Mohon lengkapi nama penerima, nomor WhatsApp, dan alamat lengkap.');
      return;
    }
    const cleanWa = whatsapp.replace(/\D/g, '');
    if (cleanWa.length < 9) {
      setFormError('Nomor WhatsApp belum valid. Contoh: 081234567890.');
      return;
    }
    setFormError(null);
    const created = placeOrder({
      customerName,
      whatsapp,
      address,
      courier,
      paymentMethod,
      notes,
    });
    setConfirmedOrder(created);
    setStep('success');
    showToast(`Pesanan ${created.id} berhasil dibuat`);
  };

  const waMessage = confirmedOrder
    ? formatOrderWhatsAppMessage(confirmedOrder, settings.brandName)
    : '';

  const handleCopyWaText = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopiedWa(true);
      showToast('Format pesanan disalin');
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      showToast('Salin teks langsung dari kotak ringkasan.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      <div
        className="absolute inset-0 bg-black/45 transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-[#FAF9F7] h-full flex flex-col border-l border-[#E6E2DC] shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E6E2DC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Kembali ke keranjang"
                className="p-1.5 -ml-1.5 rounded-md hover:bg-[#F5F2EE] text-[#22201E] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#22201E]">
              {step === 'cart'
                ? `Keranjang (${totals.itemCount})`
                : step === 'checkout'
                ? 'Form Checkout'
                : 'Pesanan Terkirim'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup keranjang"
            className="p-2 rounded-md hover:bg-[#F5F2EE] text-[#22201E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#EFEAE4] flex items-center justify-center text-[#6B655F]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-medium text-[#22201E]">Keranjang belanja masih kosong</p>
                    <p className="text-sm text-[#6B655F] mt-1">
                      Pilih hijab atau busana favoritmu untuk menikmati promo bundling.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      navigate('/katalog');
                    }}
                    className="px-5 py-2.5 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md cursor-pointer"
                  >
                    Lihat Katalog
                  </button>
                </div>
              ) : (
                <>
                  {/* Bundling progress upsell */}
                  <div className="bg-[#EEF3EF] border border-[#D4E0D7] rounded-lg p-3.5 text-xs text-[#2F4538]">
                    {totals.bundleInfo.discount > 0 ? (
                      <p className="font-medium">
                        Promo Bundling Aktif! Kamu hemat{' '}
                        <span className="font-semibold tabular-nums">
                          {formatRupiah(totals.bundleInfo.discount)}
                        </span>{' '}
                        untuk {totals.bundleInfo.sets * 3} hijab pilihan.
                      </p>
                    ) : (
                      <p>
                        <span className="font-semibold">Beli 3 Hijab Lebih Hemat:</span> Tambah{' '}
                        <span className="font-semibold tabular-nums">
                          {totals.bundleInfo.remainingForNextBundle || 3} hijab
                        </span>{' '}
                        lagi untuk otomatis diskon <span className="font-semibold">Rp 15.000</span>.
                      </p>
                    )}
                  </div>

                  {/* Cart items */}
                  <ul className="divide-y divide-[#E6E2DC] bg-white border border-[#E6E2DC] rounded-lg">
                    {cart.map((item) => (
                      <li key={item.key} className="p-3.5 flex gap-3.5">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-20 h-24 rounded-md object-cover bg-[#F3EFE9] shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#22201E] leading-snug line-clamp-2">
                              {item.productName}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label={`Hapus ${item.productName}`}
                              className="text-[#8A827A] hover:text-[#8E4F54] p-1 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-xs text-[#6B655F] mt-0.5">
                            {item.colorName} · {item.size}
                          </p>

                          <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[#E6E2DC] rounded-md bg-[#FAF9F7]">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, item.quantity - 1)}
                                aria-label={`Kurangi jumlah ${item.productName}`}
                                className="px-2 py-1 text-[#22201E] hover:bg-[#EFEAE4] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, item.quantity + 1)}
                                disabled={item.quantity >= item.maxStock}
                                aria-label={`Tambah jumlah ${item.productName}`}
                                className="px-2 py-1 text-[#22201E] hover:bg-[#EFEAE4] disabled:opacity-40 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-[#22201E] tabular-nums">
                              {formatRupiah(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Voucher box */}
                  <div className="bg-white border border-[#E6E2DC] rounded-lg p-3.5 space-y-2.5">
                    <label
                      htmlFor="voucher-input"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#22201E]"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#8E4F54]" />
                      Kode Voucher / Kupon
                    </label>
                    <form onSubmit={handleApplyVoucher} className="flex gap-2">
                      <input
                        id="voucher-input"
                        type="text"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                        placeholder="PROMO10, GRATISONGKIR, SELAMATDATANG"
                        className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 bg-[#22201E] hover:bg-[#3A3632] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Pakai
                      </button>
                    </form>

                    {activeVoucher && (
                      <div className="flex items-center justify-between text-xs bg-[#F5EDED] text-[#763F44] px-3 py-1.5 rounded">
                        <span>
                          Aktif: <strong className="font-semibold">{activeVoucher.code}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removeVoucher();
                            setVoucherFeedback(null);
                          }}
                          className="underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    )}

                    {voucherFeedback && (
                      <p
                        className={`text-xs ${
                          voucherFeedback.ok ? 'text-[#2F4538]' : 'text-[#9A2E2E]'
                        }`}
                      >
                        {voucherFeedback.text}
                      </p>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="bg-[#FDF1F1] border border-[#EBC7C7] text-[#8A2C2C] text-xs p-3 rounded-md">
                  {formError}
                </div>
              )}

              <div className="space-y-3 bg-white border border-[#E6E2DC] rounded-lg p-4">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-semibold text-[#22201E] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Siti Rahmawati"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                  />
                </div>

                <div>
                  <label htmlFor="co-wa" className="block text-xs font-semibold text-[#22201E] mb-1">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="co-wa"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                  />
                </div>

                <div>
                  <label htmlFor="co-address" className="block text-xs font-semibold text-[#22201E] mb-1">
                    Alamat Lengkap
                  </label>
                  <textarea
                    id="co-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, kode pos"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                  />
                </div>

                <div>
                  <label htmlFor="co-courier" className="block text-xs font-semibold text-[#22201E] mb-1">
                    Pilih Kurir
                  </label>
                  <select
                    id="co-courier"
                    value={courier}
                    onChange={(e) => setCourier(e.target.value as CourierOption)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                  >
                    {COURIERS.map((c) => (
                      <option key={c.label} value={c.label}>
                        {c.label} ({c.estimate}) — {c.priceLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#22201E] mb-2">
                    Metode Pembayaran
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'bg-[#8E4F54] text-white border-[#8E4F54]'
                            : 'bg-[#FAF9F7] text-[#22201E] border-[#E6E2DC] hover:border-[#8E4F54]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="co-notes" className="block text-xs font-semibold text-[#22201E] mb-1">
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="co-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Misal: bungkus kado, kirim sore"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] rounded-md focus:outline-none focus:border-[#8E4F54]"
                  />
                </div>
              </div>
            </form>
          )}

          {step === 'success' && confirmedOrder && (
            <div className="space-y-4">
              <div className="bg-[#EEF3EF] border border-[#D4E0D7] rounded-lg p-4 text-center space-y-1.5">
                <div className="w-10 h-10 mx-auto rounded-full bg-[#1F6B45] text-white flex items-center justify-center mb-2">
                  <Check className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#1F4A33]">
                  Pesanan {confirmedOrder.id} Berhasil Dicatat
                </p>
                <p className="text-xs text-[#2F4538]">
                  Lanjutkan konfirmasi ke WhatsApp toko agar pesanan segera diproses.
                </p>
              </div>

              <div className="bg-white border border-[#E6E2DC] rounded-lg p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#22201E]">Ringkasan Pesanan</p>
                <pre className="whitespace-pre-wrap font-sans text-[#4C4742] leading-relaxed bg-[#FAF9F7] p-3 rounded border border-[#EFEBE5] max-h-60 overflow-y-auto">
                  {waMessage}
                </pre>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href={buildWhatsAppUrl(settings.whatsappNumber, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#1F6B45] hover:bg-[#175536] text-white text-sm font-medium rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Kirim Pesanan ke WhatsApp Toko
                </a>
                <button
                  type="button"
                  onClick={handleCopyWaText}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-[#E6E2DC] hover:bg-[#F5F2EE] text-[#22201E] text-sm font-medium rounded-md cursor-pointer"
                >
                  {copiedWa ? <Check className="w-4 h-4 text-[#1F6B45]" /> : <Copy className="w-4 h-4" />}
                  {copiedWa ? 'Teks Pesanan Disalin' : 'Salin Format Pesan WA'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer totals & CTA */}
        {step !== 'success' && cart.length > 0 && (
          <div className="bg-white border-t border-[#E6E2DC] px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-xs text-[#5A544E] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(totals.subtotal)}</span>
              </div>
              {totals.bundleInfo.discount > 0 && (
                <div className="flex justify-between text-[#1F6B45]">
                  <span>Diskon Bundling Hijab</span>
                  <span>-{formatRupiah(totals.bundleInfo.discount)}</span>
                </div>
              )}
              {totals.voucherDiscount > 0 && activeVoucher && (
                <div className="flex justify-between text-[#8E4F54]">
                  <span>Voucher ({activeVoucher.code})</span>
                  <span>-{formatRupiah(totals.voucherDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimasi Ongkir ({courier})</span>
                <span>{totals.shippingCost === 0 ? 'Gratis' : formatRupiah(totals.shippingCost)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EFEBE5] text-sm font-semibold text-[#22201E]">
                <span>Total Bayar</span>
                <span>{formatRupiah(totals.total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 bg-[#8E4F54] hover:bg-[#763F44] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Lanjut ke Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3 bg-[#1F6B45] hover:bg-[#175536] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Buat Pesanan &amp; Konfirmasi WhatsApp
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
