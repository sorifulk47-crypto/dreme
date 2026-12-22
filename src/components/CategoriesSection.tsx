import {
  BookOpen,
  Cpu,
  Droplets,
  Gift,
  Home,
  Shirt,
  Tv,
} from 'lucide-react';
import type { Category } from '../types';

interface CategoriesSectionProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
}

function renderFallbackIcon(iconKey: Category['iconKey']) {
  const cls = 'w-7 h-7 text-[#F2B933]';
  switch (iconKey) {
    case 'perfume':
      return <Droplets className={cls} strokeWidth={1.6} />;
    case 'appliances':
      return <Tv className={cls} strokeWidth={1.6} />;
    case 'books':
      return <BookOpen className={cls} strokeWidth={1.6} />;
    case 'electronics':
      return <Cpu className={cls} strokeWidth={1.6} />;
    case 'fashion':
      return <Shirt className={cls} strokeWidth={1.6} />;
    case 'kitchen':
      return <Home className={cls} strokeWidth={1.6} />;
    case 'gifts':
      return <Gift className={cls} strokeWidth={1.6} />;
  }
}

export function CategoriesSection({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CategoriesSectionProps) {
  return (
    <section
      id="categories"
      className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-3 sm:pt-6 sm:pb-4"
    >
      <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2.5 pb-1 sm:grid sm:grid-cols-4 lg:grid-cols-7 sm:gap-3 sm:overflow-visible sm:pb-0">
        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? null : category.id)}
              className={`group snap-start shrink-0 min-w-[96px] sm:min-w-0 flex flex-col items-center justify-center rounded-xl px-2 sm:px-2.5 py-2.5 sm:py-3 border transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-[#1F1A0F] border-[#F5C84B] shadow-md shadow-[#F2B933]/15'
                  : 'bg-gradient-to-b from-[#171510] to-[#0D0C0A] border-[#D4AF37]/45 hover:border-[#F5C84B] hover:-translate-y-0.5'
              }`}
            >
              <div className="w-12 h-10 sm:w-16 sm:h-12 flex items-center justify-center mb-1.5 rounded overflow-hidden">
                {category.imageUrl ? (
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  renderFallbackIcon(category.iconKey)
                )}
              </div>

              <span className="text-[11px] sm:text-xs font-semibold text-white text-center leading-tight group-hover:text-[#FFE082] transition-colors">
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
