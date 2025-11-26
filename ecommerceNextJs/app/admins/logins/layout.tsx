'use client';

import { ReactNode } from 'react';
import { Box, Typography, Paper, Card, CardContent } from '@mui/material';
import { styled } from '@mui/material/styles';

// Styled Components
const RootContainer = styled(Box)({
  display: 'flex',
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)',
});

const LeftPanel = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  background: 'white',
  padding: '40px 60px',
  maxWidth: '600px',
});

const RightPanel = styled(Box)({
  flex: 1,
  background: 'linear-gradient(135deg, #4F46E5 0%, #5B52E5 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '60px',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    width: '500px',
    height: '500px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '50%',
    top: '-200px',
    right: '-200px',
  },
});

const ContentContainer = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  maxWidth: '440px',
  margin: '0 auto',
  width: '100%',
});

const DashboardPreview = styled(Paper)({
  background: 'white',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  zIndex: 1,
  maxWidth: '600px',
});

const PreviewCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'featured',
})<{ featured?: boolean }>(({ featured }) => ({
  background: featured ? 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' : '#f9fafb',
  color: featured ? 'white' : 'inherit',
  height: '100%',
  borderRadius: 16,
  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
  overflow: 'hidden',
}));

interface LoginLayoutProps {
  children: ReactNode;
}

export default function LoginLayout({ children }: LoginLayoutProps) {
  return (
    <RootContainer>
      {/* Left Panel */}
      <LeftPanel>
        <Typography variant="h5" fontWeight={600}>
          Exclusive
        </Typography>
        <ContentContainer>{children}</ContentContainer>
      </LeftPanel>

      {/* Right Panel */}
      <RightPanel>
        <Box sx={{ maxWidth: '600px', zIndex: 1 }}>
          <Typography
            variant="h3"
            fontWeight={700}
            color="white"
            gutterBottom
            sx={{ lineHeight: 1.2 }}
          >
            Effortlessly manage your team and operations.
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 5 }}>
            Log in to access your CRM dashboard and manage your team.
          </Typography>

          {/* Dashboard Preview */}
          <DashboardPreview>
            <Box
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(3, 1fr)',
              }}
              gap={2}
            >
              {/* Total Sales */}
              <PreviewCard featured>
                <CardContent>
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    Total Sales
                  </Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ my: 1 }}>
                    $189,374
                  </Typography>
                  <Box
                    sx={{
                      display: 'inline-block',
                      background: 'rgba(255, 255, 255, 0.2)',
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="caption" fontWeight={600}>
                      +24%
                    </Typography>
                  </Box>
                </CardContent>
              </PreviewCard>

              {/* Chat Performance */}
              <PreviewCard>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Chat Performance
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                    00:01:30
                  </Typography>
                </CardContent>
              </PreviewCard>

              {/* Sales Overview */}
              <PreviewCard>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Sales Overview
                  </Typography>
                  <Box sx={{ height: 40, mt: 2 }}>
                    <svg width="100%" height="100%" viewBox="0 0 100 40">
                      <polyline
                        points="0,30 20,25 40,28 60,15 80,18 100,10"
                        fill="none"
                        stroke="#4F46E5"
                        strokeWidth="2"
                      />
                    </svg>
                  </Box>
                </CardContent>
              </PreviewCard>

              {/* Total Profit */}
              <PreviewCard>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Total Profit
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                    $25,684
                  </Typography>
                </CardContent>
              </PreviewCard>

              {/* Sales Categories */}
              <Box sx={{ gridColumn: 'span 2' }}>
                <PreviewCard>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ width: 120, height: 120, position: 'relative', mx: 'auto', mt: 2 }}>
                      <svg width="120" height="120" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="40" fill="none" stroke="#E0E7FF" strokeWidth="20" />
                        <circle
                          cx="60"
                          cy="60"
                          r="40"
                          fill="none"
                          stroke="#4F46E5"
                          strokeWidth="20"
                          strokeDasharray="188 251"
                          transform="rotate(-90 60 60)"
                        />
                      </svg>
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          textAlign: 'center',
                        }}
                      >
                        <Typography variant="h6" fontWeight={700}>
                          6,248
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Units
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </PreviewCard>
              </Box>

              {/* Product Transaction */}
              <Box sx={{ gridColumn: 'span 3' }}>
                <PreviewCard>
                  <CardContent>
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      Product Transaction
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      {[1, 2, 3, 4].map((item) => (
                        <Box
                          key={item}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            py: 0.5,
                          }}
                        >
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: '#4F46E5',
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            Transaction #{item}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </PreviewCard>
              </Box>
            </Box>
          </DashboardPreview>
        </Box>
      </RightPanel>
    </RootContainer>
  );
}
