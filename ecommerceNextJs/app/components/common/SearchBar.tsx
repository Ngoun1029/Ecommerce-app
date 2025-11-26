// Reusable SearchBar component for e-commerce with typeahead suggestions
'use client';
import React, { useEffect, useRef, useState, useId } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { useRouter } from 'next/navigation';
import HistoryIcon from '@mui/icons-material/History';
import { getDisplayPrice } from '@/lib/price';

type Suggestion = {
  id: number;
  name: string;
  image?: string | { [key: string]: string };
  price?: string;
};

type RecentItem = { kind: 'recent'; query: string; key: string };
type Option = (Suggestion & { kind?: 'product' }) | RecentItem;

export default function SearchBar({
  onSearch,
  placeholder = 'Search products...',
}: {
  onSearch?: (query: string) => void;
  placeholder?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  const minChars = 2;

  const fetchSuggestions = async (q: string) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const res = await fetch(`/api/product/search?search=${encodeURIComponent(q)}&per_page=5`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const hasDataArray = (v: unknown): v is { data: unknown[] } =>
        typeof v === 'object' && v !== null && Array.isArray((v as { data?: unknown[] }).data);
      const arr = (Array.isArray(data) ? data : hasDataArray(data) ? data.data : []) as Array<
        Record<string, unknown>
      >;
      const mapped: Option[] = arr.map((p) => ({
        kind: 'product',
        id: Number(p.id as number | string),
        name: (p.name as string) ?? (p.title as string) ?? `#${p.id}`,
        image: p.image as Suggestion['image'],
        price: (() => {
          const v = getDisplayPrice(p as any);
          return Number.isFinite(v) ? v.toFixed(2) : undefined;
        })(),
      }));
      setOptions(mapped);
      setOpen(true);
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') {
        setOptions([]);
        setOpen(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const RECENT_KEY = 'recent_searches';
  const maxRecent = 8;

  const normalizeForStore = (s: string) =>
    s
      .trim()
      .replace(/[\s.]+$/g, '')
      .replace(/\s+/g, ' ');
  const normalizeForCompare = (s: string) => normalizeForStore(s).toLowerCase();

  const autoId = useId();

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const cleaned: string[] = [];
          for (const x of parsed) {
            if (typeof x !== 'string') continue;
            const display = normalizeForStore(x);
            const key = normalizeForCompare(x);
            if (!display || seen.has(key)) continue;
            seen.add(key);
            cleaned.push(display);
            if (cleaned.length >= maxRecent) break;
          }
          setRecent(cleaned);
          try {
            window.localStorage.setItem(RECENT_KEY, JSON.stringify(cleaned));
          } catch {}
        }
      }
    } catch {}
    return () => {
      setOpen(false);
      setOptions([]);
      if (abortRef.current) abortRef.current.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const saveRecent = (q: string) => {
    const display = normalizeForStore(q);
    if (!display) return;
    const key = normalizeForCompare(display);
    const filtered = recent.filter((r) => normalizeForCompare(r) !== key);
    let next = [display, ...filtered];
    if (next.length > maxRecent) next = next.slice(0, maxRecent);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  useEffect(() => {
    if (!mounted) return;
    if (!focused) {
      setOpen(false);
      return;
    }
    if (query.trim().length < minChars) {
      const recOptions: Option[] = recent.map((q, idx) => ({
        kind: 'recent',
        query: q,
        key: `r-${idx}-${q}`,
      }));
      setOptions(recOptions);
      setOpen(recOptions.length > 0);
      if (abortRef.current) abortRef.current.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(query.trim()), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, recent, mounted, focused]);

  const handleSearch = (q?: string) => {
    const val = (q ?? query).trim();
    if (!val) return;
    saveRecent(val);
    if (onSearch) onSearch(val);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Autocomplete<Option, false, false, true>
        id={autoId}
        fullWidth
        freeSolo
        open={open}
        onOpen={() => focused && options.length && setOpen(true)}
        onClose={(_, reason) => {
          if (reason === 'blur' || reason === 'escape') setOpen(false);
        }}
        options={options}
        loading={loading}
        getOptionLabel={(opt) =>
          typeof opt === 'string' ? opt : 'query' in opt ? opt.query : opt.name
        }
        filterOptions={(x) => x}
        inputValue={query}
        onInputChange={(_, v) => setQuery(v ?? '')}
        onChange={(_, value) => {
          if (!value) return;
          if (typeof value === 'string') {
            handleSearch(value);
          } else if ('query' in value) {
            setQuery(value.query);
            setOpen(false);
            handleSearch(value.query);
          } else {
            const prod = value as Suggestion;
            const qToSave = query.trim() || prod.name;
            if (qToSave) saveRecent(qToSave);
            setOpen(false);
            router.push(`/products/${prod.id}`);
          }
        }}
        noOptionsText={query.trim().length < minChars ? 'No recent searches' : 'No products found'}
        disablePortal
        renderOption={(props, option) => {
          // remove the auto-generated key from MUI props
          const { key, ...rest } = props;

          // ----- RECENT SEARCH -----
          if ('query' in option) {
            const idx = (props as any)['data-option-index'];
            const recentKey = (option as RecentItem).key || `recent-${(option as RecentItem).query}-${idx ?? '0'}`;
            return (
              <li
                key={option.key} // << your own key
                {...rest} // << safe, no key inside
                style={{
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <HistoryIcon fontSize="small" />
                <Typography
                  variant="body2"
                  sx={{
                    flexGrow: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {(option as RecentItem).query}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Recent
                </Typography>
              </li>
            );
          }

          // ----- PRODUCT -----
          const p = option as Suggestion;
          const img = typeof p.image === 'string' ? p.image : (p.image as any)?.src || (p.image as any)?.url || undefined;
          // const idx = (props as any)['data-option-index'];
          // const key = typeof p.id !== 'undefined' ? `p-${p.id}-${idx ?? '0'}` : `p-${p.name}-${idx ?? '0'}`;

          return (
            <li
              key={p.id} // << your own key
              {...rest} // << safe
              style={{
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Avatar src={img} alt={p.name} sx={{ width: 32, height: 32, borderRadius: 2 }}>
                {p.name?.[0]?.toUpperCase()}
              </Avatar>

              <Typography
                variant="body2"
                sx={{
                  flexGrow: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontWeight: 500,
                }}
              >
                {p.name}
              </Typography>

              {p.price && (
                <Typography variant="caption" color="text.secondary">
                  ${p.price}
                </Typography>
              )}
            </li>
          );
        }}
        sx={{
          '& .MuiInputBase-root': {
            borderRadius: 3,
            paddingRight: 0,
            backgroundColor: 'background.paper',
            transition: '0.2s',
          },
          '& .MuiOutlinedInput-root.Mui-focused': {
            boxShadow: '0 0 0 2px rgba(25,118,210,0.15)',
          },
          '& .MuiAutocomplete-paper': {
            borderRadius: 3,
          },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={placeholder}
            variant="outlined"
            size="small"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setOpen(false);
                handleSearch();
              }
            }}
            onFocus={() => {
              setFocused(true);
              if (options.length) setOpen(true);
            }}
            onBlur={() => {
              setTimeout(() => {
                setFocused(false);
                setOpen(false);
              }, 120);
            }}
            InputProps={{
              ...params.InputProps,
              sx: {
                borderRadius: 3,
                paddingRight: 0,
              },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    sx={{
                      p: 1.2,
                      borderRadius: 2,
                    }}
                    onClick={() => {
                      setOpen(false);
                      handleSearch();
                    }}
                  >
                    <SearchIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        )}
      />
    </Box>
  );
}
