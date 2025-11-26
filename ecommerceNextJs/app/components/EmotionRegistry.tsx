'use client';
import * as React from 'react';
import { useState } from 'react';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';
import createEmotionCache from '@/lib/createEmotionCache';

export default function EmotionRegistry({ children }: { children: React.ReactNode }) {
  // Create a per-request cache on the server, and a single cache on the client.
  const [cache] = useState(() => createEmotionCache());

  // Inject Emotion CSS into the server-rendered HTML.
  useServerInsertedHTML(() => {
    const inserted = (cache as any).inserted as Record<string, string>;
    const keys = Object.keys(inserted);
    if (keys.length === 0) return null;
    return (
      <style
        data-emotion={`${(cache as any).key} ${keys.join(' ')}`}
        dangerouslySetInnerHTML={{ __html: keys.map((k) => inserted[k]).join(' ') }}
      />
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
