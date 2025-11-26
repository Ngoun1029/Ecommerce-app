import { Box } from '@mui/material';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { HomeContent, HomeHero } from '@/components/home';
import { Header as RootHeader, Footer, AppContainer } from '@/components/common';

export const metadata: Metadata = {
  title: 'Shop the latest products',
  description: 'Discover flash deals, best sellers, and new arrivals on Sellora.',
};

export default async function HomePage() {
  const jar = await cookies();
  const hasLoggedIn = jar.get('logged_in')?.value === '1';
  const hasToken = Boolean(jar.get('access_token')?.value);
  const hasBootstrap = Boolean(jar.get('bootstrap_profile')?.value);
  const isLogged = hasLoggedIn || hasToken || hasBootstrap;

  return (
    <Box >
      <RootHeader />
      
      <AppContainer>
        
          {/* Optionally, you can add a HomeHero here for guest or logged-in view */}
          { !isLogged}

          <HomeContent hideCart={!isLogged} />
        
      </AppContainer>

      <Footer />
    </Box>
  );
}
