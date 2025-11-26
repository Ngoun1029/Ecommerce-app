"use client";
import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import HistoryIcon from '@mui/icons-material/History';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';
import { useRouter } from 'next/navigation';
import { searchSellerOrdersClient } from '@/services/client/sellerClient';

type Suggestion = {
  id: number;
  label: string;
  subtitle?: string;
  date?: string;
  // numeric amount used for price display
  amount?: number;
};

export default function OrderSearchBar({
  onSearch,
  placeholder = 'Search orders, buyer, product...',
  defaultValue = '',
  perPage = 15,
}: {
  onSearch?: (q: string) => void;
  placeholder?: string;
  defaultValue?: string;
  perPage?: number;
}) {
  const [query, setQuery] = useState(defaultValue || '');
  const [options, setOptions] = useState<Array<Suggestion | { kind: 'recent'; query: string; key: string }>>([]);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const minChars = 2;

  const fetchSuggestions = async (q: string) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
  setOpen(true);
    try {
      const raw = await searchSellerOrdersClient({ search: q, per_page: 5, signal: controller.signal });
      console.log('[OrderSearchBar] API raw:', raw);
      const mapped = raw.map((o: any) => {
        const order = (o.order ?? o) as Record<string, any>;
        // Prefer order-item id for navigation to detail; fall back to order id
        const id = Number(o.id ?? o.order_item_id ?? order?.order_item_id ?? order?.id ?? o.order_id ?? 0);
        const buyerName =
          order?.buyer?.user?.full_name ?? order?.buyer?.full_name ?? o?.buyer_name ?? undefined;
        const productName = (o.product && (o.product.name || o.product.title)) ?? undefined;
        // Derive a numeric amount for display. Prefer order total_amount, then item sub_total,
        // then attempt to compute price * quantity.
        const totalRaw = order?.total_amount ?? o.sub_total ?? o.total ?? undefined;
        let amount: number | undefined = undefined;
        if (totalRaw !== undefined && totalRaw !== null && String(totalRaw).length) {
          const n = Number(totalRaw);
          amount = isFinite(n) ? n : undefined;
        }
        if (amount === undefined) {
          const qty = Number(o.quantity ?? order?.quantity ?? 0);
          const price = Number(o.price ?? order?.price ?? 0);
          const calc = qty * price;
          if (isFinite(calc) && calc > 0) amount = calc;
        }
        const date = order?.created_at ?? o.created_at ?? undefined;
        const label = order?.order_no ? `#${order.order_no}` : `Order #${id}`;
        const subtitleParts: string[] = [];
        if (buyerName) subtitleParts.push(String(buyerName));
        if (productName) subtitleParts.push(String(productName));
        return {
          id,
          label,
          subtitle: subtitleParts.length ? subtitleParts.join(' · ') : undefined,
          amount,
          date: date ? String(date) : undefined,
        } as Suggestion;
      });
      console.log('[OrderSearchBar] mapped:', mapped);
      setOptions(mapped);
      setOpen(focused && mapped.length > 0);
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') {
        // Only log aborts, do not treat as error
        console.log('[OrderSearchBar] fetch aborted');
        return;
      }
      console.error('[OrderSearchBar] fetch error:', e);
      setOptions([]);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = query.trim();
    if (q.length < minChars) {
      setOptions([]);
      setOpen(false);
      if (abortRef.current) abortRef.current.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(q), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, focused]);

  const handleSearch = (q?: string) => {
    const val = (q ?? query).trim();
    if (!val) return;
    // no recent persistence; keep UX simple and non-sticky
    if (onSearch) onSearch(val);
    // default behavior: navigate to server-side orders listing with the query
    router.push(`/seller/orders?search=${encodeURIComponent(val)}&per_page=${perPage}`);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Autocomplete<any, false, false, true>
        fullWidth
        freeSolo
        open={(open || loading) && focused}
        onOpen={() => {
          if (options.length && focused) setOpen(true);
        }}
        onClose={() => setOpen(false)}
        options={options}
        loading={loading}
        noOptionsText={loading ? 'Searching...' : 'No orders found'}
        loadingText="Loading..."
        getOptionLabel={(opt) => (typeof opt === 'string' ? opt : 'query' in opt ? opt.query : (opt as Suggestion).label)}
        filterOptions={(x) => x}
        onChange={(_, value) => {
          if (!value) return;
          if (typeof value === 'string') {
            handleSearch(value);
            return;
          }
          if ('query' in value) {
            setQuery((value as any).query);
            setOpen(false);
            handleSearch((value as any).query);
          } else {
            const v = value as Suggestion;
            router.push(`/seller/orders/${v.id}`);
          }
        }}
        renderOption={(props, option) => {
          if ('query' in option) {
            const r = option as { kind: 'recent'; query: string; key: string };
            return (
              <li {...props} key={r.key}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                  <HistoryIcon fontSize="small" />
                  <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.query}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Recent
                  </Typography>
                </Stack>
              </li>
            );
          } else {
            const p = option as Suggestion;
            const formatCurrency = (value?: number) => {
              if (typeof value !== 'number' || !isFinite(value)) return undefined;
              try {
                return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
              } catch {
                return `$${value.toFixed(2)}`;
              }
            };
            const priceText = formatCurrency(p.amount);
            return (
              <li {...props} key={p.id}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                  <Avatar sx={{ width: 32, height: 32 }}>{String(p.label ?? '').slice(0, 2)}</Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.label}
                    </Typography>
                    {p.subtitle && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {p.subtitle}
                      </Typography>
                    )}
                  </Box>
                  {priceText && (
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1, whiteSpace: 'nowrap' }}>
                      {priceText}
                    </Typography>
                  )}
                </Stack>
              </li>
            );
          }
        }}
        inputValue={query}
        onInputChange={(_, v) => setQuery(v)}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={placeholder}
            size="small"
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setOpen(false);
            }}
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {params.InputProps.endAdornment}
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => handleSearch()} aria-label="search orders">
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                </>
              ),
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
        )}
        slotProps={{
          popper: {
            sx: { zIndex: 1300 },
          } as any,
          paper: {
            sx: { maxHeight: 320 },
          } as any,
        }}
      />
    </Box>
  );
}
