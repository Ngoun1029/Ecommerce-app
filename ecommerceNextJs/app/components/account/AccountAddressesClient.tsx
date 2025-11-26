'use client';
import React, { useEffect, useState } from 'react';
import { Box, Paper, Stack, Typography, IconButton, SvgIcon, Button, Divider } from '@mui/material';
import {
  listAddresses,
  createAddress,
  updateAddress as updateAddr,
  deleteAddress as deleteAddr,
} from '@/services/client/addressClient';
import { AddressForm, AddAddressDialog } from '@/components/account';
import { PageToast } from '@/components/common';
import { Delete, Edit } from '@mui/icons-material';

type AddressType = any;

export default function AccountAddressesClient({
  initialAddresses,
}: {
  initialAddresses?: AddressType[];
}) {
  const [addresses, setAddresses] = useState(initialAddresses || []);
  const [selected, setSelected] = useState<AddressType | undefined>();
  const [openAdd, setOpenAdd] = useState(false);

  useEffect(() => {
    setAddresses(initialAddresses || []);
  }, [initialAddresses]);

  const handleAddressSubmit = async (payload: AddressType) => {
    try {
      const augmented = { ...payload };

      if (payload?.id != null) {
        if (!augmented.country_code && selected?.raw?.country_code) {
          augmented.country_code = selected.raw.country_code;
        }
        if (!augmented.stats && augmented.state) {
          augmented.stats = augmented.state;
        }
      }

      const result =
        payload?.id != null
          ? await updateAddr(payload.id, augmented)
          : await createAddress(augmented);

      if (result?.ok !== false) {
        setAddresses(await listAddresses());
        setSelected(undefined);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleDelete = async (id: string | number) => {
    const res = await deleteAddr(id);
    if (res?.ok !== false) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <Box>
      <PageToast />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 4,
        }}
      >
        {/* Saved list */}
        <Paper
          sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            background: 'background.paper',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mb: 2,
            }}
          >
            <Typography variant="h6" fontWeight={800}>
              Saved Addresses
            </Typography>

            <Button
              variant="contained"
              size="small"
              onClick={() => setOpenAdd(true)}
              sx={{ borderRadius: 2 }}
            >
              Add Address
            </Button>
          </Box>

          <Divider sx={{ mb: 2 }} />

          <Stack spacing={2}>
            {addresses.length === 0 && (
              <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                No addresses added yet.
              </Typography>
            )}

            {addresses.map((a) => (
              <Paper
                key={a.id}
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  transition: '0.25s ease',
                  '&:hover': {
                    boxShadow: 3,
                    borderColor: 'primary.main',
                  },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box sx={{ pr: 1 }}>
                    <Typography fontWeight={700}>{a.full_name || a.label || 'Address'}</Typography>

                    <Typography variant="body2" color="text.secondary">
                      {[a.line1, a.line2].filter(Boolean).join(', ')}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {[a.city, a.state, a.postal_code].filter(Boolean).join(', ')}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {a.country}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: 'auto',
                      gap: 1,
                    }}
                  >
                    <IconButton size="small" onClick={() => setSelected(a)}>
                      <Edit />
                    </IconButton>

                    <IconButton size="small" onClick={() => handleDelete(a.id)}>
                      <Delete/>
                    </IconButton>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Stack>
        </Paper>

        {/* Edit panel */}
        <Paper
          sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            background: 'background.paper',
          }}
        >
          <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
            Edit Address
          </Typography>

          <AddressForm initial={selected} onSubmit={handleAddressSubmit} />
        </Paper>
      </Box>

      <AddAddressDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onCreated={async (payload) => {
          const res = await createAddress(payload);
          if (res?.ok !== false) {
            setAddresses(await listAddresses());
            setOpenAdd(false);
            return true;
          }
          return false;
        }}
      />
    </Box>
  );
}
