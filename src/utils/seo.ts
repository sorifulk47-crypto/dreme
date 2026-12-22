import { STORE_CONFIG } from '../data/catalog';
import type { PageRoute, Product } from '../types';
import { formatINR } from './format';

export function buildAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${window.location.origin}/images/hero-magic-book-scene-hd.jpg`;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${window.location.origin}${normalized}`;
}

export function getProductShareUrl(slug: string): string {
  return `${window.location.origin}/product/${encodeURIComponent(slug)}`;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function upsertJsonLd(data: Record<string, unknown> | null): void {
  const id = 'dreamshop-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!data) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applyPageSeo(params: {
  route: PageRoute;
  product?: Product | null;
}): void {
  const { route, product } = params;
  const origin = window.location.origin;

  if (route === 'admin') {
    document.title = `Admin Panel — ${STORE_CONFIG.name}`;
    upsertMeta('name', 'robots', 'noindex, nofollow');
    upsertJsonLd(null);
    return;
  }

  upsertMeta('name', 'robots', 'index, follow');

  if (route === 'product' && product) {
    const title = `${product.name} — ${formatINR(product.price)} | ${STORE_CONFIG.name}`;
    const rawDesc = product.description.replace(/\s+/g, ' ').trim();
    const description =
      rawDesc.length > 155 ? `${rawDesc.slice(0, 152)}...` : rawDesc;
    const imageUrl = buildAbsoluteUrl(product.imageUrl);
    const pageUrl = getProductShareUrl(product.slug);

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', 'product');
    upsertMeta('property', 'og:site_name', STORE_CONFIG.name);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:url', pageUrl);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertCanonical(pageUrl);

    upsertJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: [imageUrl],
      sku: product.id,
      brand: {
        '@type': 'Brand',
        name: STORE_CONFIG.name,
      },
      offers: {
        '@type': 'Offer',
        url: pageUrl,
        priceCurrency: 'INR',
        price: product.price,
        availability:
          product.stock > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    });
    return;
  }

  const titles: Record<string, string> = {
    home: `${STORE_CONFIG.name} — ${STORE_CONFIG.tagline}`,
    categories: `All Categories — ${STORE_CONFIG.name}`,
    'best-sellers': `Best Sellers — ${STORE_CONFIG.name}`,
    'new-arrivals': `New Arrivals — ${STORE_CONFIG.name}`,
    offers: `Special Offers — ${STORE_CONFIG.name}`,
    checkout: `Checkout (Cash on Delivery) — ${STORE_CONFIG.name}`,
    'order-confirmation': `Order Status — ${STORE_CONFIG.name}`,
    about: `About Us — ${STORE_CONFIG.name}`,
    contact: `Contact & WhatsApp Support — ${STORE_CONFIG.name}`,
    privacy: `Privacy Policy — ${STORE_CONFIG.name}`,
    terms: `Terms & Conditions — ${STORE_CONFIG.name}`,
    shipping: `Shipping Policy — ${STORE_CONFIG.name}`,
    returns: `Refund & Return Policy — ${STORE_CONFIG.name}`,
  };

  const defaultDesc = `${STORE_CONFIG.tagline}. Shop curated essentials including Magic Book for Kids (₹449) with Cash on Delivery and fast WhatsApp ordering across India.`;
  const pageTitle = titles[route] ?? titles.home;
  const pageUrl = `${origin}${window.location.pathname}`;
  const defaultImage = buildAbsoluteUrl('/images/hero-magic-book-scene-hd.jpg');

  document.title = pageTitle;
  upsertMeta('name', 'description', defaultDesc);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', STORE_CONFIG.name);
  upsertMeta('property', 'og:title', pageTitle);
  upsertMeta('property', 'og:description', defaultDesc);
  upsertMeta('property', 'og:image', defaultImage);
  upsertMeta('property', 'og:url', pageUrl);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', pageTitle);
  upsertMeta('name', 'twitter:description', defaultDesc);
  upsertMeta('name', 'twitter:image', defaultImage);
  upsertCanonical(pageUrl);
  upsertJsonLd(null);
}
