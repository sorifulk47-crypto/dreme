import { useRef, useState } from 'react';
import { BookOpen, ImagePlus, RotateCcw } from 'lucide-react';

interface ProductImageProps {
  imageUrl: string | null;
  productName: string;
  productId: string;
  onUploadImage?: (productId: string, dataUrl: string) => void;
  onResetImage?: (productId: string) => void;
  hasCustomImage?: boolean;
  allowUpload?: boolean;
  variant?: 'hero' | 'card' | 'detail' | 'thumb';
  className?: string;
}

export function ProductImage({
  imageUrl,
  productName,
  productId,
  onUploadImage,
  onResetImage,
  hasCustomImage = false,
  allowUpload = false,
  variant = 'card',
  className = '',
}: ProductImageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const validSrc = imageUrl && imageUrl.trim().length > 0 && !imgFailed ? imageUrl : null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    // Keep localStorage reliable (limit to ~2.5 MB raw)
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError('Please choose an image smaller than 2.5 MB.');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgFailed(false);
        onUploadImage(productId, reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected image.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const openPicker = (e: React.MouseEvent) => {
    e.stopPropagation();
    inputRef.current?.click();
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadError(null);
    setImgFailed(false);
    onResetImage?.(productId);
  };

  const isThumb = variant === 'thumb';
  const isHero = variant === 'hero';
  const isDetail = variant === 'detail';

  return (
    <div
      className={`relative overflow-hidden bg-[#101014] ${
        isThumb ? 'rounded-md' : 'rounded-lg'
      } ${className}`}
    >
      {allowUpload && onUploadImage && (
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Upload photo for ${productName}`}
        />
      )}

      {validSrc ? (
        <>
          <img
            src={validSrc}
            alt={productName}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300"
          />
          {allowUpload && onUploadImage && (
            <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#08080A]/85 text-[#F5E6B3] border border-[#D4AF37]/40 hover:bg-[#141418] hover:border-[#D4AF37] backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                Replace Photo
              </button>
              {hasCustomImage && onResetImage && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Remove uploaded photo"
                  className="inline-flex items-center justify-center p-1.5 rounded-md text-xs bg-[#08080A]/85 text-[#A9A295] border border-[#D4AF37]/25 hover:text-[#F5E6B3] hover:border-[#D4AF37]/60 backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <div
          className={`w-full h-full flex flex-col items-center justify-center text-center relative select-none ${
            isThumb ? 'p-2' : isHero || isDetail ? 'p-8 sm:p-10' : 'p-6'
          }`}
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(212,175,55,0.11) 0%, rgba(20,20,24,0.96) 58%, rgba(11,11,14,1) 100%)',
          }}
        >
          {/* Delicate gold corner hairline brackets */}
          {!isThumb && (
            <>
              <span className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t border-l border-[#D4AF37]/45" />
              <span className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t border-r border-[#D4AF37]/45" />
              <span className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b border-l border-[#D4AF37]/45" />
              <span className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b border-r border-[#D4AF37]/45" />
            </>
          )}

          <div
            className={`flex items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#0B0B0E]/80 ${
              isThumb ? 'w-9 h-9' : isHero || isDetail ? 'w-20 h-20 mb-5' : 'w-14 h-14 mb-4'
            }`}
          >
            <BookOpen
              className={`text-[#D4AF37] ${
                isThumb ? 'w-4 h-4' : isHero || isDetail ? 'w-9 h-9' : 'w-6 h-6'
              }`}
              strokeWidth={1.35}
            />
          </div>

          {!isThumb && (
            <>
              <p
                className={`font-serif text-[#F5E6B3] tracking-wide ${
                  isHero || isDetail ? 'text-2xl sm:text-3xl' : 'text-lg'
                }`}
              >
                {productName}
              </p>
              <p className="mt-2 text-xs sm:text-sm text-[#A9A295] max-w-[240px] leading-relaxed">
                Product photo placeholder. Upload your real product image to display here.
              </p>
              {allowUpload && onUploadImage && (
                <button
                  type="button"
                  onClick={openPicker}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium text-[#F5E6B3] bg-[#16161B] border border-[#D4AF37]/45 hover:border-[#D4AF37] hover:bg-[#1E1C16] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Upload Product Photo
                </button>
              )}
              {uploadError && (
                <p className="mt-2 text-xs text-[#F2A69B] max-w-[240px]">{uploadError}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
