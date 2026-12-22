import { useState } from 'react';
import { ArrowLeft, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { PageRoute } from '../types';
import { buildDirectWhatsAppUrl, buildWhatsAppUrl } from '../utils/format';

interface InfoPagesProps {
  route: Extract<
    PageRoute,
    'about' | 'contact' | 'privacy' | 'terms' | 'shipping' | 'returns'
  >;
  onBack: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function InfoPages({ route, onBack, onNavigate }: InfoPagesProps) {
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMessage.trim()) {
      setContactError('Please enter your name and message before opening WhatsApp.');
      return;
    }
    setContactError(null);

    const text = [
      `Hello ${STORE_CONFIG.name}, I have a message:`,
      `Name: ${contactName.trim()}`,
      contactPhone.trim() ? `Phone: ${contactPhone.trim()}` : '',
      `Message: ${contactMessage.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    const link = document.createElement('a');
    link.href = buildWhatsAppUrl(text);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#E5C76B] hover:text-[#F5E6B3] mb-8 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      {route === 'about' && (
        <article className="space-y-8">
          <header>
            <p className="text-xs tracking-[0.14em] text-[#D4AF37] font-medium mb-2">
              About Dream Shop
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
              Everything You Love, One Place.
            </h1>
          </header>

          <div className="h-px w-full gold-divider" />

          <div className="space-y-5 text-[15px] text-[#D8D2C6] leading-relaxed">
            <p>
              Dream Shop is a dedicated single-owner online store built to bring thoughtful, practical, and gift-worthy products together in a calm, trustworthy shopping experience.
            </p>
            <p>
              We start with carefully selected essentials — beginning with the reusable <strong className="text-[#F5E6B3]">Magic Book for Kids (₹449)</strong> — and expand our catalog gradually across Books, Perfume &amp; Attar, Home Appliances, Electronics, Fashion &amp; Accessories, Home &amp; Kitchen, and Gifts &amp; More.
            </p>
            <p>
              To keep ordering transparent and personal, every order is placed directly with us via WhatsApp using <strong className="text-[#F5E6B3]">Cash on Delivery</strong>. You never have to enter card details online, and you always speak directly with Dream Shop for confirmation and updates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#D4AF37]/15">
            <div>
              <h2 className="font-serif text-lg text-[#F5E6B3]">Curated Single Store</h2>
              <p className="mt-1.5 text-sm text-[#A9A295] leading-relaxed">
                Direct from Dream Shop with honest descriptions and real pricing in INR.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-lg text-[#F5E6B3]">Cash on Delivery</h2>
              <p className="mt-1.5 text-sm text-[#A9A295] leading-relaxed">
                Pay conveniently in cash when your order arrives at your doorstep.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-lg text-[#F5E6B3]">Personal Support</h2>
              <p className="mt-1.5 text-sm text-[#A9A295] leading-relaxed">
                Fast order confirmation and delivery assistance directly on WhatsApp.
              </p>
            </div>
          </div>
        </article>
      )}

      {route === 'contact' && (
        <div className="space-y-8">
          <header>
            <p className="text-xs tracking-[0.14em] text-[#D4AF37] font-medium mb-2">
              Get in Touch
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
              Contact / WhatsApp Support
            </h1>
            <p className="mt-2 text-sm text-[#A9A295] max-w-2xl">
              Have a question about an order, product availability, or delivery? Message us directly on WhatsApp for the fastest response.
            </p>
          </header>

          <div className="h-px w-full gold-divider" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-5">
              <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#A9A295]">WhatsApp Support</p>
                    <a
                      href={buildDirectWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#F5E6B3] hover:underline tabular-nums"
                    >
                      {STORE_CONFIG.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#A9A295]">Phone</p>
                    <p className="text-sm font-medium text-[#F5F2EB] tabular-nums">
                      {STORE_CONFIG.whatsappDisplay}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#A9A295]">Email</p>
                    <a
                      href={`mailto:${STORE_CONFIG.supportEmail}`}
                      className="text-sm font-medium text-[#F5F2EB] hover:text-[#F5E6B3]"
                    >
                      {STORE_CONFIG.supportEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#A9A295]">Shipping Coverage</p>
                    <p className="text-sm text-[#D8D2C6]">Pan-India Cash on Delivery</p>
                  </div>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="md:col-span-7 rounded-xl bg-[#101014] border border-[#D4AF37]/20 p-6 sm:p-7 space-y-5"
            >
              <h2 className="font-serif text-xl text-[#F5F2EB]">Send a Message</h2>

              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                  Mobile Number (optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Your 10-digit mobile number"
                  className="w-full h-11 px-3.5 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:border-[#D4AF37] focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can we help you?"
                  className="w-full p-3.5 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:border-[#D4AF37] focus:outline-none resize-none"
                />
              </div>

              {contactError && <p className="text-xs text-[#F2A69B]">{contactError}</p>}

              <button
                type="submit"
                className="gold-button-bg inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md text-xs font-semibold cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Send via WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}

      {route === 'privacy' && (
        <PolicyLayout
          kicker="Legal"
          title="Privacy Policy"
          sections={[
            {
              heading: 'Information You Provide',
              body: 'When you place a Cash on Delivery order request on Dream Shop, you enter your name, mobile number, and full delivery address. This information is used solely to prepare your WhatsApp order message and coordinate delivery.',
            },
            {
              heading: 'Local Browser Storage',
              body: 'Your shopping cart, optional saved delivery address, and any preview product photo you upload locally are stored inside your own browser using localStorage. We do not sell or share your personal information with third parties.',
            },
            {
              heading: 'WhatsApp Communication',
              body: 'When you click "Continue to WhatsApp", your order summary is passed to WhatsApp where you manually review and send it. Messages sent on WhatsApp are subject to WhatsApp’s privacy practices.',
            },
            {
              heading: 'Contact Regarding Privacy',
              body: `For any privacy questions, reach out to Dream Shop on WhatsApp at ${STORE_CONFIG.whatsappDisplay} or email ${STORE_CONFIG.supportEmail}.`,
            },
          ]}
        />
      )}

      {route === 'terms' && (
        <PolicyLayout
          kicker="Legal"
          title="Terms & Conditions"
          sections={[
            {
              heading: 'Order Confirmation',
              body: 'Preparing an order message on Dream Shop does not automatically confirm an order. An order is considered confirmed only after you manually send the WhatsApp message and receive a confirmation reply from Dream Shop.',
            },
            {
              heading: 'Pricing & Currency',
              body: 'All prices are displayed in Indian Rupees (₹). We reserve the right to update product prices, stock availability, and categories at any time before an order is confirmed.',
            },
            {
              heading: 'Payment Terms',
              body: 'Dream Shop currently accepts Cash on Delivery (COD) only. No online payment gateway is active on this storefront.',
            },
            {
              heading: 'Product Information',
              body: 'We strive to keep all product descriptions accurate and aligned with the actual product package. Please message us on WhatsApp if you need any clarification before ordering.',
            },
          ]}
        />
      )}

      {route === 'shipping' && (
        <PolicyLayout
          kicker="Store Policies"
          title="Shipping Policy"
          sections={[
            {
              heading: 'Shipping Charges',
              body: 'Free Shipping is currently included on active orders across India as announced on the storefront.',
            },
            {
              heading: 'Order Dispatch',
              body: STORE_CONFIG.dispatchTime + '.',
            },
            {
              heading: 'Estimated Delivery Time',
              body: `Typical delivery takes ${STORE_CONFIG.deliveryEstimate}, depending on your city, state, and courier serviceability.`,
            },
            {
              heading: 'Address Accuracy',
              body: 'Please verify your house/flat number, street or village, locality, city, state, 6-digit PIN code, and 10-digit mobile number before sending your order on WhatsApp to avoid delivery delays.',
            },
          ]}
        />
      )}

      {route === 'returns' && (
        <PolicyLayout
          kicker="Store Policies"
          title="Refund / Return Policy"
          sections={[
            {
              heading: 'Damaged or Incorrect Items',
              body: 'If you receive a damaged, defective, or incorrect product, please contact Dream Shop on WhatsApp within 48 hours of delivery with clear photos or an unboxing video.',
            },
            {
              heading: 'Eligibility',
              body: 'Items must be unused and returned with their original packaging and accessories (such as pens and refills included in the package) for replacement or refund review.',
            },
            {
              heading: 'Cash on Delivery Refunds',
              body: 'Approved refunds for Cash on Delivery orders are coordinated directly with the customer via WhatsApp once the returned item is verified.',
            },
            {
              heading: 'How to Request Support',
              body: `Message us on WhatsApp at ${STORE_CONFIG.whatsappDisplay} with your name, mobile number, and order details so we can help quickly.`,
            },
          ]}
        />
      )}

      {/* Helpful Policy Navigation Footer */}
      <div className="mt-12 pt-6 border-t border-[#D4AF37]/15 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#A9A295]">
        {(
          [
            ['about', 'About Us'],
            ['contact', 'Contact / WhatsApp Support'],
            ['shipping', 'Shipping Policy'],
            ['returns', 'Refund / Return Policy'],
            ['privacy', 'Privacy Policy'],
            ['terms', 'Terms & Conditions'],
          ] as [PageRoute, string][]
        ).map(([target, label]) => (
          <button
            key={target}
            type="button"
            onClick={() => onNavigate(target)}
            className={`hover:text-[#F5E6B3] transition-colors cursor-pointer ${
              route === target ? 'text-[#E5C76B] underline underline-offset-4' : ''
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

function PolicyLayout({
  kicker,
  title,
  sections,
}: {
  kicker: string;
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <article className="space-y-8">
      <header>
        <p className="text-xs tracking-[0.14em] text-[#D4AF37] font-medium mb-2">
          {kicker}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
          {title}
        </h1>
      </header>

      <div className="h-px w-full gold-divider" />

      <div className="space-y-7">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="font-serif text-xl text-[#F5E6B3]">{section.heading}</h2>
            <p className="text-[15px] text-[#D8D2C6] leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
