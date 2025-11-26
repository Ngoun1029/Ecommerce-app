import React from 'react';
import { Box, Typography } from '@mui/material';

export default function SectionHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 2 }}>
      <Box>
        {eyebrow ? (
          <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 1 }}>
            {eyebrow}
          </Typography>
        ) : null}
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
      </Box>
      {action ? <Box sx={{ ml: 2 }}>{action}</Box> : null}
    </Box>
  );
}
