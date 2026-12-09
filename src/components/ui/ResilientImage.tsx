import { useState } from 'react';
import { ImageOff } from 'lucide-react';

import { useLanguage } from '@/features/quality/i18n';
type Variant = 'quality' | 'inspection' | 'operations';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  /** Selects the fallback look of the original export so every screen renders as before. */
  variant?: Variant;
}

const DEFAULT_CLASS: Record<Variant, string> = {
  quality: 'w-full h-44 object-cover',
  inspection: 'w-full h-48 object-cover',
  operations: '',
};

export function ResilientImage({
  src,
  alt,
  className,
  fallbackLabel,
  variant = 'quality',
}: ResilientImageProps) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);
  const cls = className ?? DEFAULT_CLASS[variant];

  if (!src || failed) {
    const label = fallbackLabel || alt;
    if (variant === 'inspection') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`${cls} bg-surface-container-low border border-outline-variant flex flex-col items-center justify-center gap-1.5 p-4 text-center`}
        >
          <span className="material-symbols-outlined text-[32px] text-primary" aria-hidden="true">
            {t("construction")}
          </span>
          <span className="font-label text-label-sm text-on-surface-variant max-w-full truncate">{t(label)}</span>
        </div>
      );
    }
    if (variant === 'operations') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant border border-outline-variant p-3 text-center ${cls}`}
        >
          <span className="material-symbols-outlined text-[24px] text-primary mb-1" aria-hidden="true">
            {t("photo_camera")}
          </span>
          <span className="font-label text-xs text-on-surface-variant line-clamp-2">{t(label)}</span>
        </div>
      );
    }
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${cls} bg-gradient-to-br from-surface-container-low to-surface-variant flex flex-col items-center justify-center gap-2 p-4 text-center border border-outline-variant`}
      >
        <ImageOff className="w-6 h-6 text-outline" aria-hidden="true" />
        <span className="text-xs font-medium text-on-surface-variant">{t(label)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cls}
    />
  );
}
