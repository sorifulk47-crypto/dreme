import { Crown, Gem, ShoppingCart } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { Category, Product } from '../types';
import { formatINR, getDiscountPercent } from '../utils/format';

interface FeaturedProductsProps {
  title: string;
  products: Product[];
  categories: Category[];
  selectedCategoryId: string | null;
  searchQuery: string;
  showSpecialOffer?: boolean;
  onSelectCategory: (id: string | null) => void;
  onClearSearch: () => void;
  onOpenProduct: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onSpecialOfferClick: () => void;
}

export function FeaturedProducts({
  title,
  products,
  categories,
  selectedCategoryId,
  searchQuery,
  showSpecialOffer = true,
  onSelectCategory,
  onClearSearch,
  onOpenProduct,
  onAddToCart,
  onSpecialOfferClick,
}: FeaturedProductsProps) {
  const selectedCategory = selectedCategoryId
    ? categories.find((c) => c.id === selectedCategoryId) ?? null
    : null;
  const headingText = selectedCategory ? selectedCategory.name : title;
  const hasFilters = Boolean(selectedCategoryId || searchQuery.trim());

  return (
    <section
      id="products"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8"
    >
      {/* Centered Gold Divider Heading matching approved mockup */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <span className="h-px flex-1 max-w-[260px] bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
        <Gem className="w-4 h-4 text-[#F5D77A] shrink-0" strokeWidth={2} />
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#F5D77A] tracking-wide whitespace-nowrap">
          {headingText}
        </h2>
        <span className="w-3.5 h-3.5 rounded-full border border-[#F5D77A]/70 inline-flex items-center justify-center text-[9px] text-[#F5D77A] shrink-0">
          +
        </span>
        <span className="h-px flex-1 max-w-[260px] bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
      </div>

      {hasFilters && (
        <div className="flex items-center justify-center gap-3 mb-5 text-xs text-[#A9A295]">
          {searchQuery.trim() && (
            <span>Search: &ldquo;{searchQuery.trim()}&rdquo;</span>
          )}
          <button
            type="button"
            onClick={() => {
              onSelectCategory(null);
              onClearSearch();
            }}
            className="text-[#F5D77A] underline underline-offset-4 hover:text-[#FFE082] cursor-pointer"
          >
            Clear Filter
          </button>
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-[#11100C] p-10 text-center">
          <p className="font-serif text-xl text-[#F5E6B3]">
            {selectedCategory
              ? `No products in ${selectedCategory.name} yet`
              : 'No matching products found'}
          </p>
          <p className="mt-2 text-sm text-[#A9A295]">
            Add new products anytime from the Admin panel, or clear the filter to view active items.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory(null);
              onClearSearch();
            }}
            className="mt-5 h-10 px-6 rounded-full bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold cursor-pointer"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 items-stretch">
          {products.map((product) => {
            const discountPct = getDiscountPercent(product.price, product.mrp);
            return (
              <article
                key={product.id}
                className="flex flex-col rounded-xl bg-white text-[#141414] overflow-hidden border border-[#D4AF37]/35 shadow-lg shadow-black/40 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenProduct(product.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenProduct(product.id);
                    }
                  }}
                  className="aspect-[16/10] w-full overflow-hidden bg-[#F7F7F7] cursor-pointer"
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#EFECE4] text-xs text-[#6B6456] px-4 text-center">
                      {product.name}
                    </div>
                  )}
                </div>

                <div className="flex flex-col flex-1 p-2.5 sm:p-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="text-left text-xs sm:text-sm font-bold text-[#141414] hover:text-[#9A6E0E] transition-colors line-clamp-1 cursor-pointer"
                  >
                    {product.name}
                  </button>

                  <div className="mt-1.5 flex items-center justify-between gap-1 flex-wrap">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm sm:text-base font-extrabold text-[#111111] tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="text-[10px] sm:text-xs text-[#737373] line-through tabular-nums">
                          {formatINR(product.mrp)}
                        </span>
                      )}
                    </div>

                    {discountPct > 0 && (
                      <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-[#E53935] text-white text-[9px] sm:text-[10px] font-bold tabular-nums leading-tight whitespace-nowrap">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 sm:mt-3 pt-1 mt-auto">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => onAddToCart(product.id)}
                      className="w-full h-9 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E9AF2B] hover:from-[#FFEA9E] hover:to-[#F2B933] text-[#111111] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 fill-[#111111] shrink-0" />
                      <span className="truncate">
                        {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Special Offer Banner Card matching approved mockup */}
          {showSpecialOffer && (
            <div
              className="col-span-2 lg:col-span-4 xl:col-span-1 relative rounded-xl overflow-hidden border border-[#D4AF37]/60 flex flex-row xl:flex-col items-center xl:items-stretch justify-between px-5 py-4 sm:p-5 min-h-[130px] xl:min-h-[240px] shadow-xl shadow-black/60"
              style={{
                background:
                  'radial-gradient(circle at 75% 75%, rgba(242,185,51,0.28) 0%, rgba(18,14,8,1) 62%, #070709 100%)',
              }}
            >
              <div className="relative z-10 text-left xl:text-center">
                <Crown
                  className="w-6 h-6 sm:w-7 sm:h-7 text-[#F5C84B] fill-[#F5C84B] xl:mx-auto mb-1"
                  strokeWidth={1.6}
                />
                <h3 className="font-serif italic text-xl sm:text-[26px] font-bold gold-text-gradient leading-tight">
                  Special Offer
                </h3>
                <p className="mt-1 text-base sm:text-xl font-extrabold text-white tracking-tight">
                  Flat <span className="text-[#FFD54F] text-xl sm:text-2xl">50%</span>{' '}
                  <span className="text-xs sm:text-sm font-bold text-[#F5E6B3]">OFF</span>
                </p>
              </div>

              <div className="relative z-10 xl:mt-4 flex items-center xl:items-end justify-end xl:justify-between gap-3">
                <button
                  type="button"
                  onClick={onSpecialOfferClick}
                  className="h-9 sm:h-10 px-5 rounded-full bg-gradient-to-b from-[#FFE082] to-[#E5A924] hover:from-[#FFEA9E] hover:to-[#F2B933] text-[#0B0A07] text-xs font-bold shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Shop Now
                </button>

                <img
                  src={STORE_CONFIG.specialOfferGiftImage}
                  alt="Special Offer Gift"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded shrink-0 xl:-mr-2 xl:-mb-2"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
