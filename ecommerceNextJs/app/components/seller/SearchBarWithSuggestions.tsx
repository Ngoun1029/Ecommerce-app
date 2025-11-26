"use client";

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { TextField, Autocomplete } from '@mui/material';

type SearchBarWithSuggestionsProps<T> = {
  placeholder?: string;
  fetchSuggestions: (query: string) => Promise<T[]>;
  getOptionLabel: (option: T) => string;
  onSelect: (option: T) => void;
  onSearch?: (query: string) => void;
};

export default function SearchBarWithSuggestions<T>(props: SearchBarWithSuggestionsProps<T>) {
  const { placeholder, fetchSuggestions, getOptionLabel, onSelect, onSearch } = props;
  const [options, setOptions] = useState<T[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Close suggestions when route/search changes
  useEffect(() => {
    setOpen(false);
    setOptions([]);
    try { inputRef.current?.blur(); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  const handleInputChange = async (_: any, value: string) => {
    setInputValue(value);
    const q = value?.trim() ?? '';
    if (q.length < 2) {
      setOptions([]);
      setOpen(false);
      return;
    }
    const res = await fetchSuggestions(value);
    const list = Array.isArray(res) ? res : [];
    setOptions(list as T[]);
    setOpen(list.length > 0);
  };

  // Util: robustly parse various string/number price fields
  const toNumber = (v: any): number | undefined => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === 'number') return isFinite(v) ? v : undefined;
    const s = String(v);
    const cleaned = s.replace(/[,\s]/g, '').replace(/[^0-9.\-]/g, '');
    const n = Number(cleaned);
    return isFinite(n) ? n : undefined;
  };

  const pickAmount = (opt: any): number | undefined => {
    if (!opt || typeof opt !== 'object') return undefined;
    const candidates: any[] = [
      opt.sub_total,
      opt.total,
      opt.amount,
      opt.price && opt.quantity ? toNumber(opt.price) && toNumber(opt.quantity) ? toNumber(opt.price)! * toNumber(opt.quantity)! : undefined : undefined,
      opt.order?.total_amount,
      opt.order?.amount,
      opt.order?.total,
      opt.product?.price && opt.quantity ? toNumber(opt.product.price) && toNumber(opt.quantity) ? toNumber(opt.product.price)! * toNumber(opt.quantity)! : undefined : undefined,
    ];
    for (const c of candidates) {
      const n = toNumber(c);
      if (typeof n === 'number' && isFinite(n) && n > 0) return n;
    }
    return undefined;
  };

  const formatCurrency = (value?: number | null) => {
    if (typeof value !== 'number' || !isFinite(value)) return null;
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    } catch {
      return `$${value.toFixed(2)}`;
    }
  };

  return (
    <Autocomplete
      freeSolo
      open={open}
      onOpen={() => {
        // Prevent reopening immediately after selecting an item
        if (inputRef.current?.getAttribute("data-ignore-focus") === "1") {
          return;
        }
        setOpen(true);
      }}
      onClose={() => { setOpen(false); setOptions([]); }}
      openOnFocus
      blurOnSelect
      disablePortal
      filterOptions={(x) => x}
      options={options}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        return getOptionLabel(option as T);
      }}
      renderOption={(props, option) => {
        const anyOpt: any = option as any;
        const img = anyOpt?.image;
        const src = typeof img === 'string' ? img : img && typeof img === 'object' ? Object.values(img)[0] : null;
        const amount = pickAmount(anyOpt);
        const priceText = formatCurrency(amount);

        const p = props as any || {};
        const { key, ...rest } = p;
        const idx = typeof p['data-option-index'] !== 'undefined' ? p['data-option-index'] : undefined;
        const computedKey =
          anyOpt?.id ??
          anyOpt?.order_item_id ??
          anyOpt?.order_id ??
          (typeof idx !== 'undefined' ? `i-${idx}` : `${getOptionLabel(option as T)}-${String(JSON.stringify(anyOpt).length)}`);

        return (
          <li
            key={String(computedKey)}
            {...rest}
            onClick={(e) => {
              // Preserve MUI internal behaviors
              if (typeof (props as any)?.onClick === 'function') (props as any).onClick(e);

              // Force close the list
              setOpen(false);
              setOptions([]);

              // 🔥 Prevent re-open on focus
              inputRef.current?.setAttribute("data-ignore-focus", "1");

              // Blur AFTER click
              setTimeout(() => {
                try { inputRef.current?.blur(); } catch {}
                inputRef.current?.removeAttribute("data-ignore-focus");
              }, 0);

              // Notify parent immediately to open the order detail dialog
              try { onSelect(anyOpt as T); } catch {}
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                {src ? (
                  <img src={String(src)} alt={String(anyOpt?.name || '')} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: 6, background: '#f3f4f6' }} />
                )}
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <div style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getOptionLabel(option as T)}</div>
                  {anyOpt?.category?.name ? (
                    <div style={{ fontSize: 12, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(anyOpt.category.name)}</div>
                  ) : null}
                </div>
              </div>
              {priceText ? (
                <div style={{ fontSize: 12, color: '#6b7280', marginLeft: 8, whiteSpace: 'nowrap' }}>{priceText}</div>
              ) : null}
            </div>
          </li>
        );
      }}
      onInputChange={handleInputChange}
      onChange={(_, value) => {
        // Close dropdown
        setOpen(false);
        setOptions([]);

        try { inputRef.current?.blur(); } catch {}

        if (value) onSelect(value as T);
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          inputRef={inputRef}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setOpen(false);
              setOptions([]);
              try { inputRef.current?.blur(); } catch {}
              if (onSearch) onSearch(inputValue);
            }
          }}
          size="small"
          fullWidth
        />
      )}
    />
  );
}
