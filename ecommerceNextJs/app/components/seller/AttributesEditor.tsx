'use client';
import React, { useState } from 'react';
import useSellerApi from '@/services/client/useSellerApi';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

type Attrs = { color?: string[]; size?: string[] };

export default function AttributesEditor({
  id,
  initial,
  onUpdated,
}: {
  id: number | string;
  initial?: Attrs;
  onUpdated?: (data: unknown) => void;
}) {
  const [originalColors, setOriginalColors] = useState<string[]>(initial?.color || []);
  const [originalSizes, setOriginalSizes] = useState<string[]>(initial?.size || []);
  const [colors, setColors] = useState<string[]>(initial?.color || []);
  const [sizes, setSizes] = useState<string[]>(initial?.size || []);
  const { loading: busy, toast, call, success, closeToast } = useSellerApi();

  const save = async () => {
    try {
      // Backend expects both old_* and new lists sometimes
      // 1st attempt: minimal JSON (color + size) since Postman success payload only shows those final arrays
      const primaryBody = {
        color: colors,
        size: sizes,
        old_color: originalColors,
        old_size: originalSizes,
      };
      const { updateProductAttributesClient, getSellerProductEditClient } = await import(
  '@/services/client/sellerClient'
      );
      const resJson = await call(updateProductAttributesClient, id, primaryBody);
      success('Attributes updated');
      // Update local baseline to the server's latest values to avoid reverting on next update
      try {
        const updated =
          resJson && typeof resJson === 'object' && 'data' in (resJson as Record<string, unknown>)
            ? (resJson as Record<string, unknown>).data
            : (resJson as unknown);
        const nextColors =
          updated &&
          typeof updated === 'object' &&
          Array.isArray((updated as Record<string, unknown>).color)
            ? ((updated as Record<string, unknown>).color as string[])
            : colors;
        const nextSizes =
          updated &&
          typeof updated === 'object' &&
          Array.isArray((updated as Record<string, unknown>).size)
            ? ((updated as Record<string, unknown>).size as string[])
            : sizes;
        setColors(nextColors);
        setSizes(nextSizes);
        setOriginalColors(nextColors);
        setOriginalSizes(nextSizes);
      } catch {
        setOriginalColors(colors);
        setOriginalSizes(sizes);
      }
      // Optional: notify parent and also refresh canonical edit payload
      try {
        const refreshed = await call(getSellerProductEditClient, id);
        if (refreshed && typeof refreshed === 'object') {
          const d = refreshed as Record<string, unknown>;
          const attrs = d['attributes'] as Record<string, unknown> | undefined;
          if (attrs) {
            const nextColors = Array.isArray(attrs.color) ? (attrs.color as string[]) : colors;
            const nextSizes = Array.isArray(attrs.size) ? (attrs.size as string[]) : sizes;
            setColors(nextColors);
            setSizes(nextSizes);
            setOriginalColors(nextColors);
            setOriginalSizes(nextSizes);
          }
        }
        onUpdated?.(refreshed);
      } catch {
        /* ignore */
      }
    } catch (e) {
      // call() already surfaced an error toast; no further action required
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Snackbar
        open={toast.open}
        autoHideDuration={2000}
        onClose={() => closeToast()}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => closeToast()} severity={toast.severity || 'success'} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
        Attributes
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Colors
      </Typography>
      <TextField
        size="small"
        placeholder="Add color and press Enter"
        onKeyDown={(e) => {
          const input = e.target as HTMLInputElement;
          if (e.key === 'Enter' && input.value.trim()) {
            e.preventDefault();
            setColors([...colors, input.value.trim()]);
            input.value = '';
          }
        }}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ my: 1 }}>
        {colors.map((c, idx) => (
          <Chip
            key={`${c}-${idx}`}
            label={c}
            onDelete={() => setColors(colors.filter((_, i) => i !== idx))}
          />
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Sizes
      </Typography>
      <TextField
        size="small"
        placeholder="Add size and press Enter"
        onKeyDown={(e) => {
          const input = e.target as HTMLInputElement;
          if (e.key === 'Enter' && input.value.trim()) {
            e.preventDefault();
            setSizes([...sizes, input.value.trim()]);
            input.value = '';
          }
        }}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ my: 1 }}>
        {sizes.map((s, idx) => (
          <Chip
            key={`${s}-${idx}`}
            label={s}
            onDelete={() => setSizes(sizes.filter((_, i) => i !== idx))}
          />
        ))}
      </Stack>
      <Button onClick={save} variant="contained" disabled={busy}>
        {busy ? 'Saving…' : 'Save'}
      </Button>
    </Paper>
  );
}
