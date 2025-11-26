import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from 'next/link';
import RequestAsSeller from '../buyer/RequestAsSeller';

interface Crumb {
  label: string;
  href?: string;
}

export default function AccountHeader({
  title,
  crumbs,
  description,
  action,
}: {
  title: string;
  crumbs?: Crumb[];
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        mb: 3,
        display: {xs: 'block', md: 'flex' },
        flexDirection: 'column',
        p: { xs: 2, sm: 3 },
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 1,
      }}
    >
      {crumbs && crumbs.length > 0 && (
        <Breadcrumbs sx={{ mb: 1.5, fontSize: 13 }} aria-label="breadcrumb">
          {crumbs.map((c, idx) =>
            c.href ? (
              <Link
                key={idx}
                href={c.href}
                style={{
                  textDecoration: 'none',
                  color: 'text.secondary',
                  transition: '0.2s',
                }}
              >
                {c.label}
              </Link>
            ) : (
              <Typography key={idx} color="text.primary" fontWeight={500}>
                {c.label}
              </Typography>
            ),
          )}
        </Breadcrumbs>
      )}

      <Box
        sx={{
          display: { xs: 'block', md: 'flex' },
          justifyContent: 'space-between',
          flexDirection: 'row',
        }}
      >
        <Box
          sx={{
            display: { xs: 'block', md: 'flex' },
            justifyContent: 'space-between',
            flexDirection: 'column',
          }}
        >
          <Typography variant="h4" fontWeight={800}>
            {title}
          </Typography>
          {description && (
            <Typography color="text.secondary" sx={{ mt: 1, fontSize: 14, lineHeight: 1.5 }}>
              {description}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {action && <Box>{action}</Box>}
          
        </Box>
      </Box>
    </Box>
  );
}
