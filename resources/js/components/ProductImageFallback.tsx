import React, { useState } from 'react';
import { ProductCategory } from '@/types/catalog';

interface ProductImageFallbackProps {
  src: string | null;
  alt: string;
  category?: ProductCategory;
  className?: string;
  imgClassName?: string;
}

export const ProductImageFallback: React.FC<ProductImageFallbackProps> = ({
  src,
  alt,
  category,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  // Ikon SVG Kategori representatif untuk placeholder
  const renderCategoryIcon = () => {
    const iconProps = {
      className: "w-8 h-8 text-slate-400 mb-1",
      fill: "none",
      stroke: "currentColor",
      viewBox: "0 0 24 24",
    };

    const pathProps = {
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
      strokeWidth: "1.5",
    };

    switch (category) {
      case 'Notebook':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );

      case 'Smartphone':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );

      case 'Tablet':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M12 18h.01M6 21h12a2 2 0 002-2V5a2 2 0 00-2-2H6a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );

      case 'Smartwatch':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M9 3h6l.5 3h-7L9 3zm0 18h6l.5-3h-7L9 21zM7 6h10a2 2 0 012 2v8a2 2 0 01-2 2H7a2 2 0 01-2-2V8a2 2 0 012-2zm5 3v3l2 1" />
          </svg>
        );

      case 'Monitor':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm8 12v4m-4 0h8" />
          </svg>
        );

      case 'Printer':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        );

      case 'Projector':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M3 10a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4zm12 2a2 2 0 100-4 2 2 0 000 4zm-8 0h3m-3 4v2m10-2v2" />
          </svg>
        );

      case 'Flashdisk':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M9 3h6v4H9V3zm-2 4h10v11a3 3 0 01-3 3h-4a3 3 0 01-3-3V7zm4-2v.01M13 5v.01" />
          </svg>
        );

      case 'Webcam':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M12 14a5 5 0 100-10 5 5 0 000 10zm0 0v4m-4 2h8m-4-11a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
        );

      case 'Camera':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9zm12 4a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );

      case 'Mouse':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M12 3a5 5 0 00-5 5v8a5 5 0 0010 0V8a5 5 0 00-5-5zm0 4v3" />
          </svg>
        );

      case 'Keyboard':
      case 'Keyboard Mouse':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M4 6h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2zm2 4h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
          </svg>
        );

      case 'Mousepad':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm11 5a2 2 0 00-2 2v2a2 2 0 004 0v-2a2 2 0 00-2-2z" />
          </svg>
        );

      case 'Accessories':
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );

      default:
        return (
          <svg {...iconProps}>
            <path {...pathProps} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
    }
  };

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 select-none p-2 ${className}`}
        aria-label="Gambar belum tersedia"
      >
        {renderCategoryIcon()}
        <span className="text-[11px] font-medium text-slate-500 text-center leading-tight">
          Gambar belum tersedia
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden relative ${className}`}>
      <img
        src={src}
        alt={alt}
        className={imgClassName}
        onError={() => setHasError(true)}
        loading="lazy"
      />
    </div>
  );
};

export default ProductImageFallback;