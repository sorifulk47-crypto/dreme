import { STORE_CONFIG } from '../data/catalog';
import type { CustomerAddress, OrderSnapshotItem } from '../types';

export function formatINR(amount: number): string {
  return `${STORE_CONFIG.currencySymbol}${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, mrp?: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function sanitizeMobile(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

export function sanitizePinCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function validateAddress(
  address: CustomerAddress,
): Partial<Record<keyof CustomerAddress, string>> {
  const errors: Partial<Record<keyof CustomerAddress, string>> = {};

  if (!address.fullName.trim() || address.fullName.trim().length < 2) {
    errors.fullName = 'Please enter customer full name.';
  }

  const mobileDigits = address.mobile.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(mobileDigits)) {
    errors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (!address.houseNo.trim()) {
    errors.houseNo = 'Please enter house or flat number.';
  }

  if (!address.streetVillage.trim()) {
    errors.streetVillage = 'Please enter street or village.';
  }

  if (!address.areaLocality.trim()) {
    errors.areaLocality = 'Please enter area or locality.';
  }

  if (!address.city.trim()) {
    errors.city = 'Please enter city.';
  }

  if (!address.state.trim()) {
    errors.state = 'Please select or enter state.';
  }

  const pinDigits = address.pinCode.replace(/\D/g, '');
  if (!/^\d{6}$/.test(pinDigits)) {
    errors.pinCode = 'Please enter a valid 6-digit PIN code.';
  }

  return errors;
}

export function validateQuickDelivery(params: {
  fullName: string;
  mobile: string;
  deliveryAddress: string;
}): { fullName?: string; mobile?: string; deliveryAddress?: string } {
  const errors: { fullName?: string; mobile?: string; deliveryAddress?: string } = {};

  if (!params.fullName.trim() || params.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const mobileDigits = params.mobile.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(mobileDigits)) {
    errors.mobile = 'Enter a valid 10-digit mobile number.';
  }

  if (!params.deliveryAddress.trim() || params.deliveryAddress.trim().length < 8) {
    errors.deliveryAddress = 'Please enter your full delivery address.';
  }

  return errors;
}

export function buildFullAddress(address: CustomerAddress): string {
  const parts = [
    address.houseNo.trim(),
    address.streetVillage.trim(),
    address.areaLocality.trim(),
    address.city.trim() && address.state.trim()
      ? `${address.city.trim()}, ${address.state.trim()}${
          address.pinCode.replace(/\D/g, '') ? ` - ${address.pinCode.replace(/\D/g, '')}` : ''
        }`
      : [address.city.trim(), address.state.trim()].filter(Boolean).join(', '),
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(', ');
  return address.quickAddress?.trim() ?? '';
}

export function buildWhatsAppOrderMessage(params: {
  fullName: string;
  mobile: string;
  deliveryAddress: string;
  items: OrderSnapshotItem[];
  totalAmount: number;
}): string {
  const { fullName, mobile, deliveryAddress, items, totalAmount } = params;

  const lines: string[] = [
    `Hello ${STORE_CONFIG.name}, I would like to place an order:`,
    '',
    'CUSTOMER DETAILS',
    `Name: ${fullName.trim()}`,
    `Mobile Number: ${mobile.replace(/\D/g, '')}`,
    `Delivery Address: ${deliveryAddress.trim()}`,
    '',
    'ORDER ITEMS',
  ];

  items.forEach((item, index) => {
    const prefix = items.length > 1 ? `${index + 1}. ` : '';
    lines.push(`${prefix}Product: ${item.name}`);
    lines.push(`Quantity: ${item.quantity}`);
    lines.push(`Price: ${formatINR(item.price)} each`);
    if (items.length > 1) {
      lines.push(`Item Subtotal: ${formatINR(item.lineTotal)}`);
    }
    if (index < items.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push('Shipping: Free (₹0)');
  lines.push(`Total Amount: ${formatINR(totalAmount)}`);
  lines.push('Payment Method: Cash on Delivery');
  lines.push('');
  lines.push('Please confirm my order availability.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappNumberFull}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppUrl(message?: string): string {
  const text = message ?? `Hello ${STORE_CONFIG.name}, I have a question about your products.`;
  return `https://wa.me/${STORE_CONFIG.whatsappNumberFull}?text=${encodeURIComponent(text)}`;
}
