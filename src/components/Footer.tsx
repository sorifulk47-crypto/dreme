import { MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { Category, PageRoute } from '../types';
import { buildDirectWhatsAppUrl } from '../utils/format';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  categories: Category[];
  onNavigate: (route: PageRoute, categoryId?: string) => void;
}

export function Footer({ categories, onNavigate }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-[#D4AF37]/25 bg-[#0A0A0D]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer"
            >
              <BrandLogo compact />
            </button>
            <p className="text-sm text-[#A9A295] leading-relaxed max-w-xs">
              {STORE_CONFIG.tagline}. Shop smart, live better with Cash on Delivery and direct WhatsApp support across India.
            </p>
            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5D77A] hover:text-[#FFE082] tabular-nums"
            >
              <MessageCircle className="w-4 h-4 text-[#22C55E]" />
              WhatsApp: {STORE_CONFIG.whatsappDisplay}
            </a>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] mb-4">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-[#BDB6A8]">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('categories', category.id)}
                    className="hover:text-[#F5E6B3] transition-colors cursor-pointer"
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#BDB6A8]">
              {(
                [
                  ['home', 'Home'],
                  ['best-sellers', 'Best Sellers'],
                  ['new-arrivals', 'New Arrivals'],
                  ['offers', 'Offers'],
                  ['about', 'About Us'],
                  ['contact', 'Contact / WhatsApp Support'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-[#F5E6B3] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] mb-4">
              Policies
            </h3>
            <ul className="space-y-2 text-sm text-[#BDB6A8]">
              {(
                [
                  ['shipping', 'Shipping Policy'],
                  ['returns', 'Refund / Return Policy'],
                  ['privacy', 'Privacy Policy'],
                  ['terms', 'Terms & Conditions'],
                  ['contact', 'Contact / WhatsApp Support'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-[#F5E6B3] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#D4AF37]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8C8579]">
          <p>© {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.</p>
          <p>Cash on Delivery · Orders confirmed via WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
