import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

export default function SellerSettingsPage() {
  return (
    <Box>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
        Account Settings
      </Typography>
      <Typography color="text.secondary">
        Manage your store profile, address, and preferences. (Coming soon)
      </Typography>
    </Box>
  );
}
