// Cloudflare Worker entry for Dream Shop
// Injects per-product OpenGraph/Twitter meta tags server-side for WhatsApp & Facebook link previews
// on /product/:slug routes while serving all other routes directly from Static Assets.

const PRODUCT_META = {
  'magic-book-for-kids': {
    name: 'Magic Book for Kids',
    price: 449,
    description:
      'Reusable 4-book Magic Practice Copybook set (Alphabet, Numbers, Drawing & Words) with magic fading-ink pen, grip, and refills. Cash on Delivery across India.',
    image: '/images/prod-magic-book-hd.jpg',
  },
  'premium-attar': {
    name: 'Premium Attar',
    price: 999,
    description:
      'Long-lasting alcohol-free concentrated luxury attar in an elegant glass bottle. Ideal for daily wear, festive occasions, and gifting. Cash on Delivery across India.',
    image: '/images/prod-premium-attar-hd.jpg',
  },
  'kitchen-blender': {
    name: 'Kitchen Blender',
    price: 1799,
    description:
      'Compact countertop kitchen blender with sturdy dial control and clear graduated glass jar for smoothies, shakes, and everyday prep. Cash on Delivery across India.',
    image: '/images/prod-kitchen-blender-hd.jpg',
  },
  'wireless-earbuds': {
    name: 'Wireless Earbuds',
    price: 1299,
    description:
      'Sleek true wireless earbuds with compact charging case for crisp calls, music, and everyday travel comfort. Cash on Delivery across India.',
    image: '/images/prod-wireless-earbuds-hd.jpg',
  },
};

class MetaAttrRewriter {
  constructor(value) {
    this.value = value;
  }
  element(element) {
    element.setAttribute('content', this.value);
  }
}

class TextRewriter {
  constructor(value) {
    this.value = value;
  }
  element(element) {
    element.setInnerContent(this.value);
  }
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const match = url.pathname.match(/^\/product\/([^/?#]+)\/?$/i);

      if (!match) {
        return env.ASSETS.fetch(request);
      }

      const slug = decodeURIComponent(match[1]).toLowerCase();
      const indexReq = new Request(new URL('/index.html', url.origin).toString(), {
        method: 'GET',
      });
      const response = await env.ASSETS.fetch(indexReq);

      const product = PRODUCT_META[slug];
      if (!product) {
        return new Response(response.body, {
          status: 200,
          headers: response.headers,
        });
      }

      const title = `${product.name} — ₹${product.price.toLocaleString('en-IN')} | Dream Shop`;
      const description = product.description;
      const imageUrl = `${url.origin}${product.image}`;
      const pageUrl = `${url.origin}/product/${encodeURIComponent(slug)}`;

      const rewritten = new HTMLRewriter()
        .on('title', new TextRewriter(title))
        .on('meta[name="description"]', new MetaAttrRewriter(description))
        .on('meta[property="og:title"]', new MetaAttrRewriter(title))
        .on('meta[property="og:description"]', new MetaAttrRewriter(description))
        .on('meta[property="og:image"]', new MetaAttrRewriter(imageUrl))
        .on('meta[property="og:type"]', new MetaAttrRewriter('product'))
        .on('meta[name="twitter:title"]', new MetaAttrRewriter(title))
        .on('meta[name="twitter:description"]', new MetaAttrRewriter(description))
        .on('meta[name="twitter:image"]', new MetaAttrRewriter(imageUrl))
        .on('head', {
          element(el) {
            const safeUrl = pageUrl.replace(/"/g, '&quot;');
            el.append(`<meta property="og:url" content="${safeUrl}" />`, { html: true });
            el.append(`<link rel="canonical" href="${safeUrl}" />`, { html: true });
          },
        })
        .transform(response);

      const headers = new Headers(rewritten.headers);
      headers.set('content-type', 'text/html; charset=utf-8');
      return new Response(rewritten.body, {
        status: 200,
        headers,
      });
    } catch {
      return env.ASSETS.fetch(request);
    }
  },
};
