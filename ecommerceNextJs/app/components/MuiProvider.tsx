'use client';
import * as React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import EmotionRegistry from './EmotionRegistry';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4F46E5', // Admin primary (indigo)
      contrastText: '#fff',
    },
    secondary: {
      main: '#6366F1', // Lighter indigo for gradients
    },
    error: {
      main: '#EF4444', // Red for errors/logout
    },
    background: {
      default: '#f3f4f6', // Admin bg
      paper: '#fff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#6B7280',
    },
    divider: '#E5EAF2',
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: [
      'Inter',
      'Geist',
      'Geist Sans',
      'Geist Mono',
      'Roboto',
      'Arial',
      'sans-serif',
    ].join(','),
    fontWeightBold: 700,
    fontWeightMedium: 600,
    fontWeightRegular: 400,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
          color: '#fff',
          '&:hover': {
            background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: '#fff',
          borderRight: '1px solid #E5EAF2',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#fff',
          borderBottom: '1px solid #E5EAF2',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          backgroundColor: '#4F46E5',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          margin: '4px 0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
  },
});

export default function MuiProvider({ children }: { children: React.ReactNode }) {
  return (
    <EmotionRegistry>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </EmotionRegistry>
  );
}
