'use client';
import React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { Order } from '@/types/Order';

export default function SellerOrdersTable({ orders }: { orders: Order[] }) {
  if (!orders?.length) return <Typography color="text.secondary">No orders yet.</Typography>;
  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Table size="small">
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
              <TableRow key={o.id} hover>
                <TableCell>
                  <Link
                    href={`/seller/orders/${o.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    {(o as any).code ?? o.id}
                  </Link>
                </TableCell>
                <TableCell>{o.status}</TableCell>
                <TableCell>{(o.order_items as any[])?.length ?? 0}</TableCell>
                <TableCell>${(o as any).total ?? (o as any).total_amount ?? 0}</TableCell>
                <TableCell>
                  {o.created_at ? new Date(o.created_at).toLocaleDateString() : '\u2014'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
}
