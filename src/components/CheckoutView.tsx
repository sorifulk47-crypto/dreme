import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { INDIAN_STATES, STORE_CONFIG } from '../data/catalog';
import type { CartItem, CustomerAddress, OrderSnapshot, Product } from '../types';
import {
  buildFullAddress,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  sanitizeMobile,
  sanitizePinCode,
  validateAddress,
} from '../utils/format';

interface CheckoutViewProps {
  items: CartItem[];
  products: Product[];
  savedAddress: CustomerAddress;
  onBack: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onSaveAddress: (address: CustomerAddress) => void;
  onOrderReady: (snapshot: OrderSnapshot) => void;
}

export function CheckoutView({
  items,
  products,
  savedAddress,
  onBack,
  onUpdateQuantity,
  onSaveAddress,
  onOrderReady,
}: CheckoutViewProps) {
  const [address, setAddress] = useState<CustomerAddress>(savedAddress);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerAddress, string>>>({});

  useEffect(() => {
    setAddress(savedAddress);
  }, [savedAddress]);

  const activeProducts = products.filter((p) => p.status === 'active');
  const firstProduct = activeProducts[0];

  const effectiveItems = (
    items.length > 0 ? items : firstProduct ? [{ productId: firstProduct.id, quantity: 1 }] : []
  )
    .map((item) => {
      const product = activeProducts.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalQuantity = effectiveItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = effectiveItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0,
  );
  const totalAmount = subtotal + STORE_CONFIG.shippingFee;

  const updateField = <K extends keyof CustomerAddress>(
    field: K,
    value: CustomerAddress[K],
  ) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateAddress(address);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      document.getElementById(`checkout-${firstKey}`)?.focus();
      return;
    }

    setErrors({});
    onSaveAddress(address);

    const snapshotItems = effectiveItems.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      price: entry.product.price,
      quantity: entry.quantity,
      lineTotal: entry.product.price * entry.quantity,
    }));

    const deliveryAddressText = buildFullAddress(address);
    const whatsappMessage = buildWhatsAppOrderMessage({
      fullName: address.fullName,
      mobile: address.mobile,
      deliveryAddress: deliveryAddressText,
      items: snapshotItems,
      totalAmount,
    });
    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    const snapshot: OrderSnapshot = {
      items: snapshotItems,
      totalQuantity,
      subtotal,
      shippingFee: STORE_CONFIG.shippingFee,
      totalAmount,
      paymentMethod: 'Cash on Delivery',
      address,
      deliveryAddressText,
      whatsappUrl,
      whatsappMessage,
      createdAt: new Date().toISOString(),
    };

    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onOrderReady(snapshot);
  };

  const inputClass = (hasError: boolean) =>
    `w-full h-11 px-3.5 rounded-md bg-[#121216] border text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:outline-none transition-colors ${
      hasError
        ? 'border-[#E06C5A] focus:border-[#E06C5A]'
        : 'border-[#D4AF37]/25 focus:border-[#D4AF37]'
    }`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#F5D77A] hover:text-[#FFE082] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="mb-9">
        <p className="text-xs tracking-[0.14em] text-[#D4AF37] font-medium mb-2">
          Cash on Delivery Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
          Delivery Details
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        <div className="lg:col-span-7 rounded-xl bg-[#101014] border border-[#D4AF37]/25 p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label htmlFor="checkout-fullName" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                Customer Full Name *
              </label>
              <input
                id="checkout-fullName"
                type="text"
                value={address.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Enter your full name"
                className={inputClass(Boolean(errors.fullName))}
              />
              {errors.fullName && <p className="mt-1 text-xs text-[#F2A69B]">{errors.fullName}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="checkout-mobile" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                Mobile Number *
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md bg-[#18181D] border border-r-0 border-[#D4AF37]/25 text-xs text-[#D4AF37] tabular-nums">
                  +91
                </span>
                <input
                  id="checkout-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={address.mobile}
                  onChange={(e) => updateField('mobile', sanitizeMobile(e.target.value))}
                  placeholder="10-digit mobile number"
                  className={`${inputClass(Boolean(errors.mobile))} rounded-l-none tabular-nums`}
                />
              </div>
              {errors.mobile && <p className="mt-1 text-xs text-[#F2A69B]">{errors.mobile}</p>}
            </div>

            <div>
              <label htmlFor="checkout-houseNo" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                House / Flat Number *
              </label>
              <input
                id="checkout-houseNo"
                type="text"
                value={address.houseNo}
                onChange={(e) => updateField('houseNo', e.target.value)}
                placeholder="e.g. House 14, Flat 2B"
                className={inputClass(Boolean(errors.houseNo))}
              />
              {errors.houseNo && <p className="mt-1 text-xs text-[#F2A69B]">{errors.houseNo}</p>}
            </div>

            <div>
              <label htmlFor="checkout-streetVillage" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                Street / Village *
              </label>
              <input
                id="checkout-streetVillage"
                type="text"
                value={address.streetVillage}
                onChange={(e) => updateField('streetVillage', e.target.value)}
                placeholder="Street name or village"
                className={inputClass(Boolean(errors.streetVillage))}
              />
              {errors.streetVillage && <p className="mt-1 text-xs text-[#F2A69B]">{errors.streetVillage}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="checkout-areaLocality" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                Area / Locality *
              </label>
              <input
                id="checkout-areaLocality"
                type="text"
                value={address.areaLocality}
                onChange={(e) => updateField('areaLocality', e.target.value)}
                placeholder="Colony, landmark, or locality"
                className={inputClass(Boolean(errors.areaLocality))}
              />
              {errors.areaLocality && <p className="mt-1 text-xs text-[#F2A69B]">{errors.areaLocality}</p>}
            </div>

            <div>
              <label htmlFor="checkout-city" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                City *
              </label>
              <input
                id="checkout-city"
                type="text"
                value={address.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Enter city"
                className={inputClass(Boolean(errors.city))}
              />
              {errors.city && <p className="mt-1 text-xs text-[#F2A69B]">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="checkout-state" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                State *
              </label>
              <select
                id="checkout-state"
                value={address.state}
                onChange={(e) => updateField('state', e.target.value)}
                className={inputClass(Boolean(errors.state))}
              >
                <option value="" className="bg-[#121216]">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st} className="bg-[#121216]">{st}</option>
                ))}
              </select>
              {errors.state && <p className="mt-1 text-xs text-[#F2A69B]">{errors.state}</p>}
            </div>

            <div>
              <label htmlFor="checkout-pinCode" className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                PIN Code *
              </label>
              <input
                id="checkout-pinCode"
                type="text"
                inputMode="numeric"
                value={address.pinCode}
                onChange={(e) => updateField('pinCode', sanitizePinCode(e.target.value))}
                placeholder="6-digit PIN code"
                className={`${inputClass(Boolean(errors.pinCode))} tabular-nums`}
              />
              {errors.pinCode && <p className="mt-1 text-xs text-[#F2A69B]">{errors.pinCode}</p>}
            </div>

            <div>
              <span className="block text-xs font-medium text-[#F5E6B3] mb-1.5">
                Quantity
              </span>
              <div className="h-11 px-3.5 rounded-md bg-[#16161B] border border-[#D4AF37]/20 flex items-center justify-between text-sm text-[#F5F2EB] tabular-nums">
                <span>Total Items</span>
                <span className="font-semibold text-[#F5D77A]">{totalQuantity}</span>
              </div>
            </div>
          </div>

          <div className="h-px w-full gold-divider" />

          <div className="rounded-lg border border-[#D4AF37]/45 bg-[#17150F] p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#F2B933] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#F5E6B3]">
                Cash on Delivery (COD) Only
              </p>
              <p className="mt-1 text-xs text-[#BDB6A8]">
                Pay {formatINR(totalAmount)} in cash when your order arrives.
              </p>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-32 rounded-xl bg-[#101014] border border-[#D4AF37]/25 p-6 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
            Order Summary
          </h2>

          <ul className="divide-y divide-[#D4AF37]/15">
            {effectiveItems.map(({ product, quantity }) => (
              <li key={product.id} className="py-3.5 first:pt-0 flex gap-3.5">
                <div className="w-16 h-14 rounded-md bg-white border border-[#D4AF37]/20 overflow-hidden shrink-0">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#F5F2EB] truncate">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A9A295] tabular-nums">
                    {formatINR(product.price)} each
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded border border-[#D4AF37]/30 bg-[#141418]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, -1)}
                        disabled={quantity <= 1}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#E5C76B] disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, 1)}
                        disabled={quantity >= product.stock}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#E5C76B] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#F5E6B3] tabular-nums">
                      {formatINR(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#D4AF37]/15 space-y-2 text-sm">
            <div className="flex justify-between text-[#BDB6A8]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#F5F2EB]">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#BDB6A8]">
              <span>Shipping</span>
              <span className="text-[#F5D77A]">Free (₹0)</span>
            </div>
            <div className="pt-3 border-t border-[#D4AF37]/20 flex items-baseline justify-between">
              <span className="font-medium text-[#F5F2EB]">Order Total</span>
              <span className="font-serif text-3xl font-semibold gold-text-gradient tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] inline-flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Continue to WhatsApp
          </button>

          <div className="flex items-start gap-2.5 text-xs text-[#A9A295]">
            <Truck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <p>
              Opens WhatsApp with your complete order message to {STORE_CONFIG.whatsappDisplay}. Press Send to submit.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
