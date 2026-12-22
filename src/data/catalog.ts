import type { Category, Product } from '../types';

/**
 * Dream Shop Storefront Configuration
 */
export const STORE_CONFIG = {
  name: 'Dream Shop',
  tagline: 'Everything You Love, One Place',
  currencySymbol: '₹',
  whatsappNumberRaw: '9325451295',
  whatsappNumberFull: '919325451295',
  whatsappDisplay: '+91 9325451295',
  supportEmail: 'support@dreamshop.in',
  freeShippingText: 'Free Shipping on Orders Above ₹999',
  freeShippingThreshold: 999,
  announcementCenter: 'Shop Smart, Live Better',
  shippingFee: 0,
  deliveryEstimate: '4–7 business days across India',
  dispatchTime: 'Dispatched within 24–48 hours after order confirmation on WhatsApp',
  specialOfferGiftImage: '/images/offer-gift-box-hd.jpg',
};

/**
 * Default Editable Categories (with images cropped from the approved Dream Shop design)
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'perfume-attar',
    name: 'Perfume & Attar',
    description: 'Signature fragrances and traditional attars',
    imageUrl: '/images/cat-perfume-hd.jpg',
    iconKey: 'perfume',
  },
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    description: 'Practical appliances for everyday comfort',
    imageUrl: '/images/cat-appliances-hd.jpg',
    iconKey: 'appliances',
  },
  {
    id: 'books',
    name: 'Books',
    description: 'Learning essentials and activity books',
    imageUrl: '/images/cat-books-hd.jpg',
    iconKey: 'books',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Thoughtful gadgets and daily accessories',
    imageUrl: '/images/cat-electronics-hd.jpg',
    iconKey: 'electronics',
  },
  {
    id: 'fashion-accessories',
    name: 'Fashion & Accessories',
    description: 'Curated apparel and finishing touches',
    imageUrl: '/images/cat-fashion-hd.jpg',
    iconKey: 'fashion',
  },
  {
    id: 'home-kitchen',
    name: 'Home & Kitchen',
    description: 'Clean utilities and refined homeware',
    imageUrl: '/images/cat-kitchen-hd.jpg',
    iconKey: 'kitchen',
  },
  {
    id: 'gifts-more',
    name: 'Gifts & More',
    description: 'Memorable finds for every occasion',
    imageUrl: '/images/cat-gifts-hd.jpg',
    iconKey: 'gifts',
  },
];

/**
 * Default Products matching the approved Dream Shop design.
 * All products are editable from the Admin panel and saved in LocalStorage.
 */
export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'magic-book-for-kids',
    slug: 'magic-book-for-kids',
    name: 'Magic Book for Kids',
    price: 449,
    mrp: 799,
    categoryId: 'books',
    categoryName: 'Books',
    status: 'active',
    position: 1,
    stock: 25,
    tagline: 'Write • Erase • Practice Again!',
    description:
      'Reusable Magic Practice Book for Kids. Helps children practise letters, numbers, drawing and handwriting. Includes 4 books (English & Hindi), a reusable magic writing pen, and refills.',
    highlights: [
      'Reusable Practice Book',
      '4 Books Set (English & Hindi)',
      'With Magic Pen & Refills',
    ],
    imageUrl: '/images/prod-magic-book-hd.jpg',
    heroImageUrl: '/images/hero-magic-book-scene-hd.jpg',
    isHero: true,
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
    offerNote: '44% OFF — Cash on Delivery Available',
    deliveryInfo: {
      shipping: 'Free Shipping across India',
      payment: 'Cash on Delivery (COD) only',
      dispatch: 'Dispatched within 24–48 hours after confirmation on WhatsApp',
      support: `WhatsApp assistance: ${STORE_CONFIG.whatsappDisplay}`,
    },
  },
  {
    id: 'premium-attar',
    slug: 'premium-attar',
    name: 'Premium Attar',
    price: 999,
    mrp: 1499,
    categoryId: 'perfume-attar',
    categoryName: 'Perfume & Attar',
    status: 'active',
    position: 2,
    stock: 18,
    tagline: 'Long-Lasting Signature Fragrance',
    description:
      'Rich, alcohol-free luxury attar presented in an elegant glass bottle. Ideal for daily wear, festive occasions, and gifting.',
    highlights: [
      'Long-lasting concentrated oil',
      'Elegant glass bottle',
      'Ideal for gifting',
    ],
    imageUrl: '/images/prod-premium-attar-hd.jpg',
    isBestSeller: true,
    isFeatured: true,
    offerNote: '33% OFF',
    deliveryInfo: {
      shipping: 'Free Shipping on orders above ₹999',
      payment: 'Cash on Delivery (COD) only',
      dispatch: 'Dispatched within 24–48 hours after confirmation on WhatsApp',
      support: `WhatsApp assistance: ${STORE_CONFIG.whatsappDisplay}`,
    },
  },
  {
    id: 'kitchen-blender',
    slug: 'kitchen-blender',
    name: 'Kitchen Blender',
    price: 1799,
    mrp: 2499,
    categoryId: 'home-appliances',
    categoryName: 'Home Appliances',
    status: 'active',
    position: 3,
    stock: 12,
    tagline: 'Smooth Blending Every Day',
    description:
      'Compact countertop kitchen blender built for smoothies, shakes, and everyday meal prep with a clean stainless-style finish.',
    highlights: [
      'Multi-purpose blending jar',
      'Sturdy base with dial control',
      'Easy to clean design',
    ],
    imageUrl: '/images/prod-kitchen-blender-hd.jpg',
    isNewArrival: true,
    isFeatured: true,
    offerNote: '28% OFF',
    deliveryInfo: {
      shipping: 'Free Shipping on orders above ₹999',
      payment: 'Cash on Delivery (COD) only',
      dispatch: 'Dispatched within 24–48 hours after confirmation on WhatsApp',
      support: `WhatsApp assistance: ${STORE_CONFIG.whatsappDisplay}`,
    },
  },
  {
    id: 'wireless-earbuds',
    slug: 'wireless-earbuds',
    name: 'Wireless Earbuds',
    price: 1299,
    mrp: 1999,
    categoryId: 'electronics',
    categoryName: 'Electronics',
    status: 'active',
    position: 4,
    stock: 20,
    tagline: 'Crisp Sound & Charging Case',
    description:
      'Sleek wireless earbuds with a compact charging case for everyday calls, music, and travel convenience.',
    highlights: [
      'Compact charging case',
      'Comfortable in-ear fit',
      'Everyday wireless audio',
    ],
    imageUrl: '/images/prod-wireless-earbuds-hd.jpg',
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
    offerNote: '35% OFF',
    deliveryInfo: {
      shipping: 'Free Shipping on orders above ₹999',
      payment: 'Cash on Delivery (COD) only',
      dispatch: 'Dispatched within 24–48 hours after confirmation on WhatsApp',
      support: `WhatsApp assistance: ${STORE_CONFIG.whatsappDisplay}`,
    },
  },
];

export const INDIAN_STATES: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const CATEGORIES = DEFAULT_CATEGORIES;
export const PRODUCTS = DEFAULT_PRODUCTS;
export const ACTIVE_PRODUCTS = DEFAULT_PRODUCTS.filter((p) => p.status === 'active');
export const PRIMARY_PRODUCT = DEFAULT_PRODUCTS[0];
