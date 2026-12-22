import { Check, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/format';

interface HeroBannerProps {
  product: Product;
  onOrderNow: (productId: string) => void;
  onViewDetails: (productId: string) => void;
}

export function HeroBanner({
  product,
  onOrderNow,
  onViewDetails,
}: HeroBannerProps) {
  const heroSrc = product.heroImageUrl || product.imageUrl || '/images/hero-magic-book-scene-hd.jpg';

  // Split title cleanly for the bold 2-line display look ("Magic Book" / "for Kids")
  const words = product.name.split(' ');
  const splitIdx = product.name.toLowerCase().includes('for kids')
    ? words.length - 2
    : Math.ceil(words.length / 2);
  const line1 = words.slice(0, splitIdx).join(' ');
  const line2 = words.slice(splitIdx).join(' ');

  return (
    <section className="relative overflow-hidden border-b border-[#D4AF37]/30 bg-[#070709]">
      {/* Dramatic curved golden wave glow matching approved mockup */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(62% 85% at 62% 52%, rgba(242,185,51,0.28) 0%, rgba(168,120,22,0.14) 42%, rgba(7,7,9,0) 78%), radial-gradient(45% 65% at 15% 45%, rgba(242,185,51,0.16) 0%, rgba(7,7,9,0) 72%)',
        }}
      />

      <div className="max-w-[1440px] mx-auto relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center lg:min-h-[400px] xl:min-h-[440px]">
          {/* Left Copy Column */}
          <div className="relative z-10 lg:col-span-5 px-4 sm:px-8 lg:pl-12 lg:pr-4 pt-7 pb-5 sm:py-10 lg:py-12">
            <button
              type="button"
              onClick={() => onViewDetails(product.id)}
              className="text-left group cursor-pointer"
            >
              <h1 className="font-sans font-extrabold leading-[1.0] tracking-tight">
                <span className="block text-[clamp(2.15rem,8vw,4rem)] lg:text-[clamp(2.65rem,4.2vw,4rem)] bg-gradient-to-b from-[#FFF3C4] via-[#F2BE3A] to-[#C68A13] bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(242,185,51,0.28)]">
                  {line1 || product.name}
                </span>
                {line2 && (
                  <span className="block text-[clamp(1.95rem,7vw,3.4rem)] lg:text-[clamp(2.35rem,3.6vw,3.5rem)] italic font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] mt-0.5">
                    {line2}
                  </span>
                )}
              </h1>
            </button>

            {product.tagline && (
              <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-lg font-semibold text-white tracking-wide">
                {product.tagline}
              </p>
            )}

            <ul className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2">
              {product.highlights.slice(0, 3).map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs sm:text-[15px] text-[#F5F2EB] font-medium"
                >
                  <span className="w-4 h-4 rounded-full bg-[#F2B933] inline-flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 text-[#08080A]" strokeWidth={3.2} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Price Badge + Order Now CTA matching mockup */}
            <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
              <div className="h-11 sm:h-[52px] px-4 sm:px-5 rounded-xl bg-gradient-to-b from-[#F5C84B] to-[#C88B14] text-[#09090B] inline-flex items-center gap-1.5 sm:gap-2 shadow-lg shadow-[#F2B933]/25">
                <span className="font-sans text-2xl sm:text-[34px] font-extrabold tabular-nums leading-none">
                  {formatINR(product.price)}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <span className="text-[11px] sm:text-xs line-through text-[#2A1F04]/80 font-semibold tabular-nums self-end pb-1">
                    {formatINR(product.mrp)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOrderNow(product.id)}
                className="h-11 sm:h-[52px] px-5 sm:px-6 rounded-full bg-gradient-to-b from-[#FFE17D] via-[#F2B933] to-[#D49416] hover:from-[#FFEA9E] hover:to-[#E5A924] text-[#0B0A07] text-sm sm:text-base font-bold inline-flex items-center gap-2 shadow-lg shadow-black/40 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4 fill-[#0B0A07]" />
                Order Now
              </button>
            </div>
          </div>

          {/* Right Photographic Scene (cropped directly from attached design) */}
          <div className="lg:col-span-7 relative self-stretch aspect-[16/9] sm:aspect-[16/8] lg:aspect-auto lg:min-h-[400px] xl:min-h-[440px] flex items-center justify-center overflow-hidden">
            <img
              src={heroSrc}
              alt={product.name}
              referrerPolicy="no-referrer"
              onClick={() => onViewDetails(product.id)}
              className="w-full h-full object-cover object-center cursor-pointer"
            />
            {/* Smooth gradient blend into the left black area so there's zero harsh seam */}
            <div
              className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-28"
              style={{
                background: 'linear-gradient(90deg, #070709 0%, rgba(7,7,9,0.55) 45%, rgba(7,7,9,0) 100%)',
              }}
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
              style={{
                background: 'linear-gradient(0deg, rgba(7,7,9,0.55) 0%, rgba(7,7,9,0) 100%)',
              }}
            />

            {/* Right-edge Decorative Gold Seals matching mockup */}
            <div className="hidden xl:flex flex-col items-center gap-4 absolute right-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
              <div className="w-24 h-24 rounded-full bg-gradient-to-b from-[#17130A] to-[#0A0805] border-2 border-[#F2B933] shadow-xl shadow-black/70 flex flex-col items-center justify-center text-center px-2">
                <span className="text-[11px] font-bold text-[#F5D77A] leading-tight">
                  Perfect
                </span>
                <span className="text-[11px] font-bold text-[#F5D77A] leading-tight">
                  for Kids
                </span>
                <div className="mt-1 flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 text-[#F2B933] fill-[#F2B933]" />
                  <Star className="w-2.5 h-2.5 text-[#F2B933] fill-[#F2B933]" />
                  <Star className="w-2.5 h-2.5 text-[#F2B933] fill-[#F2B933]" />
                </div>
              </div>

              <div className="px-3.5 py-2.5 rounded-xl bg-gradient-to-b from-[#17130A]/95 to-[#0A0805]/95 border border-[#F2B933]/65 text-center shadow-xl shadow-black/70">
                <p className="text-xs font-bold italic text-[#F5D77A] leading-snug">
                  Best<br />Learning<br />Tool
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
