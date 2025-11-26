'use client';
import React from 'react';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

export type Variants = {
  color?: string[];
  size?: string[];
};

export default function VariantSelectors({
  variants,
  onChange,
}: {
  variants?: Variants;
  onChange?: (sel: { color?: string; size?: string }) => void;
}) {
  const [selected, setSelected] = React.useState<{ color?: string; size?: string }>({});
  const choose = (k: 'color' | 'size', v: string) => {
    const next = { ...selected, [k]: v };
    setSelected(next);
    onChange?.(next);
  };
  if (!variants || (!variants.color && !variants.size)) return null;
  return (
    <Stack spacing={1.5}>
      {variants.color && variants.color.length > 0 && (
        <div>
          <Typography variant="subtitle2" gutterBottom>
            Color
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {variants.color.map((c) => (
              <Chip
                key={c}
                label={c}
                color={selected.color === c ? 'primary' : 'default'}
                onClick={() => choose('color', c)}
              />
            ))}
          </Stack>
        </div>
      )}
      {variants.size && variants.size.length > 0 && (
        <div>
          <Typography variant="subtitle2" gutterBottom>
            Size
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {variants.size.map((s) => (
              <Chip
                key={s}
                label={s}
                color={selected.size === s ? 'primary' : 'default'}
                onClick={() => choose('size', s)}
              />
            ))}
          </Stack>
        </div>
      )}
    </Stack>
  );
}
