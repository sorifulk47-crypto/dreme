import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { CartItem, CustomerAddress, OrderSnapshot, Product } from '../types';
import {
  buildFullAddress,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  sanitizeMobile,
  validateQuickDelivery,
} from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  savedAddress: CustomerAddress;
  onSaveAddress: (addr: CustomerAddress) => void;
  onOrderReady: (snapshot: OrderSnapshot) => void;
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenFullCheckout: () => void;
}

type DrawerStep = 'cart' | 'address' | 'sent';

export function CartDrawer({
  open,
  items,
  products,
  savedAddress,
  onSaveAddress,
  onOrderReady,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOpenProduct,
  onOpenFullCheckout,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [fullName, setFullName] = useState(savedAddress.fullName);
  const [mobile, setMobile] = useState(savedAddress.mobile);
  const [deliveryAddress, setDeliveryAddress] = useState(
    buildFullAddress(savedAddress),
  );
  const [errors, setErrors] = useState<{
    fullName?: string;
    mobile?: string;
    deliveryAddress?: string;
  }>({});
  const [sentSnapshot, setSentSnapshot] = useState<OrderSnapshot | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep('cart');
    setErrors({});
    setFullName(savedAddress.fullName);
    setMobile(savedAddress.mobile);
    const compiled = buildFullAddress(savedAddress);
    if (compiled) setDeliveryAddress(compiled);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, savedAddress]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products],
  );

  const detailedItems = useMemo(
    () =>
      items
        .map((item) => {
          const product = activeProducts.find((p) => p.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [items, activeProducts],
  );

  const totalQty = detailedItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0,
  );
  const totalMrp = detailedItems.reduce(
    (sum, entry) => sum + (entry.product.mrp ?? entry.product.price) * entry.quantity,
    0,
  );
  const totalSavings = Math.max(0, totalMrp - subtotal);

  // Direct WhatsApp URL right from Cart (works with 1 click even before filling address)
  const directCartWhatsappUrl = useMemo(() => {
    if (detailedItems.length === 0) return buildWhatsAppUrl('');
    const lines: string[] = [
      `Hello ${STORE_CONFIG.name}, I want to order directly from my cart:`,
      '',
      'ORDER ITEMS',
    ];
    detailedItems.forEach((entry, idx) => {
      const prefix = detailedItems.length > 1 ? `${idx + 1}. ` : '';
      lines.push(`${prefix}Product: ${entry.product.name}`);
      lines.push(`Quantity: ${entry.quantity} ${entry.quantity === 1 ? 'pc' : 'pcs'}`);
      lines.push(`Price: ${formatINR(entry.product.price)} each`);
      if (detailedItems.length > 1) {
        lines.push(`Item Total: ${formatINR(entry.product.price * entry.quantity)}`);
      }
      if (idx < detailedItems.length - 1) lines.push('');
    });
    lines.push('');
    lines.push(`Total Amount: ${formatINR(subtotal)}`);
    lines.push('Shipping: Free (₹0)');
    lines.push('Payment Method: Cash on Delivery');
    if (fullName.trim() || mobile.trim() || deliveryAddress.trim()) {
      lines.push('');
      lines.push('CUSTOMER DETAILS');
      if (fullName.trim()) lines.push(`Name: ${fullName.trim()}`);
      if (mobile.trim()) lines.push(`Mobile Number: ${mobile.trim()}`);
      if (deliveryAddress.trim()) lines.push(`Delivery Address: ${deliveryAddress.trim()}`);
    }
    lines.push('');
    lines.push('Please confirm my order.');
    return buildWhatsAppUrl(lines.join('\n'));
  }, [detailedItems, subtotal, fullName, mobile, deliveryAddress]);

  const addressValidation = useMemo(
    () => validateQuickDelivery({ fullName, mobile, deliveryAddress }),
    [fullName, mobile, deliveryAddress],
  );
  const isAddressValid = Object.keys(addressValidation).length === 0;

  const fullAddressWhatsappData = useMemo(() => {
    const snapshotItems = detailedItems.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      price: entry.product.price,
      quantity: entry.quantity,
      lineTotal: entry.product.price * entry.quantity,
    }));
    const message = buildWhatsAppOrderMessage({
      fullName,
      mobile,
      deliveryAddress,
      items: snapshotItems,
      totalAmount: subtotal,
    });
    return {
      snapshotItems,
      message,
      url: buildWhatsAppUrl(message),
    };
  }, [detailedItems, fullName, mobile, deliveryAddress, subtotal]);

  const finalizeOrderSnapshot = () => {
    const updatedAddress: CustomerAddress = {
      ...savedAddress,
      fullName: fullName.trim(),
      mobile: sanitizeMobile(mobile),
      quickAddress: deliveryAddress.trim(),
    };
    onSaveAddress(updatedAddress);

    const snapshot: OrderSnapshot = {
      items: fullAddressWhatsappData.snapshotItems,
      totalQuantity: totalQty,
      subtotal,
      shippingFee: 0,
      totalAmount: subtotal,
      paymentMethod: 'Cash on Delivery',
      address: updatedAddress,
      deliveryAddressText: deliveryAddress.trim(),
      whatsappUrl: fullAddressWhatsappData.url,
      whatsappMessage: fullAddressWhatsappData.message,
      createdAt: new Date().toISOString(),
    };

    setSentSnapshot(snapshot);
    onOrderReady(snapshot);
    setStep('sent');
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Rock-solid pinned Drawer: never clips off-screen on laptop or mobile */}
      <aside className="fixed top-0 right-0 bottom-0 w-full max-w-[430px] bg-[#0B0B0F] border-l border-[#D4AF37]/35 flex flex-col shadow-2xl shadow-black overflow-hidden">
        {/* Top Header */}
        <div className="shrink-0 px-5 py-3.5 bg-[#0E0E13] border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {step === 'address' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="p-1 -ml-1 text-[#F5D77A] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="font-sans text-lg font-bold text-[#F5F2EB] truncate tabular-nums">
              {step === 'cart'
                ? `Cart • ${totalQty} ${totalQty === 1 ? 'item' : 'items'}`
                : step === 'address'
                  ? 'Delivery Address'
                  : 'Order Ready'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-[#D4AF37] hover:text-white hover:bg-[#18181F] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Highlight Banner matching reference feel */}
        <div className="shrink-0 bg-[#1B160B] border-b border-[#D4AF37]/25 px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-[#F5D77A]">
          Cash on Delivery Available · Direct WhatsApp Order ({STORE_CONFIG.whatsappDisplay})
        </div>

        {/* Middle Scrollable Region */}
        {step === 'cart' && (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
              {detailedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <ShoppingCart className="w-10 h-10 text-[#D4AF37]/75 mb-3" strokeWidth={1.5} />
                  <p className="font-serif text-xl text-[#F5E6B3]">Your cart is empty</p>
                  <p className="mt-1.5 text-xs text-[#A9A295]">
                    Add products to order directly on WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 h-10 px-6 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#D4AF37]/15">
                  {detailedItems.map(({ product, quantity }) => {
                    const lineTotal = product.price * quantity;
                    const lineMrp = (product.mrp ?? product.price) * quantity;
                    const lineSavings = Math.max(0, lineMrp - lineTotal);

                    return (
                      <li key={product.id} className="py-4 first:pt-0 flex gap-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(product.id);
                          }}
                          className="w-[74px] h-[74px] rounded-lg bg-white border border-[#D4AF37]/25 overflow-hidden shrink-0 cursor-pointer"
                        >
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenProduct(product.id);
                              }}
                              className="text-left text-sm font-bold text-[#F5F2EB] hover:text-[#F5D77A] leading-snug cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="text-[#A9A295] hover:text-[#F2A69B] p-1 -m-1 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-end justify-between gap-2">
                            <div className="inline-flex items-center rounded-md border border-[#D4AF37]/35 bg-[#14141A]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, -1)}
                                disabled={quantity <= 1}
                                aria-label="Decrease quantity"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#F5D77A] hover:bg-[#1E1B13] disabled:opacity-35 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-sm font-bold text-[#F5F2EB] tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, 1)}
                                disabled={quantity >= product.stock}
                                aria-label="Increase quantity"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#F5D77A] hover:bg-[#1E1B13] disabled:opacity-35 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-right leading-tight">
                              <div className="flex items-baseline justify-end gap-1.5">
                                {lineMrp > lineTotal && (
                                  <span className="text-[11px] text-[#9A9386] line-through tabular-nums">
                                    {formatINR(lineMrp)}
                                  </span>
                                )}
                                <span className="text-sm font-extrabold text-[#F5F2EB] tabular-nums">
                                  {formatINR(lineTotal)}
                                </span>
                              </div>
                              {lineSavings > 0 && (
                                <p className="mt-0.5 text-[11px] font-semibold text-[#6EE799] tabular-nums">
                                  (You save {formatINR(lineSavings)})
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Pinned Bottom Summary + Direct Order Buttons */}
            {detailedItems.length > 0 && (
              <div className="shrink-0 px-4 sm:px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#111116] border-t border-[#D4AF37]/30 space-y-2.5">
                <div className="space-y-1 text-sm">
                  {totalSavings > 0 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#BDB6A8]">Savings</span>
                      <span className="font-bold text-[#6EE799] tabular-nums">
                        -{formatINR(totalSavings)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F5F2EB]">
                      Subtotal ({totalQty} {totalQty === 1 ? 'pc' : 'pcs'})
                    </span>
                    <span className="text-lg font-extrabold text-[#F5D77A] tabular-nums">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Primary Black & Gold Button (matches reference screenshot!) */}
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className="w-full py-3 px-4 rounded-xl bg-black border-2 border-[#D4AF37] hover:bg-[#17140C] text-center shadow-lg transition-colors cursor-pointer"
                >
                  <span className="flex items-center justify-center gap-2 text-sm font-extrabold tracking-wide text-[#FFE082]">
                    <ShoppingCart className="w-4 h-4 text-[#F2B933]" />
                    ORDER NOW — CASH ON DELIVERY
                  </span>
                  <span className="block mt-0.5 text-[11px] font-medium text-[#E5C76B]">
                    Enter Address &amp; Confirm on WhatsApp
                  </span>
                </button>

                {/* Direct 1-Click WhatsApp Order Button right inside Cart */}
                <a
                  href={directCartWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-[#18B052] hover:bg-[#149646] text-white text-center shadow-lg transition-colors block"
                >
                  <span className="flex items-center justify-center gap-2 text-sm font-extrabold tracking-wide">
                    <MessageCircle className="w-4 h-4 fill-white/15" />
                    DIRECT WHATSAPP ORDER — {formatINR(subtotal)}
                  </span>
                  <span className="block mt-0.5 text-[11px] font-medium text-white/90">
                    Open WhatsApp Now ({STORE_CONFIG.whatsappDisplay})
                  </span>
                </a>
              </div>
            )}
          </>
        )}

        {/* Step 2: Inline Delivery Address Form -> Direct WhatsApp Order */}
        {step === 'address' && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#BDB6A8] bg-[#14141A] border border-[#D4AF37]/20 rounded-lg px-3.5 py-2.5">
                <span className="font-medium text-[#F5F2EB]">
                  {totalQty} {totalQty === 1 ? 'pc' : 'pcs'} · Cash on Delivery
                </span>
                <span className="font-bold text-[#F5D77A] tabular-nums">
                  Total: {formatINR(subtotal)}
                </span>
              </div>

              <div>
                <label
                  htmlFor="drawer-name"
                  className="block text-xs font-semibold text-[#F5E6B3] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  placeholder="Enter your full name"
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#14141A] border text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:outline-none ${
                    errors.fullName ? 'border-[#E53935]' : 'border-[#D4AF37]/30 focus:border-[#D4AF37]'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#F2A69B]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="drawer-mobile"
                  className="block text-xs font-semibold text-[#F5E6B3] mb-1.5"
                >
                  Mobile Number *
                </label>
                <input
                  id="drawer-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(sanitizeMobile(e.target.value));
                    if (errors.mobile) setErrors((p) => ({ ...p, mobile: undefined }));
                  }}
                  placeholder="10-digit mobile number"
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#14141A] border text-sm text-[#F5F2EB] placeholder:text-[#7E776B] tabular-nums focus:outline-none ${
                    errors.mobile ? 'border-[#E53935]' : 'border-[#D4AF37]/30 focus:border-[#D4AF37]'
                  }`}
                />
                {errors.mobile && (
                  <p className="mt-1 text-xs text-[#F2A69B]">{errors.mobile}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="drawer-address"
                    className="text-xs font-semibold text-[#F5E6B3] inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Full Delivery Address *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenFullCheckout();
                    }}
                    className="text-[11px] text-[#F5D77A] underline underline-offset-2 cursor-pointer"
                  >
                    Full Form
                  </button>
                </div>
                <textarea
                  id="drawer-address"
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (errors.deliveryAddress) {
                      setErrors((p) => ({ ...p, deliveryAddress: undefined }));
                    }
                  }}
                  placeholder="House/Flat No, Street/Village, Area, City, State - PIN Code"
                  className={`w-full p-3 rounded-lg bg-[#14141A] border text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:outline-none resize-none ${
                    errors.deliveryAddress
                      ? 'border-[#E53935]'
                      : 'border-[#D4AF37]/30 focus:border-[#D4AF37]'
                  }`}
                />
                {errors.deliveryAddress && (
                  <p className="mt-1 text-xs text-[#F2A69B]">{errors.deliveryAddress}</p>
                )}
              </div>
            </div>

            {/* Pinned Direct WhatsApp Submit Button */}
            <div className="shrink-0 px-4 sm:px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#111116] border-t border-[#D4AF37]/30 space-y-2">
              {isAddressValid ? (
                <a
                  href={fullAddressWhatsappData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={finalizeOrderSnapshot}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#18B052] hover:bg-[#149646] text-white text-center shadow-lg transition-colors block"
                >
                  <span className="flex items-center justify-center gap-2 text-sm font-extrabold tracking-wide">
                    <MessageCircle className="w-5 h-5" />
                    DIRECT WHATSAPP ORDER — {formatINR(subtotal)}
                  </span>
                  <span className="block mt-0.5 text-[11px] font-medium text-white/90">
                    Send Full Address &amp; Order to {STORE_CONFIG.whatsappDisplay}
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setErrors(addressValidation)}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-center shadow-lg cursor-pointer"
                >
                  <span className="flex items-center justify-center gap-2 text-sm font-extrabold tracking-wide">
                    <MessageCircle className="w-5 h-5" />
                    DIRECT WHATSAPP ORDER — {formatINR(subtotal)}
                  </span>
                  <span className="block mt-0.5 text-[11px] font-semibold text-[#2B2005]">
                    Fill Name, Mobile &amp; Address Above
                  </span>
                </button>
              )}

              <p className="text-[11px] text-center text-[#A9A295]">
                Customer presses Send manually on WhatsApp to confirm.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Post-WhatsApp Handoff */}
        {step === 'sent' && sentSnapshot && (
          <div className="flex-1 overflow-y-auto px-5 py-8 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-full bg-[#18B052] text-white inline-flex items-center justify-center mb-4">
              <Check className="w-7 h-7" strokeWidth={3} />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#F5E6B3]">
              Thank you for choosing Dream Shop!
            </h3>
            <p className="mt-2 text-sm text-[#D8D2C6] leading-relaxed">
              Please complete sending your order on WhatsApp ({STORE_CONFIG.whatsappDisplay}). Your order is confirmed once you press Send.
            </p>

            <a
              href={sentSnapshot.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full h-12 rounded-xl bg-[#18B052] hover:bg-[#149646] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp Again
            </a>

            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full h-11 rounded-xl border border-[#D4AF37]/35 text-xs font-semibold text-[#F5E6B3] hover:bg-[#17150F] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
