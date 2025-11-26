"use client";
import React from 'react';
import dynamic from 'next/dynamic';

// Keep the same props shape as the client header
export type HeaderProps = {
  showCart?: boolean;
  showAccount?: boolean;
  /** Visual variant for different sections. Use 'account' for compact header in account pages. */
  variant?: 'default' | 'account';
  /** Optional initial user object provided by a server component (e.g., account layout) to avoid guest flash */
  initialUser?: unknown;
};

const HeaderClientLazy = dynamic(() => import('./HeaderClient'), {
  ssr: false,
  loading: () => (
    // Minimal, CSS-only skeleton to preserve layout without pulling MUI in SSR
    <header aria-busy="true">
      <div style={{ height: 64, borderBottom: '1px solid rgba(0,0,0,0.08)', background: '#F2F3F5' }} />
      <div style={{ height: 48, display: 'none' }} />
    </header>
  ),
});

export default function Header(props: HeaderProps) {
  // Ensure the very first client render matches the server fallback exactly,
  // then swap in the interactive header after mount. This avoids hydration
  // mismatches when the lazy chunk resolves during hydration and MUI/Emotion
  // injects styles.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <header aria-busy="true">
        <div style={{ height: 64, borderBottom: '1px solid rgba(0,0,0,0.08)', background: '#EBE8E6' }} />
        <div style={{ height: 48, display: 'none' }} />
      </header>
    );
  }
  return <HeaderClientLazy {...(props as any)} />;
}
