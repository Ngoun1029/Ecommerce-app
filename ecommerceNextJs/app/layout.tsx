import React from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
// Emotion SSR is handled inside the client `EmotionRegistry` used by `MuiProvider`.

import MuiProvider from '@/components/MuiProvider';
import StyledRegistry from '@/components/StyledRegistry';
import StyledThemeProvider from '@/components/StyledThemeProvider';
import { CartProvider } from '@/store/CartContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <StyledRegistry>
          <StyledThemeProvider>
            <CartProvider>
              <MuiProvider>
                  {children}
              </MuiProvider>
            </CartProvider>
          </StyledThemeProvider>
        </StyledRegistry>
      </body>
    </html>
  );
}
