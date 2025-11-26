"use client";
import React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import SellerOrderDetailDialog from './SellerOrderDetailDialog';
import IconButton from '@mui/material/IconButton';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

function formatCurrency(value: any) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!isFinite(num)) return '—';
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export default function uwq12SellerOrderItemsTable({ items }: { items: Array<Record<string, any>> }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedItemId, setSelectedItemId] = React.useState<number | null>(null);

  const openDetail = (itemId: number) => {
    setSelectedItemId(itemId);
    setDialogOpen(true);
    if (process.env.NODE_ENV !== 'production') {
      console.log('[SellerOrderItemsTable] open detail for item id:', itemId);
    }
  };
  const closeDetail = () => {
    setDialogOpen(false);
    setSelectedItemId(null);
  };

  if (!items?.length) return <Typography color="text.secondary">No orders yet.</Typography>;
  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell>Buyer / Product</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Total / Line</TableCell>
              <TableCell align="center">Detail</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((it) => {
              // Navigate using order-item primary id; backend detail endpoint expects item id
              const order = (it as any).order || {};
              const buyer = order?.buyer?.user?.full_name || order?.buyer?.full_name || order?.buyer_name || '-';
              const status = order.status ?? (it as any).status ?? '-';
              const date = order.created_at || (it as any).created_at;
              const lineTotal = (it as any).sub_total ?? (it as any).subtotal ?? (it as any).line_total ?? (it as any).price ?? 0;
              const imgObj = (it as any).product?.image && typeof (it as any).product.image === 'object' ? (it as any).product.image : null;
              const img = imgObj ? String(Object.values(imgObj)[0] ?? '') : '';
              const itemId = (it as any).id; // order-item primary key
              const displayOrderId = order.id ?? (it as any).order_id ?? null; // actual parent order id (for reference)
              return (
                <TableRow
                  key={String(itemId)}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => openDetail(itemId)}
                >
                  <TableCell>
                    <Typography component="span" fontWeight={600}>{String(itemId ?? '-')}</Typography>
                    
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {img ? (
                        <Avatar src={img} variant="square" sx={{ width: 28, height: 28 }} />
                      ) : (
                        <Avatar variant="square" sx={{ width: 28, height: 28 }}>P</Avatar>
                      )}
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={600} noWrap>{(it as any).product?.name ?? 'Product'}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {buyer}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={String(status)} />
                  </TableCell>
                  <TableCell>{date ? new Date(date).toLocaleDateString() : '-'}</TableCell>
                  <TableCell align="right">{formatCurrency(lineTotal)}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); openDetail(itemId); }} aria-label={`View item ${itemId}`}>
                      <VisibilityOutlinedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <SellerOrderDetailDialog
        open={dialogOpen}
        orderId={selectedItemId ?? undefined}
        onClose={closeDetail}
      />
    </Paper>
  );
}
