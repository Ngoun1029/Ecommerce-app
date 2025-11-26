import React from 'react';
import Box from '@mui/material/Box';
import { AppContainer, Header as RootHeader, Footer } from '@/components/common';

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RootHeader />
      <AppContainer>
        <Box sx={{px: 10}}>{children}</Box>
      </AppContainer>
      <Footer />
    </>
  );
}
