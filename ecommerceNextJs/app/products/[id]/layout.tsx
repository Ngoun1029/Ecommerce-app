import React from 'react';
import Box from '@mui/material/Box';
import { AppContainer, Header as RootHeader, Footer } from '@/components/common';

export default function ProductDetailLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* <RootHeader /> */}
      <AppContainer>
        <Box>{children}</Box>
      </AppContainer>
      {/* <Footer /> */}
    </>
  );
}
