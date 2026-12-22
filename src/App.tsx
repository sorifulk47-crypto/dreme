/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from './data/catalog';
import { AdminPanelView } from './components/AdminPanelView';
import { CartDrawer } from './components/CartDrawer';
import { CategoriesSection } from './components/CategoriesSection';
import { CheckoutView } from './components/CheckoutView';
import { DeliveryDetailsModal } from './components/DeliveryDetailsModal';
import { FeaturedProducts } from './components/FeaturedProducts';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { InfoPages } from './components/InfoPages';
import { InlineOrderFlow } from './components/InlineOrderFlow';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { ProductDetailView } from './components/ProductDetailView';
import { TrackOrderModal } from './components/TrackOrderModal';
import { applyPageSeo } from './utils/seo';
import type {
  CartItem,
  Category,
  CustomerAddress,
  OrderSnapshot,
  PageRoute,
  Product,
} from './types';

const STORAGE_KEYS = {
  products: 'dreamshop_products_v2',
  categories: 'dreamshop_categories_v2',
  cart: 'dreamshop_cart_v3',
  address: 'dreamshop_address_v2',
};

const EMPTY_ADDRESS: CustomerAddress = {
  fullName: '',
  mobile: '',
  houseNo: '',
  streetVillage: '',
  areaLocality: '',
  city: '',
  state: '',
  pinCode: '',
};

const STATIC_ROUTE_PATHS: Record<Exclude<PageRoute, 'product'>, string> = {
  home: '/',
  categories: '/categories',
  'best-sellers': '/best-sellers',
  'new-arrivals': '/new-arrivals',
  offers: '/offers',
  checkout: '/checkout',
  'order-confirmation': '/order-confirmation',
  admin: '/admin',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  shipping: '/shipping',
  returns: '/returns',
};

function parseLocation(pathname: string): {
  route: PageRoute;
  productSlug: string | null;
  categoryId: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';

  const productMatch = clean.match(/^\/product\/([^/]+)$/i);
  if (productMatch) {
    return {
      route: 'product',
      productSlug: decodeURIComponent(productMatch[1]).toLowerCase(),
      categoryId: null,
    };
  }

  const categoryMatch = clean.match(/^\/categories\/([^/]+)$/i);
  if (categoryMatch) {
    return {
      route: 'categories',
      productSlug: null,
      categoryId: decodeURIComponent(categoryMatch[1]),
    };
  }

  const matchedEntry = (
    Object.entries(STATIC_ROUTE_PATHS) as [Exclude<PageRoute, 'product'>, string][]
  ).find(([, path]) => path === clean.toLowerCase());

  if (matchedEntry) {
    return { route: matchedEntry[0], productSlug: null, categoryId: null };
  }

  return { route: 'home', productSlug: null, categoryId: null };
}

function buildPath(route: PageRoute, productSlug?: string | null, categoryId?: string | null): string {
  if (route === 'product' && productSlug) {
    return `/product/${encodeURIComponent(productSlug)}`;
  }
  if (route === 'categories' && categoryId) {
    return `/categories/${encodeURIComponent(categoryId)}`;
  }
  return STATIC_ROUTE_PATHS[route === 'product' ? 'home' : route];
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function upgradeImageUrl(url?: string): string | undefined {
  const map: Record<string, string> = {
    '/images/prod-magic-book.jpg': '/images/prod-magic-book-hd.jpg',
    '/images/hero-magic-book-scene.jpg': '/images/hero-magic-book-scene-hd.jpg',
    '/images/prod-premium-attar.jpg': '/images/prod-premium-attar-hd.jpg',
    '/images/prod-kitchen-blender.jpg': '/images/prod-kitchen-blender-hd.jpg',
    '/images/prod-wireless-earbuds.jpg': '/images/prod-wireless-earbuds-hd.jpg',
    '/images/cat-perfume.jpg': '/images/cat-perfume-hd.jpg',
    '/images/cat-appliances.jpg': '/images/cat-appliances-hd.jpg',
    '/images/cat-books.jpg': '/images/cat-books-hd.jpg',
    '/images/cat-electronics.jpg': '/images/cat-electronics-hd.jpg',
    '/images/cat-fashion.jpg': '/images/cat-fashion-hd.jpg',
    '/images/cat-kitchen.jpg': '/images/cat-kitchen-hd.jpg',
    '/images/cat-gifts.jpg': '/images/cat-gifts-hd.jpg',
  };
  return url ? map[url] ?? url : url;
}

export default function App() {
  const initialLocation = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseLocation(window.location.pathname)
        : { route: 'home' as PageRoute, productSlug: null, categoryId: null },
    [],
  );

  const [route, setRoute] = useState<PageRoute>(initialLocation.route);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialLocation.categoryId,
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(
    initialLocation.productSlug,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderSnapshot | null>(null);

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = readStorage<Product[]>(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
    if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_PRODUCTS;
    return saved.map((item) => {
      const defaults = DEFAULT_PRODUCTS.find((d) => d.id === item.id);
      return {
        ...item,
        imageUrl: upgradeImageUrl(item.imageUrl) ?? item.imageUrl,
        heroImageUrl: upgradeImageUrl(item.heroImageUrl),
        specifications: item.specifications ?? defaults?.specifications,
        usageGuide: item.usageGuide ?? defaults?.usageGuide,
      };
    });
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = readStorage<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
    if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_CATEGORIES;
    return saved.map((cat) => ({
      ...cat,
      imageUrl: upgradeImageUrl(cat.imageUrl),
    }));
  });

  // Always start with an honest empty cart (0 items — no fake badge count!)
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = readStorage<CartItem[] | null>(STORAGE_KEYS.cart, null);
    return Array.isArray(saved) ? saved : [];
  });

  const [savedAddress, setSavedAddress] = useState<CustomerAddress>(() =>
    readStorage<CustomerAddress>(STORAGE_KEYS.address, EMPTY_ADDRESS),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // Ignore quota errors
    }
  }, [categories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.address, JSON.stringify(savedAddress));
    } catch {
      // Ignore quota errors
    }
  }, [savedAddress]);

  // Browser back/forward navigation support
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocation(window.location.pathname);
      setRoute(parsed.route);
      setActiveProductSlug(parsed.productSlug);
      setSelectedCategoryId(parsed.categoryId);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const activeProducts = useMemo(
    () =>
      products
        .filter((p) => p.status === 'active')
        .sort((a, b) => a.position - b.position),
    [products],
  );

  const heroProduct = useMemo(
    () =>
      activeProducts.find((p) => p.isHero) ??
      activeProducts[0] ??
      DEFAULT_PRODUCTS[0],
    [activeProducts],
  );

  const activeProduct = useMemo(() => {
    if (!activeProductSlug) return null;
    const normalized = activeProductSlug.toLowerCase();
    return (
      activeProducts.find(
        (p) => p.slug.toLowerCase() === normalized || p.id.toLowerCase() === normalized,
      ) ?? null
    );
  }, [activeProducts, activeProductSlug]);

  // Keep page <title>, OpenGraph, Twitter cards, canonical URL, and Product JSON-LD in sync
  useEffect(() => {
    applyPageSeo({
      route,
      product: route === 'product' ? activeProduct : null,
    });
  }, [route, activeProduct]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const pushRoute = (
    nextRoute: PageRoute,
    opts?: { productSlug?: string | null; categoryId?: string | null },
  ) => {
    const nextPath = buildPath(nextRoute, opts?.productSlug, opts?.categoryId);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    if (opts?.productSlug !== undefined) setActiveProductSlug(opts.productSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: PageRoute, categoryId?: string) => {
    let nextCategoryId: string | null = selectedCategoryId;
    if (categoryId !== undefined) {
      nextCategoryId = categoryId || null;
      setSelectedCategoryId(nextCategoryId);
    } else if (nextRoute === 'home') {
      nextCategoryId = null;
      setSelectedCategoryId(null);
      setSearchQuery('');
    }
    pushRoute(nextRoute, {
      productSlug: null,
      categoryId: nextRoute === 'categories' ? nextCategoryId : null,
    });
  };

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenProduct = (productId: string) => {
    const found =
      activeProducts.find((p) => p.id === productId) ??
      products.find((p) => p.id === productId);
    const slug = found?.slug || productId;
    pushRoute('product', { productSlug: slug });
  };

  const handleAddToCart = (productId: string, quantity = 1, openDrawer = false) => {
    const product = activeProducts.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item,
        );
      }
      return [...prev, { productId, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`${product.name} added to cart`);
    if (openDrawer) setCartOpen(true);
  };

  const handleOrderNow = (productId: string, quantity = 1) => {
    handleAddToCart(productId, quantity, false);
    setCartOpen(false);
    pushRoute('checkout', { productSlug: null });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    const product = activeProducts.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (!existing && delta > 0) {
        return [{ productId, quantity: Math.min(product.stock, 1 + delta) }];
      }
      return prev.map((item) => {
        if (item.productId !== productId) return item;
        const nextQty = Math.max(1, Math.min(product.stock, item.quantity + delta));
        return { ...item, quantity: nextQty };
      });
    });
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Admin CRUD handlers (persisted in LocalStorage — accessible via /admin only)
  const handleSaveProduct = (updated: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      let next = exists
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [...prev, updated];

      if (updated.isHero) {
        next = next.map((p) =>
          p.id === updated.id ? p : { ...p, isHero: false },
        );
      }
      return next;
    });
    showToast(`Saved "${updated.name}"`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast('Product deleted');
  };

  const handleAddCategory = (name: string) => {
    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (categories.some((c) => c.id === id)) return;
    setCategories((prev) => [
      ...prev,
      { id, name, description: `${name} collection`, iconKey: 'gifts' },
    ]);
  };

  const handleResetDefaults = () => {
    setProducts(DEFAULT_PRODUCTS);
    setCategories(DEFAULT_CATEGORIES);
    setCart([]);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeProducts.filter((product) => {
      if (selectedCategoryId && product.categoryId !== selectedCategoryId) {
        return false;
      }
      if (route === 'best-sellers' && !product.isBestSeller) return false;
      if (route === 'new-arrivals' && !product.isNewArrival) return false;
      if (route === 'offers' && !(product.mrp && product.mrp > product.price)) return false;
      if (q) {
        return (
          product.name.toLowerCase().includes(q) ||
          product.categoryName.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeProducts, route, selectedCategoryId, searchQuery]);

  const isInfoPage =
    route === 'about' ||
    route === 'contact' ||
    route === 'privacy' ||
    route === 'terms' ||
    route === 'shipping' ||
    route === 'returns';

  const sectionTitleMap = {
    home: 'Our Featured Products',
    categories: 'All Products',
    'best-sellers': 'Best Sellers',
    'new-arrivals': 'New Arrivals',
    offers: 'Special Offers',
  } as const;

  return (
    <div className="min-h-screen flex flex-col bg-[#070709] text-[#F5F2EB]">
      <Header
        currentRoute={route}
        cartCount={cartCount}
        searchQuery={searchQuery}
        products={products}
        categories={categories}
        onSearchChange={setSearchQuery}
        onNavigate={handleNavigate}
        onOpenProduct={handleOpenProduct}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenTrackOrder={() => setTrackOrderOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <>
            <HeroBanner
              product={heroProduct}
              onOrderNow={(id) => handleOrderNow(id, 1)}
              onViewDetails={handleOpenProduct}
            />

            <CategoriesSection
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
            />

            <FeaturedProducts
              title={sectionTitleMap.home}
              products={filteredProducts}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              searchQuery={searchQuery}
              showSpecialOffer
              onSelectCategory={setSelectedCategoryId}
              onClearSearch={() => setSearchQuery('')}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(id) => handleAddToCart(id, 1, true)}
              onSpecialOfferClick={() => handleNavigate('offers')}
            />

            {/* Exact 3-Card Interactive Cart -> Delivery Details -> WhatsApp Order Status Flow */}
            <InlineOrderFlow
              products={products}
              cart={cart}
              savedAddress={savedAddress}
              lastOrder={lastOrder}
              onAddProduct={(id) => handleAddToCart(id, 1, false)}
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveCartItem}
              onSaveAddress={setSavedAddress}
              onOrderReady={(snapshot) => {
                setLastOrder(snapshot);
                showToast('Opening WhatsApp with your order summary');
              }}
              onClearCartAndContinue={() => {
                setLastOrder(null);
                setCart([]);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenFullCheckout={() => {
                pushRoute('checkout', { productSlug: null });
              }}
            />
          </>
        )}

        {(route === 'categories' ||
          route === 'best-sellers' ||
          route === 'new-arrivals' ||
          route === 'offers') && (
          <>
            {route === 'categories' && (
              <CategoriesSection
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={handleSelectCategory}
              />
            )}
            <FeaturedProducts
              title={sectionTitleMap[route]}
              products={filteredProducts}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              searchQuery={searchQuery}
              showSpecialOffer={route === 'offers'}
              onSelectCategory={setSelectedCategoryId}
              onClearSearch={() => setSearchQuery('')}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(id) => handleAddToCart(id, 1, true)}
              onSpecialOfferClick={() => handleOpenProduct(heroProduct.id)}
            />
          </>
        )}

        {route === 'product' &&
          (activeProduct ? (
            <ProductDetailView
              product={activeProduct}
              onBack={() => handleNavigate('home')}
              onAddToCart={(id, qty) => handleAddToCart(id, qty, true)}
              onBuyNow={handleOrderNow}
              onShareToast={showToast}
            />
          ) : (
            <section className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
              <h1 className="font-serif text-3xl text-[#F5E6B3]">Product Not Found</h1>
              <p className="text-sm text-[#A9A295]">
                This product link may be outdated or no longer available. Browse our active products on the homepage.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dream Shop
              </button>
            </section>
          ))}

        {route === 'checkout' && (
          <CheckoutView
            items={cart}
            products={products}
            savedAddress={savedAddress}
            onBack={() => handleNavigate('home')}
            onUpdateQuantity={handleUpdateCartQuantity}
            onSaveAddress={setSavedAddress}
            onOrderReady={(snapshot) => {
              setLastOrder(snapshot);
              pushRoute('order-confirmation', { productSlug: null });
            }}
          />
        )}

        {route === 'order-confirmation' && lastOrder && (
          <OrderConfirmationView
            snapshot={lastOrder}
            onContinueShopping={() => {
              setCart([]);
              handleNavigate('home');
            }}
            onEditOrder={() => pushRoute('checkout', { productSlug: null })}
          />
        )}

        {route === 'admin' && (
          <AdminPanelView
            products={products}
            categories={categories}
            onBack={() => handleNavigate('home')}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddCategory={handleAddCategory}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {isInfoPage && (
          <InfoPages
            route={route}
            onBack={() => handleNavigate('home')}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer categories={categories} onNavigate={handleNavigate} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        savedAddress={savedAddress}
        onSaveAddress={setSavedAddress}
        onOrderReady={(snapshot) => {
          setLastOrder(snapshot);
          showToast('Opening WhatsApp with your order');
        }}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onOpenProduct={handleOpenProduct}
        onOpenFullCheckout={() => {
          setCartOpen(false);
          pushRoute('checkout', { productSlug: null });
        }}
      />

      <DeliveryDetailsModal
        open={accountOpen}
        savedAddress={savedAddress}
        onSave={(addr) => {
          setSavedAddress(addr);
          showToast('Delivery details saved');
        }}
        onClear={() => {
          setSavedAddress(EMPTY_ADDRESS);
          showToast('Saved delivery details cleared');
        }}
        onClose={() => setAccountOpen(false)}
      />

      <TrackOrderModal
        open={trackOrderOpen}
        lastOrder={lastOrder}
        onClose={() => setTrackOrderOpen(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#16140F] border border-[#D4AF37]/50 text-xs font-medium text-[#F5E6B3] shadow-xl shadow-black/70"
        >
          <Check className="w-4 h-4 text-[#F2B933]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
