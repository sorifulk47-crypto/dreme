import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Home,
  Menu,
  MessageCircle,
  Search,
  Settings,
  ShoppingCart,
  Truck,
  User,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { Category, PageRoute, Product } from '../types';
import { buildDirectWhatsAppUrl, formatINR } from '../utils/format';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentRoute: PageRoute;
  cartCount: number;
  searchQuery: string;
  products: Product[];
  categories: Category[];
  onSearchChange: (q: string) => void;
  onNavigate: (route: PageRoute, categoryId?: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenTrackOrder: () => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'All Categories', route: 'categories' },
  { label: 'Best Sellers', route: 'best-sellers' },
  { label: 'New Arrivals', route: 'new-arrivals' },
  { label: 'Offers', route: 'offers' },
  { label: 'About Us', route: 'about' },
  { label: 'Contact Us', route: 'contact' },
];

export function Header({
  currentRoute,
  cartCount,
  searchQuery,
  products,
  categories,
  onSearchChange,
  onNavigate,
  onOpenProduct,
  onOpenCart,
  onOpenAccount,
  onOpenTrackOrder,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const catDropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (catDropRef.current && !catDropRef.current.contains(e.target as Node)) {
        setCatDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeProducts = products.filter((p) => p.status === 'active');
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedProducts = trimmedQuery
    ? activeProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmedQuery) ||
          p.categoryName.toLowerCase().includes(trimmedQuery) ||
          p.description.toLowerCase().includes(trimmedQuery),
      )
    : [];
  const matchedCategories = trimmedQuery
    ? categories.filter((c) => c.name.toLowerCase().includes(trimmedQuery))
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    if (matchedProducts.length === 1 && matchedCategories.length === 0) {
      onOpenProduct(matchedProducts[0].id);
      return;
    }
    onNavigate('categories');
  };

  const handleNavClick = (route: PageRoute, categoryId?: string) => {
    setMobileMenuOpen(false);
    setCatDropdownOpen(false);
    onNavigate(route, categoryId);
  };

  return (
    <>
      {/* Top Announcement Bar matching approved design */}
      <div className="bg-[#0B0A07] border-b border-[#D4AF37]/25 text-[#F5E6B3]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-between gap-2 text-[10px] sm:text-xs">
          <div className="flex items-center gap-1 min-w-0 truncate">
            <Truck className="w-3.5 h-3.5 text-[#F2B933] shrink-0" />
            <span className="truncate">{STORE_CONFIG.freeShippingText}</span>
          </div>

          <p className="hidden md:block text-[#F5D77A] font-medium tracking-wide whitespace-nowrap">
            {STORE_CONFIG.announcementCenter}
          </p>

          <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="inline-flex items-center gap-1 text-[#F5E6B3] hover:text-[#FFE082] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#F2B933]" />
              <span className="hidden sm:inline">Track Order</span>
              <span className="sm:hidden">Track</span>
            </button>

            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Us"
              className="inline-flex items-center gap-1 text-[#F5E6B3] hover:text-[#7CEB9D] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-[#22C55E] inline-flex items-center justify-center shrink-0">
                <MessageCircle className="w-2.5 h-2.5 text-white fill-white" />
              </span>
              <span className="hidden sm:inline">WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#070709]/98 backdrop-blur-md border-b border-[#D4AF37]/20">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          {/* Primary Bar: Logo | White Search Bar w/ Gold Button | Account & Cart */}
          <div className="h-14 sm:h-[74px] flex items-center justify-between gap-2 sm:gap-6 lg:gap-10">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-[#F2B933] hover:bg-[#16161B] transition-colors cursor-pointer shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="cursor-pointer"
                aria-label="Dream Shop Home"
              >
                <BrandLogo />
              </button>
            </div>

            {/* Center Crisp White Search Bar with Gold Button */}
            <div ref={searchWrapRef} className="hidden md:block flex-1 max-w-2xl relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center h-10 sm:h-11 rounded-full bg-white overflow-hidden shadow-inner"
              >
                <Search className="w-4 h-4 text-[#7A7A7A] ml-4 shrink-0 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search for products..."
                  aria-label="Search for products"
                  className="flex-1 h-full px-3 text-sm text-[#1A1A1A] placeholder:text-[#7A7A7A] bg-transparent focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="text-[#7A7A7A] hover:text-[#111] p-1.5 mr-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-full w-14 bg-gradient-to-b from-[#FFD45E] to-[#E5A924] hover:from-[#FFE082] hover:to-[#F2B933] text-[#0D0D0F] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" strokeWidth={2.3} />
                </button>
              </form>

              {searchFocused && trimmedQuery.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl bg-[#121216] border border-[#D4AF37]/35 shadow-2xl shadow-black/80 overflow-hidden z-50">
                  {matchedProducts.length === 0 && matchedCategories.length === 0 ? (
                    <div className="p-4 text-sm text-[#A9A295]">
                      No products matched &ldquo;{searchQuery.trim()}&rdquo;.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#D4AF37]/15">
                      {matchedProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onOpenProduct(product.id);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#1B1B22] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded bg-white overflow-hidden shrink-0">
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#F5F2EB] truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#A9A295]">{product.categoryName}</p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-[#F5D77A] tabular-nums shrink-0">
                            {formatINR(product.price)}
                          </span>
                        </button>
                      ))}
                      {matchedCategories.length > 0 && (
                        <div className="p-2.5 flex flex-wrap gap-1.5 bg-[#0D0D11]">
                          {matchedCategories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                onSearchChange('');
                                onNavigate('categories', cat.id);
                              }}
                              className="px-3 py-1 rounded text-xs text-[#F5D77A] hover:bg-[#1C1A13] cursor-pointer"
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Controls: Account & Cart */}
            <div className="flex items-center gap-2 sm:gap-5 shrink-0">
              <button
                type="button"
                onClick={onOpenAccount}
                className="inline-flex items-center gap-2 h-10 px-2 rounded-md text-xs sm:text-sm font-medium text-[#F5F2EB] hover:text-[#F5D77A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-5 h-5 text-[#F5E6B3]" strokeWidth={1.7} />
                <span className="hidden sm:inline">Account</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-2 h-10 px-2 rounded-md text-xs sm:text-sm font-medium text-[#F5F2EB] hover:text-[#F5D77A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={`Open shopping cart with ${cartCount} items`}
              >
                <span className="relative">
                  <ShoppingCart className="w-5 h-5 text-[#F5E6B3]" strokeWidth={1.7} />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E53935] text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums leading-none shadow">
                      {cartCount}
                    </span>
                  )}
                </span>
                <span className="hidden sm:inline">Cart</span>
              </button>
            </div>
          </div>

          {/* Always-visible Compact Mobile Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="md:hidden pb-2.5 flex items-center"
          >
            <div className="flex items-center w-full h-9 rounded-full bg-white overflow-hidden shadow-inner">
              <Search className="w-3.5 h-3.5 text-[#7A7A7A] ml-3 shrink-0 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for products..."
                aria-label="Search for products"
                className="flex-1 h-full px-2.5 text-xs text-[#1A1A1A] placeholder:text-[#7A7A7A] bg-transparent focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="text-[#7A7A7A] hover:text-[#111] p-1 mr-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                className="h-full w-11 bg-gradient-to-b from-[#FFD45E] to-[#E5A924] text-[#0D0D0F] inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" strokeWidth={2.3} />
              </button>
            </div>
          </form>

          {/* Secondary Navigation Row */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-2 xl:gap-4 h-12 border-t border-[#D4AF37]/15"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentRoute === item.route ||
                (currentRoute === 'product' && item.route === 'categories');

              if (item.route === 'categories') {
                return (
                  <div key={item.route} ref={catDropRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setCatDropdownOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 h-8 px-4 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] font-semibold'
                          : 'text-[#F5F2EB] hover:text-[#F5D77A]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>

                    {catDropdownOpen && (
                      <div className="absolute left-0 mt-2 w-56 rounded-lg bg-[#121216] border border-[#D4AF37]/35 shadow-2xl shadow-black py-1.5 z-50">
                        <button
                          type="button"
                          onClick={() => handleNavClick('categories', '')}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#F5D77A] hover:bg-[#1B1914] cursor-pointer"
                        >
                          View All Categories
                        </button>
                        <div className="my-1 border-t border-[#D4AF37]/15" />
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleNavClick('categories', cat.id)}
                            className="w-full px-4 py-2 text-left text-xs text-[#F5F2EB] hover:bg-[#1B1914] hover:text-[#F5D77A] cursor-pointer"
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`inline-flex items-center gap-1.5 h-8 px-4 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] font-semibold shadow-sm'
                      : 'text-[#F5F2EB] hover:text-[#F5D77A]'
                  }`}
                >
                  {item.route === 'home' && <Home className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Admin Panel Link */}
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className={`ml-2 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentRoute === 'admin'
                  ? 'bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] border-transparent font-semibold'
                  : 'border-[#D4AF37]/40 text-[#F5D77A] hover:border-[#F5D77A] hover:bg-[#19160E]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </nav>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#D4AF37]/25 bg-[#0A0A0D]">
            <div className="px-4 py-4 space-y-4">
              <form
                onSubmit={handleSearchSubmit}
                className="md:hidden flex items-center h-10 rounded-full bg-white overflow-hidden"
              >
                <Search className="w-4 h-4 text-[#7A7A7A] ml-3.5 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search for products..."
                  className="flex-1 h-full px-2.5 text-sm text-[#1A1A1A] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-full w-12 bg-[#E5A924] text-[#0B0A07] inline-flex items-center justify-center shrink-0"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              <nav className="grid grid-cols-1 divide-y divide-[#D4AF37]/10">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNavClick(item.route)}
                    className={`py-2.5 text-left text-sm font-medium cursor-pointer ${
                      currentRoute === item.route ? 'text-[#F5D77A]' : 'text-[#F5F2EB]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className={`py-2.5 text-left text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${
                    currentRoute === 'admin' ? 'text-[#F5D77A]' : 'text-[#E5C76B]'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  Admin Panel (Manage Products & Photos)
                </button>
              </nav>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
