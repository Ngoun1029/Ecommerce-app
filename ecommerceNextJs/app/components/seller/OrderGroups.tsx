import React from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Link from 'next/link';

function formatMoney(v: unknown) {
  const n = Number(v as any);
  if (!Number.isFinite(n)) return '-';
  return `$${n.toFixed(2)}`;
}

export default function OrderGroups({
  groupedOrders,
}: {
  groupedOrders: Array<{ order: Record<string, any>; items: Array<Record<string, any>> }>;
}) {
  if (!groupedOrders || groupedOrders.length === 0) {
    return <Typography color="text.secondary">No orders yet.</Typography>;
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {groupedOrders.map(({ order, items }) => {
        const orderId = order?.id ?? '—';
        const status = order?.status ?? 'unknown';
        const buyerName = order?.buyer?.user?.full_name ?? order?.buyer?.user?.full_name ?? 'Buyer';
        const created = order?.created_at ? new Date(order.created_at).toLocaleString() : '—';
        const total = items.reduce((s, it) => s + Number(it.sub_total ?? it.price ?? 0), 0);

        return (
          <Paper key={String(orderId)} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>{String(orderId).slice(0, 2)}</Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    <Link href={`/seller/orders/${orderId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      Order #{orderId}
                    </Link>
                  </Typography>
                  <Typography color="text.secondary" variant="caption">
                    {buyerName} • {created}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Chip label={status} color={status === 'pending' ? 'warning' : status === 'canceled' ? 'default' : 'success'} />
                <Typography sx={{ fontWeight: 700 }}>{formatMoney(total)}</Typography>
              </Box>
            </Box>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Attributes</TableCell>
                  <TableCell>Qty</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Subtotal</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((it) => (
                  <TableRow key={String(it.id)}>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        {it.product?.image && typeof it.product.image === 'object' ? (
                          <Avatar src={String(Object.values(it.product.image)[0] ?? '')} variant="square" />
                        ) : (
                          <Avatar variant="square">P</Avatar>
                        )}
                        <Box>
                          <Typography sx={{ fontWeight: 600 }}>{it.product?.name ?? 'Product'}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {it.product?.sku ?? ''}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {(() => {
                        try {
                          const parsed = typeof it.attributes === 'string' ? JSON.parse(it.attributes) : it.attributes || {};
                          const parts: string[] = [];
                          if (Array.isArray(parsed.color)) parts.push(`Color: ${parsed.color.join(', ')}`);
                          if (Array.isArray(parsed.size)) parts.push(`Size: ${parsed.size.join(', ')}`);
                          return parts.join(' • ');
                        } catch {
                          return '';
                        }
                      })()}
                    </TableCell>
                    <TableCell>{it.quantity ?? 0}</TableCell>
                    <TableCell>{formatMoney(it.price)}</TableCell>
                    <TableCell>{formatMoney(it.sub_total ?? it.price)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        );
      })}
    </Box>
  );
}
