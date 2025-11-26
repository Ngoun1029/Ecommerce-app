'use client';
import React from 'react';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import Stack from '@mui/material/Stack';

export default function QuantitySelector({
  value = 1,
  onChange,
  min = 1,
  max,
}: {
  value?: number;
  onChange?: (v: number) => void;
  min?: number;
  max?: number;
}) {
  const [qty, setQty] = React.useState<number>(Math.max(min, value));
  React.useEffect(() => setQty(Math.max(min, value)), [value, min]);
  const set = (v: number) => {
    const next = Math.max(min, max ? Math.min(max, v) : v);
    setQty(next);
    onChange?.(next);
  };
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <IconButton size="small" onClick={() => set(qty - 1)} aria-label="Decrease">
        <RemoveIcon fontSize="small" />
      </IconButton>
      <TextField
        size="small"
        type="number"
        value={qty}
        onChange={(e) => set(Number(e.target.value))}
        inputProps={{ min, max, style: { textAlign: 'center', width: 56 } }}
      />
      <IconButton size="small" onClick={() => set(qty + 1)} aria-label="Increase">
        <AddIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}
