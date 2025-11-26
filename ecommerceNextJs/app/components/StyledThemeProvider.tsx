"use client";

import { PropsWithChildren } from 'react';
import { ThemeProvider } from 'styled-components';

const baseTheme = {
  colors: {
    body: {
      default: '#f7f7fb',
      paper: '#ffffff',
      text: '#1f2937',
    },
    primary: {
      main: '#4F46E5',
    },
  },
  spacing: (n: number) => `${4 * n}px`,
  breakpoints: {
    sm: 600,
    md: 900,
    lg: 1200,
  },
} as const;

export default function StyledThemeProvider({ children }: PropsWithChildren) {
  return <ThemeProvider theme={baseTheme}>{children}</ThemeProvider>;
}
