import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEFAULT_PRODUCTS, STORE_CONFIG } from '../data/catalog';
import type { Category, Product } from '../types';
import { formatINR, getDiscountPercent } from '../utils/format';

interface AdminPanelViewProps {
  products: Product[];
  categories: Category[];
  onBack: () => void;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddCategory: (name: string) => void;
  onResetDefaults: () => void;
}

type ImageMode = 'url' | 'upload';

function createBlankProduct(categories: Category[], nextPos: number): Product {
  const firstCat = categories[0];
  return {
    id: `product-${Date.now()}`,
    slug: `product-${Date.now()}`,
    name: '',
    price: 499,
    mrp: 799,
    categoryId: firstCat?.id ?? 'books',
    categoryName: firstCat?.name ?? 'Books',
    status: 'active',
    position: nextPos,
    stock: 15,
    description: '',
    tagline: '',
    highlights: ['Quality assured', 'Cash on Delivery available'],
    imageUrl: '',
    heroImageUrl: '',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    isHero: false,
    offerNote: '',
    deliveryInfo: {
      shipping: 'Free Shipping on orders above ₹999',
      payment: 'Cash on Delivery (COD) only',
      dispatch: 'Dispatched within 24–48 hours after confirmation on WhatsApp',
      support: `WhatsApp assistance: ${STORE_CONFIG.whatsappDisplay}`,
    },
  };
}

export function AdminPanelView({
  products,
  categories,
  onBack,
  onSaveProduct,
  onDeleteProduct,
  onAddCategory,
  onResetDefaults,
}: AdminPanelViewProps) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [imageMode, setImageMode] = useState<ImageMode>('upload');
  const [heroImageMode, setHeroImageMode] = useState<ImageMode>('url');
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);

  const openNew = () => {
    const fresh = createBlankProduct(categories, products.length + 1);
    setEditing(fresh);
    setHighlightsText(fresh.highlights.join('\n'));
    setImageMode('upload');
    setHeroImageMode('url');
    setError(null);
  };

  const openEdit = (product: Product) => {
    setEditing({ ...product });
    setHighlightsText(product.highlights.join('\n'));
    setImageMode(product.imageUrl.startsWith('data:') ? 'upload' : 'url');
    setHeroImageMode(product.heroImageUrl?.startsWith('data:') ? 'upload' : 'url');
    setError(null);
  };

  const readImageFile = (
    file: File,
    onLoaded: (dataUrl: string) => void,
  ) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 2.2 * 1024 * 1024) {
      setError('Image is too large for LocalStorage. Please choose a photo under 2.2 MB.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.onerror = () => setError('Failed to read image file.');
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    if (!editing.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (editing.price <= 0 || Number.isNaN(editing.price)) {
      setError('Enter a valid selling price.');
      return;
    }

    const cat = categories.find((c) => c.id === editing.categoryId);
    const cleanedHighlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const slug = editing.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    onSaveProduct({
      ...editing,
      slug: slug || editing.id,
      name: editing.name.trim(),
      price: Math.round(editing.price),
      mrp: editing.mrp && editing.mrp > 0 ? Math.round(editing.mrp) : undefined,
      stock: Math.max(0, Math.round(editing.stock)),
      categoryName: cat?.name ?? editing.categoryName,
      highlights:
        cleanedHighlights.length > 0 ? cleanedHighlights : ['Quality assured'],
    });

    setEditing(null);
    setError(null);
    setSavedMsg('Product saved to LocalStorage.');
    window.setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleResetDefaultPhoto = () => {
    if (!editing) return;
    const match = DEFAULT_PRODUCTS.find((p) => p.id === editing.id);
    if (match) {
      setEditing({
        ...editing,
        imageUrl: match.imageUrl,
        heroImageUrl: match.heroImageUrl,
      });
    }
  };

  const inputClass =
    'w-full h-10 px-3 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] placeholder:text-[#7A7367] focus:border-[#D4AF37] focus:outline-none';

  const discountPreview = editing ? getDiscountPercent(editing.price, editing.mrp) : 0;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#F5D77A] hover:text-[#FFE082] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md text-xs text-[#A9A295] border border-[#D4AF37]/25 hover:text-[#F5E6B3] hover:border-[#D4AF37]/50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                  setEditing(null);
                  setSavedMsg('Store restored to default catalog.');
                  window.setTimeout(() => setSavedMsg(null), 2500);
                }}
                className="h-9 px-3 rounded-md text-xs font-semibold bg-[#E53935] text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 px-3 rounded-md text-xs text-[#A9A295] border border-neutral-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={openNew}
            className="h-9 px-4 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="mb-8">
        <p className="text-xs tracking-[0.14em] text-[#D4AF37] font-medium mb-1.5">
          Store Management · Saved in LocalStorage
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
          Dream Shop Admin Panel
        </h1>
        <p className="mt-2 text-sm text-[#A9A295] max-w-2xl">
          Add new products, edit prices/MRP/stock, or replace any product photo using either a direct image URL or file upload. Changes save immediately in your browser&apos;s LocalStorage.
        </p>
        {savedMsg && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#7CEB9D]">
            <Check className="w-4 h-4" />
            {savedMsg}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Listings Table/Cards */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/25 overflow-hidden">
            <div className="px-5 py-4 border-b border-[#D4AF37]/15 flex items-center justify-between">
              <h2 className="font-serif text-lg text-[#F5E6B3]">
                Product Listings ({products.length})
              </h2>
            </div>

            <div className="divide-y divide-[#D4AF37]/12">
              {products.map((product) => {
                const disc = getDiscountPercent(product.price, product.mrp);
                return (
                  <div
                    key={product.id}
                    className="p-4 flex items-center gap-4 hover:bg-[#15151A] transition-colors"
                  >
                    <div className="w-20 h-14 rounded-md bg-white overflow-hidden border border-[#D4AF37]/20 shrink-0">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-500">
                          No Photo
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-[#F5F2EB] truncate">
                          {product.name}
                        </p>
                        {product.isHero && (
                          <span className="text-[10px] text-[#F5D77A] font-medium">
                            · Hero Banner
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-medium ${
                            product.status === 'active'
                              ? 'text-[#7CEB9D]'
                              : 'text-[#A9A295]'
                          }`}
                        >
                          · {product.status === 'active' ? 'Active' : 'Draft'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#A9A295] tabular-nums">
                        {product.categoryName} · Stock: {product.stock} ·{' '}
                        <strong className="text-[#F5E6B3]">
                          {formatINR(product.price)}
                        </strong>
                        {product.mrp && product.mrp > product.price && (
                          <>
                            {' '}
                            <span className="line-through">{formatINR(product.mrp)}</span>{' '}
                            <span className="text-[#F2A69B]">({disc}% OFF)</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="inline-flex items-center gap-1 h-8 px-3 rounded-md text-xs font-medium text-[#F5D77A] border border-[#D4AF37]/35 hover:border-[#F5D77A] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>

                      {confirmDeleteId === product.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProduct(product.id);
                            setConfirmDeleteId(null);
                            if (editing?.id === product.id) setEditing(null);
                          }}
                          className="h-8 px-2.5 rounded-md text-xs font-semibold bg-[#E53935] text-white cursor-pointer"
                        >
                          Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#A9A295] hover:text-[#F2A69B] hover:bg-[#221717] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Category Add */}
          <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/25 p-5">
            <h2 className="font-serif text-lg text-[#F5E6B3] mb-3">
              Categories ({categories.length})
            </h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map((c) => (
                <span
                  key={c.id}
                  className="px-3 py-1 rounded-md bg-[#181712] border border-[#D4AF37]/20 text-xs text-[#F5E6B3]"
                >
                  {c.name}
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCategoryName.trim()) return;
                onAddCategory(newCategoryName.trim());
                setNewCategoryName('');
                setSavedMsg('Category added.');
                window.setTimeout(() => setSavedMsg(null), 2000);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name..."
                className={inputClass}
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Right: Product Add / Edit Form with Image Upload & URL */}
        <div className="lg:col-span-5 lg:sticky lg:top-32">
          {!editing ? (
            <div className="rounded-xl bg-[#101014] border border-[#D4AF37]/25 p-8 text-center">
              <ImagePlus className="w-8 h-8 text-[#D4AF37] mx-auto mb-3" strokeWidth={1.5} />
              <h2 className="font-serif text-xl text-[#F5E6B3]">
                Select a Product to Edit
              </h2>
              <p className="mt-2 text-xs text-[#A9A295] leading-relaxed">
                Click <strong className="text-[#F5E6B3]">Edit</strong> next to any product to update its photo (upload or URL), price, MRP, description, or stock — or add a brand new listing.
              </p>
              <button
                type="button"
                onClick={openNew}
                className="mt-5 h-10 px-5 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New Product
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSave}
              className="rounded-xl bg-[#101014] border border-[#D4AF37]/35 p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#D4AF37]/15 pb-3">
                <h2 className="font-serif text-xl text-[#F5E6B3]">
                  {products.some((p) => p.id === editing.id)
                    ? `Edit: ${editing.name || 'Product'}`
                    : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-xs text-[#A9A295] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Product Image Upload / URL Picker */}
              <div className="space-y-3 rounded-lg bg-[#15140F] border border-[#D4AF37]/25 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#F5D77A]">
                    Product Image
                  </label>
                  <div className="inline-flex rounded-md bg-[#0B0A07] p-0.5 border border-[#D4AF37]/20">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        imageMode === 'upload'
                          ? 'bg-[#D4AF37] text-[#0B0A07]'
                          : 'text-[#A9A295]'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        imageMode === 'url'
                          ? 'bg-[#D4AF37] text-[#0B0A07]'
                          : 'text-[#A9A295]'
                      }`}
                    >
                      <Link2 className="w-3 h-3" />
                      Image URL
                    </button>
                  </div>
                </div>

                <div className="aspect-[16/9] w-full rounded-md overflow-hidden bg-white border border-[#D4AF37]/20">
                  {editing.imageUrl ? (
                    <img
                      src={editing.imageUrl}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-neutral-500">
                      Upload a photo or paste an image URL below
                    </div>
                  )}
                </div>

                {imageMode === 'upload' ? (
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readImageFile(file, (dataUrl) =>
                            setEditing({ ...editing, imageUrl: dataUrl }),
                          );
                        }
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 h-9 px-3 rounded-md border border-[#D4AF37]/45 bg-[#1B1810] text-xs font-semibold text-[#F5E6B3] hover:border-[#F5D77A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-[#F2B933]" />
                      Choose Image File
                    </button>
                    {DEFAULT_PRODUCTS.some((p) => p.id === editing.id) && (
                      <button
                        type="button"
                        onClick={handleResetDefaultPhoto}
                        className="h-9 px-3 rounded-md border border-neutral-700 text-xs text-[#A9A295] hover:text-white cursor-pointer"
                      >
                        Default
                      </button>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={editing.imageUrl}
                    onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                    placeholder="https://example.com/product.jpg or /images/..."
                    className={inputClass}
                  />
                )}
              </div>

              {/* Optional Hero Banner Photo when marked as Hero */}
              {editing.isHero && (
                <div className="space-y-2.5 rounded-lg bg-[#15140F] border border-[#D4AF37]/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#F5D77A]">
                      Hero Banner Image
                    </label>
                    <div className="inline-flex rounded-md bg-[#0B0A07] p-0.5 border border-[#D4AF37]/20">
                      <button
                        type="button"
                        onClick={() => setHeroImageMode('upload')}
                        className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                          heroImageMode === 'upload'
                            ? 'bg-[#D4AF37] text-[#0B0A07]'
                            : 'text-[#A9A295]'
                        }`}
                      >
                        Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroImageMode('url')}
                        className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                          heroImageMode === 'url'
                            ? 'bg-[#D4AF37] text-[#0B0A07]'
                            : 'text-[#A9A295]'
                        }`}
                      >
                        URL
                      </button>
                    </div>
                  </div>
                  {heroImageMode === 'upload' ? (
                    <>
                      <input
                        ref={heroFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageFile(file, (dataUrl) =>
                              setEditing({ ...editing, heroImageUrl: dataUrl }),
                            );
                          }
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => heroFileInputRef.current?.click()}
                        className="w-full h-9 rounded-md border border-[#D4AF37]/40 bg-[#1B1810] text-xs text-[#F5E6B3] cursor-pointer"
                      >
                        Upload Hero Banner Photo
                      </button>
                    </>
                  ) : (
                    <input
                      type="text"
                      value={editing.heroImageUrl ?? ''}
                      onChange={(e) =>
                        setEditing({ ...editing, heroImageUrl: e.target.value })
                      }
                      placeholder="/images/hero-magic-book-scene-hd.jpg"
                      className={inputClass}
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="e.g. Magic Book for Kids"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    MRP (₹) {discountPreview > 0 && (
                      <span className="text-[#F2A69B]">· {discountPreview}% OFF</span>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.mrp ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        mrp: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Optional MRP"
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) =>
                      setEditing({ ...editing, categoryId: e.target.value })
                    }
                    className={inputClass}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#121216]">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.stock}
                    onChange={(e) =>
                      setEditing({ ...editing, stock: Number(e.target.value) })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={editing.tagline ?? ''}
                    onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                    placeholder="Short subtitle"
                    className={inputClass}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                    className="w-full p-3 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none resize-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#F5E6B3] mb-1">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="w-full p-3 rounded-md bg-[#121216] border border-[#D4AF37]/25 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none resize-none"
                  />
                </div>

                <div className="col-span-2 grid grid-cols-2 gap-2 text-xs text-[#D8D2C6]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.status === 'active'}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          status: e.target.checked ? 'active' : 'draft',
                        })
                      }
                      className="accent-[#D4AF37]"
                    />
                    Active / Published
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isHero)}
                      onChange={(e) =>
                        setEditing({ ...editing, isHero: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    Show in Hero Banner
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isFeatured)}
                      onChange={(e) =>
                        setEditing({ ...editing, isFeatured: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    Featured Product
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isBestSeller)}
                      onChange={(e) =>
                        setEditing({ ...editing, isBestSeller: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    Best Seller
                  </label>
                </div>
              </div>

              {error && <p className="text-xs text-[#F2A69B]">{error}</p>}

              <button
                type="submit"
                className="w-full h-11 rounded-md bg-gradient-to-b from-[#FFE082] to-[#E5A924] text-[#0B0A07] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save Product Listing
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
