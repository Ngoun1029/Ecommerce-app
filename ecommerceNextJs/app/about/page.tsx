import { Box, Typography, Paper } from '@mui/material';
import type { Metadata } from 'next';
import { Header as RootHeader, Footer, AppContainer } from '@/components/common';

export const metadata: Metadata = {
  title: 'About Us – Sellora',
  description:
    'Learn about Sellora, our mission, values, and how we create a seamless shopping experience.',
};

export default function AboutPage() {
  return (
    <>
      <AppContainer>
        {/* Page Header */}
        <Box sx={{ textAlign: { xs: 'left', md: 'center' }, mb: 6 }}>
          <Typography
            variant="h3"
            fontWeight={800}
            sx={{ mb: 2, fontSize: { xs: 32, md: 40 } }}
          >
            About Exclusive
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 760, mx: 'auto', lineHeight: 1.7 }}
          >
            We're building a modern commerce platform that delivers speed, trust,
            and an amazing experience—from discovering products to checking out
            with confidence.
          </Typography>
        </Box>

        {/* Cards Section */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 4,
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              p: 4,
              borderRadius: 4,
              transition: '0.25s ease',
              '&:hover': {
                boxShadow: 4,
                transform: 'translateY(-4px)',
              },
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Our Mission
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              To empower shoppers and sellers with trusted tools, transparent pricing,
              and an effortless buying experience.
            </Typography>
          </Paper>

          <Paper
            variant="outlined"
            sx={{
              p: 4,
              borderRadius: 4,
              transition: '0.25s ease',
              '&:hover': {
                boxShadow: 4,
                transform: 'translateY(-4px)',
              },
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Quality & Value
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              A curated, high-quality catalog with fair deals and reliable delivery built
              around trust and consistency.
            </Typography>
          </Paper>

          <Paper
            variant="outlined"
            sx={{
              p: 4,
              borderRadius: 4,
              transition: '0.25s ease',
              '&:hover': {
                boxShadow: 4,
                transform: 'translateY(-4px)',
              },
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Customer First
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Your voice drives us. We listen, iterate quickly, and constantly look
              for ways to elevate your experience.
            </Typography>
          </Paper>
        </Box>
      </AppContainer>
    </>
  );
}
