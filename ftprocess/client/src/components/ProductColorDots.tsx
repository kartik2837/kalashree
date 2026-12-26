import React from 'react';
import { resolveAnyColorHex } from '../utils/colorHelper';

interface ColorItem {
  name: string;
  colorCode?: string;
}

interface ProductColorDotsProps {
  product: {
    color?: string;
    colorVariants?: ColorItem[];
    sizeVariants?: { colors?: ColorItem[] }[];
  };
  maxDots?: number;
}

const ProductColorDots: React.FC<ProductColorDotsProps> = ({
  product,
  maxDots = 6,
}) => {
  const uniqueMap = new Map<string, { name: string; hex: string }>();

  const pushColor = (name?: string, colorCode?: string) => {
    const cleanName = (name || '').trim();
    const cleanCode = (colorCode || '').trim();
    if (!cleanName && !cleanCode) return;

    const key = (cleanName || cleanCode).toLowerCase();
    if (!uniqueMap.has(key)) {
      const hex = cleanCode || resolveAnyColorHex(cleanName);
      uniqueMap.set(key, { name: cleanName || cleanCode, hex });
    }
  };

  if (Array.isArray(product?.sizeVariants)) {
    product.sizeVariants.forEach((sv) => {
      if (Array.isArray(sv?.colors)) {
        sv.colors.forEach((c) => pushColor(c?.name, c?.colorCode));
      }
    });
  }

  if (Array.isArray(product?.colorVariants)) {
    product.colorVariants.forEach((c) => pushColor(c?.name, c?.colorCode));
  }

  if (product?.color && typeof product.color === 'string') {
    product.color
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .forEach((name) => pushColor(name));
  }

  const dots = Array.from(uniqueMap.values());
  if (dots.length === 0) return null;

  const visible = dots.slice(0, maxDots);
  const extra = dots.length - visible.length;

  return (
    <div className="flex items-center gap-1.5 mt-1.5 mb-2">
      {visible.map((dot, idx) => (
        <span
          key={idx}
          title={dot.name}
          className="w-3.5 h-3.5 rounded-full border border-black/25 shadow-2xs inline-block flex-shrink-0"
          style={{ backgroundColor: dot.hex }}
        />
      ))}
      {extra > 0 && (
        <span className="text-[10px] font-bold text-stone-500">+{extra}</span>
      )}
    </div>
  );
};

export default ProductColorDots;
