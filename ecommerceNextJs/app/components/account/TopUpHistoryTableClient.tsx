"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
// import TableFooter from '@mui/material/TableFooter';
import { fetchTopUpHistory, fetchTopUpDetail } from '@/services/client/accountClient';
import type { TopUp } from '@/types/TopUp';
import RefreshIcon from '@mui/icons-material/Refresh';

function formatDate(iso?: string) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch { return iso; }
}

function statusColor(status?: string) {
  if (!status) return 'default';
  const s = status.toLowerCase();
  if (s === 'success') return 'success';
  if (s === 'failed' || s === 'error') return 'error';
  if (s === 'pending' || s === 'processing') return 'warning';
  return 'default';
}

export default function TopUpHistoryTableClient({ perPage = 15 }: { perPage?: number }) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<TopUp[]>([]);
  const [metadata, setMetadata] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<TopUp | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const hasNext = useMemo(() => {
    const m = metadata || {};
    if (typeof m.has_next_page === 'boolean') return m.has_next_page;
    if (m.current_page != null && m.last_page != null) return Number(m.current_page) < Number(m.last_page);
    // best effort fallback
    return rows.length % perPage === 0 && rows.length > 0;
  }, [metadata, rows.length, perPage]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadPage = useCallback(async (p: number, append = false) => {
    if (append) setLoadingMore(true); else setLoading(true);
    setError(null);
    try {
      const res = await fetchTopUpHistory(p, perPage);
      const data = (res as any)?.data ?? [];
      const items: TopUp[] = Array.isArray(data) ? (data as TopUp[]) : [];
      setMetadata((res as any)?.metadata || null);
      setPage(p);
      setRows(prev => append ? [...prev, ...items] : items);
    } catch (e: any) {
      setError(e?.message || 'Failed to load history');
    } finally { if (append) setLoadingMore(false); else setLoading(false); }
  }, [perPage]);

  // initial load
  useEffect(() => { loadPage(1, false); }, [loadPage]);

  const refresh = useCallback(() => { setRows([]); setMetadata(null); loadPage(1, false); }, [loadPage]);

  const onRowClick = useCallback(async (row: TopUp) => {
    setSelected(row); // open dialog with partial data immediately
    setDetailLoading(true);
    try {
      const res = await fetchTopUpDetail(row.id);
      const detail = (res as any)?.data;
      if (detail && typeof detail === 'object') {
        setSelected(detail as TopUp);
      }
    } catch {/* ignore */} finally { setDetailLoading(false); }
  }, []);

  const closeDialog = () => setSelected(null);

  // setup intersection observer for infinite scroll
  useEffect(() => {
    if (!sentinelRef.current) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && !loading && !loadingMore && hasNext) {
        // load next page and append
        const next = (page || 1) + 1;
        loadPage(next, true);
      }
    });
    observerRef.current.observe(sentinelRef.current);
    return () => { observerRef.current?.disconnect(); };
  }, [hasNext, loading, loadingMore, page, loadPage]);

  return (
    <Paper sx={{ p: 2, borderRadius: 3, boxShadow: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6">Top-up history</Typography>
        <Tooltip title="Refresh">
          <span>
            <IconButton onClick={refresh} disabled={loading} size="small" color="primary">
              {loading ? <CircularProgress size={18} /> : <RefreshIcon fontSize="small" />}
            </IconButton>
          </span>
        </Tooltip>
      </Box>
      {error && <Typography color="error" variant="body2" sx={{ mb: 1 }}>{error}</Typography>}
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 760 }}>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Method</TableCell>
              {/* <TableCell>Ref</TableCell> */}
              {/* <TableCell align="right">Prev</TableCell> */}
              {/* <TableCell align="right">New</TableCell> */}
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(r => (
              <TableRow
                key={r.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => onRowClick(r)}
              >
                <TableCell>{r.id}</TableCell>
                <TableCell>{r.amount}</TableCell>
                <TableCell><Chip size="small" label={r.status || '—'} color={statusColor(r.status) as any} /></TableCell>
                <TableCell>{r.payment_method || '—'}</TableCell>
                {/* <TableCell>{r.transaction_id || '—'}</TableCell> */}
                {/* <TableCell align="right">{r.previous_balance}</TableCell> */}
                {/* <TableCell align="right">{r.new_balance}</TableCell> */}
                <TableCell>{formatDate(r.created_at)}</TableCell>
              </TableRow>
            ))}
            {!loading && rows.length === 0 && (
              <TableRow><TableCell colSpan={8}><Typography variant="body2" color="text.secondary">No history found.</Typography></TableCell></TableRow>
            )}
            {loading && (
              <TableRow><TableCell colSpan={8}><Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}><CircularProgress size={28} /></Box></TableCell></TableRow>
            )}
            {/* Sentinel row for infinite scroll */}
            <TableRow>
              <TableCell colSpan={8}>
                <Box ref={sentinelRef} sx={{ height: 1 }} />
                {loadingMore && (
                  <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress size={22} />
                  </Box>
                )}
                {!hasNext && rows.length > 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', py: 1 }}>
                    Youve reached the end
                  </Typography>
                )}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Box>

      <Dialog open={!!selected} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>Top-up detail #{selected?.id}</DialogTitle>
        <DialogContent dividers>
          {detailLoading && <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}><CircularProgress size={24} /></Box>}
          {selected && !detailLoading && (
            <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: '1fr 1fr' }}>
              <Typography variant="body2"><strong>Amount:</strong> {selected.amount}</Typography>
              <Typography variant="body2"><strong>Status:</strong> {selected.status}</Typography>
              <Typography variant="body2"><strong>Method:</strong> {selected.payment_method}</Typography>
              <Typography variant="body2"><strong>Reference:</strong> {selected.transaction_id}</Typography>
              <Typography variant="body2"><strong>Previous balance:</strong> {selected.previous_balance}</Typography>
              <Typography variant="body2"><strong>New balance:</strong> {selected.new_balance}</Typography>
              <Typography variant="body2"><strong>Created:</strong> {formatDate(selected.created_at)}</Typography>
              <Typography variant="body2"><strong>Updated:</strong> {formatDate(selected.updated_at)}</Typography>
              {selected.note && <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}><strong>Note:</strong> {selected.note}</Typography>}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
