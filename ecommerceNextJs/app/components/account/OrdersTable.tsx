'use client';
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  Chip,
  Stack,
} from '@mui/material';
import Link from 'next/link';
import OrderDetailDialog from '@/components/account/OrderDetailDialog';
import { Order } from '@/types/Order';

export default function OrdersTable({ orders }: { orders: Order[] }) {
  const [openId, setOpenId] = React.useState<number | string | null>(null);

  if (!orders?.length)
    return <Typography color="text.secondary">No orders yet.</Typography>;

  return (
    <Paper
      elevation={0}
      sx={{
        width: 'auto',
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Table
          size="small"
          sx={{

            '& thead th': {
              backgroundColor: 'grey.50',
              fontWeight: 700,
              color: 'text.primary',
              fontSize: 14,
              borderBottomWidth: 2,
            },
            '& tbody td': {
              borderBottomColor: 'rgba(0,0,0,0.06)',
              fontSize: 14,
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Order</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Items</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Placed</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {orders.map((o) => (
              <TableRow
                key={o.id}
                hover
                onClick={() => setOpenId(o.id)}
                sx={{
                  cursor: 'pointer',
                  transition: '0.15s ease',
                  '&:hover': {
                    backgroundColor: 'grey.100',
                  },
                }}
              >
                {/* Order */}
                <TableCell sx={{ fontWeight: 700 }}>
                  <Link
                    href={`/account/orders/${o.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    #{o.id}
                  </Link>
                </TableCell>

                {/* Status */}
                <TableCell>
                  <Chip
                    size="small"
                    label={String(o.status)}
                    variant="filled"
                    color={
                      (
                        {
                          pending: 'warning',
                          processing: 'info',
                          completed: 'success',
                          cancelled: 'error',
                        } as Record<string, any>
                      )[o.status] || 'default'
                    }
                    sx={{
                      textTransform: 'capitalize',
                      fontWeight: 600,
                    }}
                  />
                </TableCell>

                {/* Items */}
                <TableCell>
                  {(() => {
                    const anyO = o as any;
                    if (Array.isArray(o.order_items)) return o.order_items.length;
                    if (Array.isArray(anyO?.order_item)) return anyO.order_item.length;
                    const countCandidates = [
                      anyO?.items_count,
                      anyO?.order_items_count,
                      anyO?.order_item_count,
                      anyO?.total_items,
                    ];
                    for (const v of countCandidates) {
                      const n = Number(v);
                      if (Number.isFinite(n)) return n;
                    }
                    return 0;
                  })()}
                </TableCell>

                {/* Total */}
                <TableCell sx={{ fontWeight: 600 }}>
                  {(() => {
                    const total = (o as any).total_amount;
                    if (typeof total === 'number') {
                      return total.toLocaleString(undefined, {
                        style: 'currency',
                        currency: 'USD',
                      });
                    }
                    return `$${total}`;
                  })()}
                </TableCell>

                {/* Date */}
                <TableCell>
                  {o.created_at
                    ? new Date(o.created_at).toLocaleDateString()
                    : ''}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <OrderDetailDialog
        open={openId !== null}
        orderId={openId}
        onClose={() => setOpenId(null)}
      />
    </Paper>
  );
}
