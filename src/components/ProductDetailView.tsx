import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { Product } from '../types';
import { buildDirectWhatsAppUrl, formatINR, getDiscountPercent } from '../utils/format';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onBuyNow: (productId: string, quantity: number) => void;
  onOpenAdmin: () => void;
}

export function ProductDetailView({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenAdmin,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const maxQty = Math.max(1, product.stock);
  const discountPct = getDiscountPercent(product.price, product.mrp);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#F5D77A] hover:text-[#FFE082] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="text-xs text-[#A9A295] hover:text-[#F5D77A] underline underline-offset-4 cursor-pointer"
        >
          Edit in Admin Panel
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Large Product Image */}
        <div className="lg:col-span-6 lg:sticky lg:top-32">
          <div className="p-2 rounded-xl bg-white border border-[#D4AF37]/40 shadow-2xl shadow-black/60 overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F8F8F8]">
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A9A295] mb-3">
              <span className="uppercase tracking-[0.14em] text-[#F2B933]">
                {product.categoryName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : 'Out of Stock'}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB] leading-tight">
              {product.name}
            </h1>

            {product.tagline && (
              <p className="mt-2 text-base text-[#F5D77A] font-medium">
                {product.tagline}
              </p>
            )}

            <div className="mt-5 flex items-center flex-wrap gap-3">
              <span className="font-serif text-4xl font-semibold gold-text-gradient tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-lg text-[#9D9587] line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#E53935] text-white text-xs font-bold tabular-nums">
                  {discountPct}% OFF
                </span>
              )}
            </div>
          </div>

          <div className="h-px w-full gold-divider" />

          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D4AF37]">
              Description
            </h2>
            <p className="text-[15px] text-[#D8D2C6] leading-relaxed">
              {product.description}
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {product.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-[#F5F2EB]"
                >
                  <Check className="w-4 h-4 text-[#F2B933] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-px w-full gold-divider" />

          {/* Quantity & Actions */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A9A295] mb-2">
                  Quantity
                </label>
                <div className="inline-flex items-center rounded-md border border-[#D4AF37]/35 bg-[#121216]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-11 h-11 inline-flex items-center justify-center text-[#E5C76B] hover:bg-[#1B1914] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-[#F5F2EB] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="w-11 h-11 inline-flex items-center justify-center text-[#E5C76B] hover:bg-[#1B1914] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-[#A9A295] mb-1">Subtotal</p>
                <p className="font-serif text-2xl font-semibold text-[#F5E6B3] tabular-nums">
                  {formatINR(product.price * quantity)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onAddToCart(product.id, quantity)}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-md text-sm font-semibold text-[#F5E6B3] border border-[#D4AF37]/45 hover:border-[#F5D77A] hover:bg-[#191712] disabled:opacity-40 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onBuyNow(product.id, quantity)}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-sm font-bold disabled:opacity-40 cursor-pointer"
              >
                Buy Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-5 space-y-3.5 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D4AF37]">
              Delivery Information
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
                Questions?{' '}
                <a
                  href={buildDirectWhatsAppUrl(
                    `Hello ${STORE_CONFIG.name}, I have a question about ${product.name} (${formatINR(product.price)}).`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F5D77A] underline underline-offset-4"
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
