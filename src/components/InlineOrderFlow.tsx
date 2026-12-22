import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import type { CartItem, CustomerAddress, OrderSnapshot, Product } from '../types';
import {
  buildDirectWhatsAppUrl,
  buildFullAddress,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  sanitizeMobile,
  validateQuickDelivery,
} from '../utils/format';

interface InlineOrderFlowProps {
  products: Product[];
  cart: CartItem[];
  savedAddress: CustomerAddress;
  lastOrder: OrderSnapshot | null;
  onAddProduct: (productId: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onSaveAddress: (addr: CustomerAddress) => void;
  onOrderReady: (snapshot: OrderSnapshot) => void;
  onClearCartAndContinue: () => void;
  onOpenFullCheckout: () => void;
}

export function InlineOrderFlow({
  products,
  cart,
  savedAddress,
  lastOrder,
  onAddProduct,
  onUpdateQuantity,
  onRemoveItem,
  onSaveAddress,
  onOrderReady,
  onClearCartAndContinue,
  onOpenFullCheckout,
}: InlineOrderFlowProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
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
  const [submittedHere, setSubmittedHere] = useState(false);

  useEffect(() => {
    setFullName(savedAddress.fullName);
    setMobile(savedAddress.mobile);
    const compiled = buildFullAddress(savedAddress);
    if (compiled) setDeliveryAddress(compiled);
  }, [savedAddress]);

  const activeProducts = products.filter((p) => p.status === 'active');
  const firstProduct = activeProducts[0];

  const detailedItems = cart
    .map((item) => {
      const product = activeProducts.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0,
  );
  const shippingFee = 0;
  const totalAmount = subtotal + shippingFee;

  const handleProceedClick = () => {
    if (detailedItems.length === 0 && firstProduct) {
      onAddProduct(firstProduct.id);
    }
    nameInputRef.current?.focus();
    nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleContinueWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateQuickDelivery({ fullName, mobile, deliveryAddress });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});

    const itemsToOrder =
      detailedItems.length > 0
        ? detailedItems
        : firstProduct
          ? [{ productId: firstProduct.id, quantity: 1, product: firstProduct }]
          : [];

    if (itemsToOrder.length === 0) return;

    const snapshotItems = itemsToOrder.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      price: entry.product.price,
      quantity: entry.quantity,
      lineTotal: entry.product.price * entry.quantity,
    }));

    const orderTotal = snapshotItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const totalQty = snapshotItems.reduce((sum, i) => sum + i.quantity, 0);

    const whatsappMessage = buildWhatsAppOrderMessage({
      fullName,
      mobile,
      deliveryAddress,
      items: snapshotItems,
      totalAmount: orderTotal,
    });
    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    const updatedAddress: CustomerAddress = {
      ...savedAddress,
      fullName: fullName.trim(),
      mobile: sanitizeMobile(mobile),
      quickAddress: deliveryAddress.trim(),
    };
    onSaveAddress(updatedAddress);

    const snapshot: OrderSnapshot = {
      items: snapshotItems,
      totalQuantity: totalQty,
      subtotal: orderTotal,
      shippingFee: 0,
      totalAmount: orderTotal,
      paymentMethod: 'Cash on Delivery',
      address: updatedAddress,
      deliveryAddressText: deliveryAddress.trim(),
      whatsappUrl,
      whatsappMessage,
      createdAt: new Date().toISOString(),
    };

    // Open WhatsApp using a standard anchor click (never window.open)
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSubmittedHere(true);
    onOrderReady(snapshot);
  };

  const activeConfirmation = submittedHere || Boolean(lastOrder);

  return (
    <section
      id="quick-order"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-5 items-stretch">
        {/* Card 1: Your Cart */}
        <div className="rounded-xl bg-white text-[#141414] border border-[#D4AF37]/30 shadow-xl shadow-black/45 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-200">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#141414]">
              <ShoppingCart className="w-4 h-4 text-[#141414]" />
              Your Cart
            </h3>
            <button
              type="button"
              onClick={onOpenFullCheckout}
              className="text-[11px] font-medium text-[#8C650D] hover:underline cursor-pointer"
            >
              Full Address Form
            </button>
          </div>

          <div className="flex-1 py-4 space-y-3">
            {detailedItems.length === 0 ? (
              <div className="text-center py-4 space-y-3">
                <p className="text-xs text-neutral-600">
                  Your cart is currently empty.
                </p>
                {firstProduct && (
                  <button
                    type="button"
                    onClick={() => onAddProduct(firstProduct.id)}
                    className="h-9 px-4 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#111111] text-xs font-bold cursor-pointer"
                  >
                    + Add {firstProduct.name} ({formatINR(firstProduct.price)})
                  </button>
                )}
              </div>
            ) : (
              <ul className="space-y-3 max-h-[168px] overflow-y-auto pr-1">
                {detailedItems.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex items-center gap-3 pb-3 border-b border-neutral-100 last:border-b-0 last:pb-0"
                  >
                    <div className="w-16 h-12 rounded-md border border-neutral-200 overflow-hidden bg-neutral-50 shrink-0">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-[#141414] truncate">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-bold text-[#141414] tabular-nums">
                            {formatINR(product.price * quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="text-neutral-400 hover:text-red-600 cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="inline-flex items-center border border-neutral-300 rounded overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 inline-flex items-center justify-center hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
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
                            aria-label="Increase quantity"
                            className="w-6 h-6 inline-flex items-center justify-center hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-3 border-t border-neutral-200 space-y-1 text-xs">
            <div className="flex justify-between text-neutral-600">
              <span>Total Quantity:</span>
              <span className="font-semibold text-[#111111] tabular-nums">
                {detailedItems.reduce((sum, entry) => sum + entry.quantity, 0)}{' '}
                {detailedItems.reduce((sum, entry) => sum + entry.quantity, 0) === 1
                  ? 'pc'
                  : 'pcs'}
              </span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-[#111111] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Shipping:</span>
              <span className="font-semibold text-[#111111] tabular-nums">
                {formatINR(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#111111] pt-1">
              <span>Total:</span>
              <span className="tabular-nums">{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProceedClick}
            className="mt-4 w-full h-13 rounded-lg bg-gradient-to-b from-[#FFE38A] via-[#F2B933] to-[#D49416] hover:from-[#FFEA9E] hover:to-[#E5A924] text-[#111111] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            Order Now{totalAmount > 0 ? ` — ${formatINR(totalAmount)}` : ''}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Golden Arrow Connector 1 */}
        <div className="hidden lg:flex items-center justify-center text-[#F2B933]">
          <ArrowRight className="w-8 h-8" strokeWidth={2.5} />
        </div>

        {/* Card 2: Delivery Details Form */}
        <form
          onSubmit={handleContinueWhatsApp}
          noValidate
          className="rounded-xl bg-white text-[#141414] border border-[#D4AF37]/30 shadow-xl shadow-black/45 p-5 flex flex-col"
        >
          <div className="pb-3 border-b border-neutral-200 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#141414]">
              <MapPin className="w-4 h-4 text-[#141414]" />
              Delivery Details
            </h3>
            <span className="text-[11px] font-medium text-neutral-500">COD Only</span>
          </div>

          <div className="flex-1 py-4 space-y-3">
            <div>
              <label
                htmlFor="quick-name"
                className="block text-xs font-semibold text-[#222222] mb-1"
              >
                Full Name <span className="text-[#E53935]">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="quick-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="Enter your full name"
                className={`w-full h-9 px-3 rounded-md border text-xs text-[#111111] placeholder:text-neutral-400 focus:outline-none ${
                  errors.fullName
                    ? 'border-[#E53935] focus:border-[#E53935]'
                    : 'border-neutral-300 focus:border-[#D4AF37]'
                }`}
              />
              {errors.fullName && (
                <p className="mt-0.5 text-[11px] text-[#D32F2F]">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="quick-mobile"
                className="block text-xs font-semibold text-[#222222] mb-1"
              >
                Mobile Number <span className="text-[#E53935]">*</span>
              </label>
              <input
                id="quick-mobile"
                type="tel"
                inputMode="numeric"
                value={mobile}
                onChange={(e) => {
                  setMobile(sanitizeMobile(e.target.value));
                  if (errors.mobile) setErrors((p) => ({ ...p, mobile: undefined }));
                }}
                placeholder="10-digit mobile number"
                className={`w-full h-9 px-3 rounded-md border text-xs text-[#111111] placeholder:text-neutral-400 tabular-nums focus:outline-none ${
                  errors.mobile
                    ? 'border-[#E53935] focus:border-[#E53935]'
                    : 'border-neutral-300 focus:border-[#D4AF37]'
                }`}
              />
              {errors.mobile && (
                <p className="mt-0.5 text-[11px] text-[#D32F2F]">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="quick-address"
                className="block text-xs font-semibold text-[#222222] mb-1"
              >
                Delivery Address <span className="text-[#E53935]">*</span>
              </label>
              <input
                id="quick-address"
                type="text"
                value={deliveryAddress}
                onChange={(e) => {
                  setDeliveryAddress(e.target.value);
                  if (errors.deliveryAddress) {
                    setErrors((p) => ({ ...p, deliveryAddress: undefined }));
                  }
                }}
                placeholder="House No, Street, City, State - PIN Code"
                className={`w-full h-9 px-3 rounded-md border text-xs text-[#111111] placeholder:text-neutral-400 focus:outline-none ${
                  errors.deliveryAddress
                    ? 'border-[#E53935] focus:border-[#E53935]'
                    : 'border-neutral-300 focus:border-[#D4AF37]'
                }`}
              />
              {errors.deliveryAddress && (
                <p className="mt-0.5 text-[11px] text-[#D32F2F]">
                  {errors.deliveryAddress}
                </p>
              )}
            </div>
          </div>

          {(() => {
            const liveValid =
              Object.keys(
                validateQuickDelivery({ fullName, mobile, deliveryAddress }),
              ).length === 0;
            const liveItems = (
              detailedItems.length > 0
                ? detailedItems
                : firstProduct
                  ? [{ productId: firstProduct.id, quantity: 1, product: firstProduct }]
                  : []
            ).map((entry) => ({
              productId: entry.product.id,
              name: entry.product.name,
              price: entry.product.price,
              quantity: entry.quantity,
              lineTotal: entry.product.price * entry.quantity,
            }));
            const liveTotal = liveItems.reduce((sum, i) => sum + i.lineTotal, 0);
            const liveUrl = buildWhatsAppUrl(
              buildWhatsAppOrderMessage({
                fullName,
                mobile,
                deliveryAddress,
                items: liveItems,
                totalAmount: liveTotal,
              }),
            );

            if (liveValid && liveItems.length > 0) {
              return (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    const msg = buildWhatsAppOrderMessage({
                      fullName,
                      mobile,
                      deliveryAddress,
                      items: liveItems,
                      totalAmount: liveTotal,
                    });
                    const updatedAddress: CustomerAddress = {
                      ...savedAddress,
                      fullName: fullName.trim(),
                      mobile: sanitizeMobile(mobile),
                      quickAddress: deliveryAddress.trim(),
                    };
                    onSaveAddress(updatedAddress);
                    setSubmittedHere(true);
                    onOrderReady({
                      items: liveItems,
                      totalQuantity: liveItems.reduce((s, i) => s + i.quantity, 0),
                      subtotal: liveTotal,
                      shippingFee: 0,
                      totalAmount: liveTotal,
                      paymentMethod: 'Cash on Delivery',
                      address: updatedAddress,
                      deliveryAddressText: deliveryAddress.trim(),
                      whatsappUrl: liveUrl,
                      whatsappMessage: msg,
                      createdAt: new Date().toISOString(),
                    });
                  }}
                  className="mt-auto w-full h-12 rounded-lg bg-[#18B052] hover:bg-[#149646] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Direct WhatsApp Order — {formatINR(liveTotal)}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              );
            }

            return (
              <button
                type="submit"
                className="mt-auto w-full h-12 rounded-lg bg-gradient-to-b from-[#FFE082] to-[#E9AF2B] hover:from-[#FFEA9E] hover:to-[#F2B933] text-[#111111] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Continue to WhatsApp
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            );
          })()}
        </form>

        {/* Golden Arrow Connector 2 */}
        <div className="hidden lg:flex items-center justify-center text-[#F2B933]">
          <ArrowRight className="w-8 h-8" strokeWidth={2.5} />
        </div>

        {/* Card 3: WhatsApp Order Status Card (Soft Mint Green matching mockup) */}
        <div className="rounded-xl bg-[#EDF8F0] text-[#14331E] border border-[#22C55E]/30 shadow-xl shadow-black/45 p-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-[#19B957] text-white inline-flex items-center justify-center mb-3 shadow-sm">
            <Check className="w-6 h-6" strokeWidth={3} />
          </div>

          {activeConfirmation && lastOrder ? (
            <>
              <h3 className="text-lg font-extrabold text-[#0F4D26]">
                Thank you for choosing Dream Shop!
              </h3>
              <p className="mt-1.5 text-xs text-[#234C32] leading-relaxed max-w-xs">
                Please complete sending your order on WhatsApp ({STORE_CONFIG.whatsappDisplay}). Your order is confirmed once you press Send.
              </p>

              <a
                href={lastOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full h-10 rounded-md bg-[#18B052] hover:bg-[#149646] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                View Order on WhatsApp
              </a>

              <button
                type="button"
                onClick={() => {
                  setSubmittedHere(false);
                  onClearCartAndContinue();
                }}
                className="mt-2.5 w-full h-10 rounded-md bg-white border border-neutral-200 hover:bg-neutral-50 text-[#141414] text-xs font-semibold transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-extrabold text-[#0F4D26]">
                Order via WhatsApp
              </h3>
              <p className="mt-1.5 text-xs text-[#234C32] leading-relaxed max-w-xs">
                Fill your Delivery Details and click &ldquo;Continue to WhatsApp&rdquo; to open your complete pre-filled order message.
              </p>

              <a
                href={buildDirectWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full h-10 rounded-md bg-[#18B052] hover:bg-[#149646] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>

              <button
                type="button"
                onClick={handleProceedClick}
                className="mt-2.5 w-full h-10 rounded-md bg-white border border-neutral-200 hover:bg-neutral-50 text-[#141414] text-xs font-semibold transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
