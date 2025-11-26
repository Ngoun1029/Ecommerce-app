'use client';
import React from 'react';
import { getAlternateImageCandidates } from '@/lib/media';

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string;
};

export default function ImageWithFallback({
  src,
  alt,
  fallbackSrc = '/image/iphone14.jpg',
  ...rest
}: Props) {
  const [attempt, setAttempt] = React.useState(0);
  const original = src ? String(src) : undefined;

  React.useEffect(() => {
    // reset attempts when src changes
    setAttempt(0);
  }, [original]);

  // attempt a set of candidates including protocol toggle and storage fallbacks
  const candidates: string[] = original ? getAlternateImageCandidates(original) : [];
  // Try the direct URL first, then the proxy, then alternates
  const list: string[] = [];
  if (original) list.push(original);
  if (original) {
    const proxy = `/api/image-proxy?url=${encodeURIComponent(original)}`;
    list.push(proxy);
  }
  for (const c of candidates) {
    if (!list.includes(c)) list.push(c);
  }
  // ensure fallback is last
  if (!list.includes(fallbackSrc)) list.push(fallbackSrc);

  // Cap attempts to avoid infinite retries
  const maxAttempts = Math.max(1, Math.min(8, list.length));
  const currentSrc = list[Math.min(attempt, maxAttempts - 1)];

  // Allow parent components to receive load/error events while preserving internal retry logic
  const {
    onLoad: parentOnLoad,
    onError: parentOnError,
    ...htmlProps
  } = rest as Partial<React.ImgHTMLAttributes<HTMLImageElement>>;

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setAttempt((s) => s + 1);
    if (typeof parentOnError === 'function') parentOnError(e);
  };

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (typeof parentOnLoad === 'function') parentOnLoad(e);
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading={htmlProps.loading ?? 'lazy'}
      decoding={htmlProps.decoding ?? 'async'}
      onError={handleError}
      onLoad={handleLoad}
      {...htmlProps}
    />
  );
}
