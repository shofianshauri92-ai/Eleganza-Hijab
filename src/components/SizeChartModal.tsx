import { X } from 'lucide-react';
import type { ProductCategory } from '../types/store';

interface SizeChartModalProps {
  open: boolean;
  onClose: () => void;
  category: ProductCategory;
}

export function SizeChartModal({ open, onClose, category }: SizeChartModalProps) {
  if (!open) return null;

  const isHijab =
    category === 'Hijab Segi Empat' ||
    category === 'Pashmina' ||
    category === 'Bergo/Instan' ||
    category === 'Paket Bundling';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan ukuran"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white rounded-xl border border-[#E6E2DC] max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#EFEBE5]">
          <h3 className="font-display text-2xl font-semibold text-[#22201E]">
            Panduan Ukuran (Size Chart)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan ukuran"
            className="p-1.5 rounded-md hover:bg-[#F5F2EE] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {isHijab ? (
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E2DC] text-xs uppercase tracking-wider text-[#6B655F]">
                  <th className="py-2.5">Jenis Hijab</th>
                  <th className="py-2.5">Dimensi (cm)</th>
                  <th className="py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE6] text-[#22201E] tabular-nums">
                <tr>
                  <td className="py-2.5 font-medium">Segi Empat Voal</td>
                  <td className="py-2.5">115 × 115 cm</td>
                  <td className="py-2.5 text-xs text-[#6B655F]">Menutup dada normal</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">Pashmina</td>
                  <td className="py-2.5">180 × 75 cm</td>
                  <td className="py-2.5 text-xs text-[#6B655F]">Mudah di-styling syar’i / kasual</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">Bergo Instan</td>
                  <td className="py-2.5">PD 72 / PB 85 cm</td>
                  <td className="py-2.5 text-xs text-[#6B655F]">Pad antem all size</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E2DC] text-xs uppercase tracking-wider text-[#6B655F]">
                  <th className="py-2.5">Ukuran</th>
                  <th className="py-2.5">LD (cm)</th>
                  <th className="py-2.5">PB (cm)</th>
                  <th className="py-2.5">PT (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE6] text-[#22201E] tabular-nums">
                <tr>
                  <td className="py-2.5 font-medium">S</td>
                  <td className="py-2.5">94</td>
                  <td className="py-2.5">134 / 82</td>
                  <td className="py-2.5">56</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">M</td>
                  <td className="py-2.5">100</td>
                  <td className="py-2.5">136 / 84</td>
                  <td className="py-2.5">57</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">L</td>
                  <td className="py-2.5">106</td>
                  <td className="py-2.5">138 / 86</td>
                  <td className="py-2.5">58</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">XL</td>
                  <td className="py-2.5">114</td>
                  <td className="py-2.5">140 / 88</td>
                  <td className="py-2.5">59</td>
                </tr>
              </tbody>
            </table>
          )}

          <p className="text-xs text-[#6B655F] leading-relaxed">
            Keterangan: LD = Lingkar Dada, PB = Panjang Badan (Gamis / Tunik-Kemeja), PT = Panjang Tangan. Toleransi ukuran jahitan ±2 cm.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 bg-[#22201E] text-white text-sm font-medium rounded-md hover:bg-[#3A3632] cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
