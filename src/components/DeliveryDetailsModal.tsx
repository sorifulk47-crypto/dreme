import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { INDIAN_STATES } from '../data/catalog';
import type { CustomerAddress } from '../types';
import { sanitizeMobile, sanitizePinCode } from '../utils/format';

interface DeliveryDetailsModalProps {
  open: boolean;
  savedAddress: CustomerAddress;
  onSave: (address: CustomerAddress) => void;
  onClear: () => void;
  onClose: () => void;
}

export function DeliveryDetailsModal({
  open,
  savedAddress,
  onSave,
  onClear,
  onClose,
}: DeliveryDetailsModalProps) {
  const [form, setForm] = useState<CustomerAddress>(savedAddress);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(savedAddress);
    setSavedNotice(false);
  }, [savedAddress, open]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const inputClass =
    'w-full h-10 px-3 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7E776B] focus:border-[#D4AF37] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Delivery Details"
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg rounded-xl bg-[#0D0D11] border border-[#D4AF37]/30 shadow-2xl shadow-black overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D4AF37]/20 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#F5F2EB]">
              Saved Delivery Details
            </h2>
            <p className="text-xs text-[#A9A295]">
              Saved only in your browser for faster COD checkout. No login required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delivery details"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-[#A9A295] hover:text-[#F5E6B3] hover:bg-[#16161B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Customer full name"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={form.mobile}
                onChange={(e) =>
                  setForm({ ...form, mobile: sanitizeMobile(e.target.value) })
                }
                placeholder="10-digit mobile number"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                House / Flat No.
              </label>
              <input
                type="text"
                value={form.houseNo}
                onChange={(e) => setForm({ ...form, houseNo: e.target.value })}
                placeholder="House / Flat number"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                Street / Village
              </label>
              <input
                type="text"
                value={form.streetVillage}
                onChange={(e) =>
                  setForm({ ...form, streetVillage: e.target.value })
                }
                placeholder="Street or village"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                Area / Locality
              </label>
              <input
                type="text"
                value={form.areaLocality}
                onChange={(e) =>
                  setForm({ ...form, areaLocality: e.target.value })
                }
                placeholder="Area or locality"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                State
              </label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className={inputClass}
              >
                <option value="" className="bg-[#121216]">
                  Select state
                </option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st} className="bg-[#121216]">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                PIN Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={form.pinCode}
                onChange={(e) =>
                  setForm({ ...form, pinCode: sanitizePinCode(e.target.value) })
                }
                placeholder="6-digit PIN code"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-[#A9A295] hover:text-[#F2A69B] cursor-pointer"
            >
              Clear Saved Details
            </button>

            <button
              type="submit"
              className="gold-button-bg h-10 px-5 rounded-md inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              {savedNotice && <Check className="w-3.5 h-3.5" />}
              {savedNotice ? 'Saved' : 'Save Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
