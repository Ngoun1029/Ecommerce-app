"use client";
import React from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';
import { listAddresses, createAddress, updateAddress as updateAddr, deleteAddress as deleteAddr } from '@/services/client/addressClient';
import AddressForm from '@/components/account/AddressForm';
import AddAddressDialog from '@/components/account/AddAddressDialog';
import type { Address } from '@/types/Address';

type Props = {
  onSelected?: (id: number | string | undefined) => void;
  autoOpenIfMissing?: boolean;
};

export default function ShippingAddressSelector({ onSelected, autoOpenIfMissing = true }: Props) {
  const [loading, setLoading] = React.useState(false);
  const [addresses, setAddresses] = React.useState<Address[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | string | undefined>(undefined);
  const [editing, setEditing] = React.useState(false);
  const [openAdd, setOpenAdd] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const arr = await listAddresses();
      const list = Array.isArray(arr) ? (arr as Address[]) : [];
      setAddresses(list);
      const first = list[0];
      const id = first?.id as number | string | undefined;
      setSelectedId(id);
      onSelected?.(id);
      if ((!list || list.length === 0) && autoOpenIfMissing) setOpenAdd(true);
    } catch {
      setAddresses([]);
      setSelectedId(undefined);
      onSelected?.(undefined);
    } finally {
      setLoading(false);
    }
  }, [onSelected, autoOpenIfMissing]);

  React.useEffect(() => {
    load();
  }, [load]);

  const a = addresses[0];

  const handleUpdate = async (payload: any) => {
    if (!a?.id) return false;
    const res = await updateAddr(a.id, payload);
    if (res?.ok === false) return false;
    await load();
    setEditing(false);
    return true;
  };

  const handleDelete = async () => {
    if (!a?.id) return;
    if (!window.confirm('Delete your saved address?')) return;
    await deleteAddr(a.id);
    await load();
  };

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight={700}>Shipping Address</Typography>
        {addresses.length === 0 ? (
          <Button size="small" variant="contained" startIcon={<AddLocationAltIcon />} onClick={() => setOpenAdd(true)}>
            Add Address
          </Button>
        ) : (
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" startIcon={<EditIcon />} onClick={() => setEditing((e) => !e)}>
              {editing ? 'Cancel' : 'Edit'}
            </Button>
            <Button size="small" color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={handleDelete}>
              Delete
            </Button>
          </Stack>
        )}
      </Box>

      {loading ? (
        <Typography color="text.secondary">Loading…</Typography>
      ) : addresses.length === 0 ? (
        <Typography color="text.secondary">No saved address. Please add one to continue.</Typography>
      ) : editing ? (
        <AddressForm initial={{
          id: a.id,
          raw: a,
          address_line_1: a.address_line_1,
          address_line_2: a.address_line_2,
          city: a.city,
          stats: a.stats ?? a.state,
          country_code: a.country_code,
          postal_code: a.postal_code,
        }} onSubmit={handleUpdate} />
      ) : (
        <Box>
          <Typography fontWeight={700}>{a.address_line_1}</Typography>
          {a.address_line_2 ? (
            <Typography>{a.address_line_2}</Typography>
          ) : null}
          <Typography>
            {a.city}{a.stats || a.state ? `, ${a.stats ?? a.state}` : ''} {a.postal_code}
          </Typography>
          <Typography color="text.secondary">{a.country_code}</Typography>
          <Divider sx={{ my: 1.5 }} />
          <Typography variant="caption" color="text.secondary">
            You can keep only one address on file. Edit or delete as needed.
          </Typography>
        </Box>
      )}

      <AddAddressDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onCreated={async (payload: any) => {
          const res = await createAddress(payload);
          if (res?.ok === false) return false;
          await load();
          setOpenAdd(false);
          return true;
        }}
      />
    </Paper>
  );
}
