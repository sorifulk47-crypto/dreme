import { useState } from 'react';
import { MessageCircle, Truck, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { OrderSnapshot } from '../types';
import { buildWhatsAppUrl, formatINR, sanitizeMobile } from '../utils/format';

interface TrackOrderModalProps {
  open: boolean;
  lastOrder: OrderSnapshot | null;
  onClose: () => void;
}

export function TrackOrderModal({ open, lastOrder, onClose }: TrackOrderModalProps) {
  const [phone, setPhone] = useState('');

  if (!open) return null;

  const trackUrl = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.name}, I would like to track my order.${
      phone ? ` My mobile number is ${phone}.` : ''
    }`,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Track Order"
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-xl bg-[#0D0D11] border border-[#D4AF37]/35 shadow-2xl shadow-black overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D4AF37]/20 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-serif text-xl text-[#F5E6B3]">
            <Truck className="w-5 h-5 text-[#F2B933]" />
            Track Your Order
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Track Order"
            className="text-[#A9A295] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {lastOrder && (
            <div className="rounded-lg bg-[#14130E] border border-[#D4AF37]/25 p-4 text-xs space-y-1.5">
              <p className="text-[#F5D77A] font-semibold">
                Latest Order Draft on This Device
              </p>
              <p className="text-[#F5F2EB]">
                {lastOrder.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
              </p>
              <p className="text-[#A9A295] tabular-nums">
                Total: {formatINR(lastOrder.totalAmount)} · {lastOrder.paymentMethod}
              </p>
              <p className="text-[#A9A295]">
                If you haven&apos;t sent it yet, press Send on WhatsApp to confirm.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="track-phone"
              className="block text-xs font-medium text-[#F5E6B3] mb-1.5"
            >
              Mobile Number Used for Order
            </label>
            <input
              id="track-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(sanitizeMobile(e.target.value))}
              placeholder="Enter 10-digit mobile number"
              className="w-full h-10 px-3 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7A7367] tabular-nums focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <a
            href={trackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 rounded-md bg-[#18B052] hover:bg-[#149646] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Check Status on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
