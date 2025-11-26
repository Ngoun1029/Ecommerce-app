import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { AccountHeader } from '@/components/account';

type PaymentMethod = { id: string; brand: string; last4?: string; holder?: string; exp?: string };

export default async function PaymentMethodsPage() {
  // TODO: Wire to real payment method list
  const methods: PaymentMethod[] = [];
  return (
    <Box sx={{ px: 2, py: 4 }}>
      <AccountHeader
        title="Payment Methods"
        crumbs={[{ label: 'Account', href: '/account' }, { label: 'Payment Methods' }]}
        action={<Button variant="contained">Add New</Button>}
      />
      <Stack spacing={2}>
        {methods.length === 0 && (
          <Typography color="text.secondary">No payment methods yet.</Typography>
        )}
        {methods.map((m) => (
          <Paper
            key={m.id}
            sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Stack>
              <Typography fontWeight={700}>{m.holder || 'Card Holder'}</Typography>
              <Typography variant="body2" color="text.secondary">
                {m.brand} {m.last4 ? `•••• ${m.last4}` : ''} {m.exp ? ` • ${m.exp}` : ''}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button size="small" variant="outlined">
                Edit
              </Button>
              <Button size="small" color="error" variant="outlined">
                Remove
              </Button>
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}
