import React, { useEffect, useState } from 'react';
import { STITCH_IMAGES } from '../data/initialSalonData';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export function resolveSafeMediaUrl(src?: string): string | undefined {
  if (!src) return src;
  if (!src.startsWith('https://lh3.googleusercontent.com/aida/')) {
    return src;
  }
  if (src.includes('ALJJyrDAzmNt')) return STITCH_IMAGES.logo;
  if (src.includes('ALJJyrCXnGiig') || src.includes('ALJJyrBHcJjl')) {
    return STITCH_IMAGES.bridalMakeup;
  }
  if (src.includes('ALJJyrAOF_pG')) return STITCH_IMAGES.hairSpa;
  if (
    src.includes('ALJJyrCl0zcG') ||
    src.includes('ALJJyrA0dHXxd') ||
    src.includes('ALJJyrAWeCbY')
  ) {
    return STITCH_IMAGES.christmasPoster;
  }
  return STITCH_IMAGES.mummyFacial;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  ...rest
}: SafeImageProps) {
  const resolvedSrc = resolveSafeMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Sri Bounce Ladies Parlour'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-soft-blush-pink via-light-surface-container-low to-light-surface-container-high text-deep-plum p-4 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-royal-magenta text-2xl mb-1" aria-hidden="true">
          spa
        </span>
        <span className="font-decorative italic text-body-sm text-deep-plum line-clamp-2">
          {fallbackLabel || alt || 'Sri Bounce Ladies Parlour'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
