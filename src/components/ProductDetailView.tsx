import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ListChecks,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { Product } from '../types';
import { buildDirectWhatsAppUrl, formatINR, getDiscountPercent } from '../utils/format';
import { getProductShareUrl } from '../utils/seo';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onBuyNow: (productId: string, quantity: number) => void;
  onShareToast?: (msg: string) => void;
}

export function ProductDetailView({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  onShareToast,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);

  const maxQty = Math.max(1, product.stock);
  const discountPct = getDiscountPercent(product.price, product.mrp);
  const shareUrl = getProductShareUrl(product.slug);

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleShare = async () => {
    const shareTitle = `${product.name} — ${formatINR(product.price)} | ${STORE_CONFIG.name}`;
    const shareText = `Check out ${product.name} at ${formatINR(product.price)} (Cash on Delivery available) on ${STORE_CONFIG.name}!`;

    // Prefer native share sheet on mobile devices
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // Ignore user cancel; fallback to copy only if unsupported/error
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      onShareToast?.('Product link copied for sharing & Meta Ads');
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const descriptionParagraphs = product.description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Top Action Bar: Back + Share / Copy Link (No Admin link anywhere in public view) */}
      <div className="flex items-center justify-between gap-3 mb-5 sm:mb-7">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F5D77A] hover:text-[#FFE082] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#14130F] border border-[#D4AF37]/40 hover:border-[#F5D77A] text-xs font-semibold text-[#F5E6B3] hover:text-[#FFE082] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#F2B933] sm:hidden" />
              <Copy className="w-3.5 h-3.5 text-[#F2B933] hidden sm:inline" />
              <span>Share / Copy Link</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
        {/* Left: Premium Dark-Themed Product Image Frame */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="rounded-2xl bg-[#101014] border border-[#D4AF37]/30 p-1.5 sm:p-2 shadow-2xl shadow-black/80 overflow-hidden">
            <div className="aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0B0B0E]">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm text-[#8C8579]">
                  {product.name}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Conversion-First Purchase Module */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          {/* Meta Row: Category & Clean In Stock Status */}
          <div>
            <div className="flex items-center flex-wrap gap-2.5 text-xs mb-2.5">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#F2B933]">
                {product.categoryName}
              </span>
              <span className="text-[#5C5549]" aria-hidden="true">·</span>
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#7CEB9D]">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  In Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F2A69B]">
                  <span className="w-2 h-2 rounded-full bg-[#E53935]" aria-hidden="true" />
                  Out of Stock
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#F5F2EB] leading-tight">
              {product.name}
            </h1>

            {product.tagline && (
              <p className="mt-1.5 text-sm sm:text-base text-[#F5D77A] font-medium">
                {product.tagline}
              </p>
            )}

            {/* Price & Discount */}
            <div className="mt-3.5 sm:mt-4 flex items-center flex-wrap gap-2.5 sm:gap-3">
              <span className="font-serif text-3xl sm:text-4xl font-bold gold-text-gradient tabular-nums leading-none">
                {formatINR(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-base sm:text-lg text-[#9D9587] line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#E53935] text-white text-xs font-bold tabular-nums">
                  {discountPct}% OFF
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs text-[#A9A295]">
              Inclusive of all taxes · Cash on Delivery available across India
            </p>
          </div>

          {/* Quantity + High-Converting Add to Cart & Buy Now (IMMEDIATELY below price!) */}
          <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/25 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#A9A295]">Qty</span>
                <div className="inline-flex items-center rounded-md border border-[#D4AF37]/35 bg-[#0A0A0D]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 inline-flex items-center justify-center text-[#E5C76B] hover:bg-[#1B1914] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold text-[#F5F2EB] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="w-9 h-9 inline-flex items-center justify-center text-[#E5C76B] hover:bg-[#1B1914] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-[11px] text-[#A9A295]">Total</span>
                <span className="font-serif text-xl font-bold text-[#F5E6B3] tabular-nums">
                  {formatINR(product.price * quantity)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onBuyNow(product.id, quantity)}
                className="sm:order-2 inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-gradient-to-b from-[#FFE28A] via-[#F2B933] to-[#D49416] hover:from-[#FFEA9E] hover:to-[#E5A924] text-[#0B0A07] text-sm font-extrabold shadow-lg shadow-[#F2B933]/15 disabled:opacity-40 transition-all cursor-pointer"
              >
                Buy Now — COD
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onAddToCart(product.id, quantity)}
                className="sm:order-1 inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg text-sm font-bold text-[#F5E6B3] bg-[#16150F] border border-[#D4AF37]/45 hover:border-[#F5D77A] hover:bg-[#1E1C14] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
            </div>
          </div>

          <div className="h-px w-full gold-divider" />

          {/* Complete, Uncut Formatted Description */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
              Product Description
            </h2>
            <div className="space-y-3 text-[15px] text-[#DED8CD] leading-relaxed whitespace-pre-line">
              {descriptionParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Key Features Bullet Points */}
          {product.highlights.length > 0 && (
            <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                <Sparkles className="w-3.5 h-3.5" />
                Key Features
              </h2>
              <ul className="space-y-2.5">
                {product.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#F5F2EB] leading-snug"
                  >
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-[#F2B933]/15 border border-[#F2B933]/50 inline-flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 text-[#F2B933]" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Size, Pack & Specifications */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                <Package className="w-3.5 h-3.5" />
                Pack Size &amp; Specifications
              </h2>
              <dl className="divide-y divide-[#D4AF37]/12 text-sm">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                  >
                    <dt className="text-[#A9A295] text-xs sm:text-sm">{spec.label}</dt>
                    <dd className="text-[#F5F2EB] font-medium sm:text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* How to Use Bullet Points */}
          {product.usageGuide && product.usageGuide.length > 0 && (
            <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                <ListChecks className="w-3.5 h-3.5" />
                How to Use
              </h2>
              <ul className="space-y-2 text-sm text-[#DED8CD] leading-relaxed list-disc pl-5 marker:text-[#F2B933]">
                {product.usageGuide.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Delivery & Trust Info */}
          <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-5 space-y-3.5 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
              Delivery &amp; Support
            </h2>
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#F2B933] mt-0.5 shrink-0" />
              <div>
                <p className="text-[#F5F2EB] font-medium">{product.deliveryInfo.shipping}</p>
                <p className="text-xs text-[#A9A295] mt-0.5">
                  Estimated arrival: {STORE_CONFIG.deliveryEstimate}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#F2B933] mt-0.5 shrink-0" />
              <div>
                <p className="text-[#F5F2EB] font-medium">{product.deliveryInfo.payment}</p>
                <p className="text-xs text-[#A9A295] mt-0.5">
                  {product.deliveryInfo.dispatch}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-[#22C55E] mt-0.5 shrink-0" />
              <p className="text-xs text-[#A9A295]">
                Need help before ordering?{' '}
                <a
                  href={buildDirectWhatsAppUrl(
                    `Hello ${STORE_CONFIG.name}, I have a question about ${product.name} (${formatINR(product.price)}).\nLink: ${shareUrl}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F5D77A] font-medium underline underline-offset-4"
                >
                  WhatsApp {STORE_CONFIG.whatsappDisplay}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
