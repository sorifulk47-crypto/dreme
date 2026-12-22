import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Info,
  MessageCircle,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { OrderSnapshot } from '../types';
import { formatINR } from '../utils/format';

interface OrderConfirmationViewProps {
  snapshot: OrderSnapshot;
  onContinueShopping: () => void;
  onEditOrder: () => void;
}

export function OrderConfirmationView({
  snapshot,
  onContinueShopping,
  onEditOrder,
}: OrderConfirmationViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snapshot.whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be restricted in sandboxed context
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="rounded-xl bg-[#EDF8F0] text-[#14331E] border border-[#22C55E]/35 p-7 sm:p-10 shadow-2xl shadow-black/60">
        <div className="w-14 h-14 rounded-full bg-[#19B957] text-white flex items-center justify-center mb-5">
          <Check className="w-7 h-7" strokeWidth={3} />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F4D26]">
          Thank you for choosing Dream Shop!
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-[#1F5C35] font-semibold">
          Please complete sending your order on WhatsApp.
        </p>

        <div className="mt-5 rounded-lg bg-white/80 border border-[#22C55E]/25 p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-[#167A3C] shrink-0 mt-0.5" />
          <p className="text-sm text-[#1E3B27] leading-relaxed">
            Your order is <strong>not confirmed yet</strong> until you manually press <strong>Send</strong> inside WhatsApp ({STORE_CONFIG.whatsappDisplay}) and receive confirmation from Dream Shop.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={snapshot.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#18B052] hover:bg-[#149646] text-white text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            View Order on WhatsApp
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-white border border-neutral-300 text-xs font-semibold text-[#141414] hover:bg-neutral-50 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#18B052]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Order Message'}
          </button>
        </div>

        <div className="my-7 border-t border-[#22C55E]/25" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#167A3C] mb-1.5">
              Delivery Address
            </h2>
            <p className="font-semibold text-[#0F381E]">{snapshot.address.fullName}</p>
            <p className="text-[#234C32] tabular-nums">+91 {snapshot.address.mobile}</p>
            <p className="text-[#234C32] leading-relaxed">{snapshot.deliveryAddressText}</p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#167A3C] mb-1.5">
              Order Summary
            </h2>
            {snapshot.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-2 text-[#1E3B27]">
                <span>{item.name} × {item.quantity}</span>
                <span className="tabular-nums font-semibold">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
            <div className="flex justify-between text-[#234C32]">
              <span>Payment Method</span>
              <span>{snapshot.paymentMethod}</span>
            </div>
            <div className="pt-2 border-t border-[#22C55E]/25 flex items-baseline justify-between">
              <span className="font-bold text-[#0F381E]">Total Payable</span>
              <span className="font-serif text-2xl font-bold text-[#0F4D26] tabular-nums">
                {formatINR(snapshot.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-[#22C55E]/25 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onEditOrder}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#234C32] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Edit Delivery Details
          </button>

          <button
            type="button"
            onClick={onContinueShopping}
            className="h-9 px-5 rounded-md bg-white border border-neutral-300 text-xs font-bold text-[#141414] hover:bg-neutral-50 cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </section>
  );
}
