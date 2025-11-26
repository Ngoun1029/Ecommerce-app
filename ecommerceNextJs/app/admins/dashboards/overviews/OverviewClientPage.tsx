'use client';

import React from 'react';
import { Box, Grid, Paper, Typography, Divider, Avatar, Stack } from '@mui/material';

import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function OverviewClient({ data }: any) {
  const incomeData = Object.entries(data.charts.income_growth).map(([month, total]: any) => ({
    month: new Date(month).toLocaleDateString('en-US', {
      month: 'short',
    }),
    total,
  }));

  const creditDebitData = Object.entries(data.charts.credit_debit).map(([type, amount]: any) => ({
    name: type,
    value: amount,
  }));

  const COLORS = ['#6366F1', '#22C55E', '#F59E0B', '#EF4444'];

  // 🟣 ULTRA MODERN CARD STYLE
  const modernCard = {
    p: 3,
    borderRadius: 4,
    background: 'rgba(255,255,255,0.08)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.15)',
    boxShadow: '0 0 30px rgba(0,0,0,0.12), inset 0 0 20px rgba(255,255,255,0.05)',
    transition: '0.3s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 0 35px rgba(0,0,0,0.25), inset 0 0 25px rgba(255,255,255,0.07)',
    },
  };

  return (
    <Box sx={{ p: { xs: 0, md: 4 } }}>
      {/* HEADER */}
      <Typography
        variant="h4"
        fontWeight={900}
        mb={4}
        sx={{
          background: 'linear-gradient(90deg, #6366F1, #A855F7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        Dashboard
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 3,
        }}
      >
        {[
          { label: 'Total Users', value: data.users.total },
          { label: 'Revenue', value: `$${data.transactions.revenue}` },
          { label: 'Total Products', value: data.products.total },
          { label: 'Total Orders', value: data.orders.total },
          { label: 'Total Sellers', value: data.sellers.total },
          { label: 'Total Buyers', value: data.buyers.total },
          { label: 'Total Transaction', value: data.transactions.total },
        ].map((item, i) => (
          <Box
            key={i}
            sx={{
              flex: {
                xs: '1 1 100%',
                sm: '1 1 calc(50% - 12px)',
                md: '1 1 calc(25% - 12px)',
              },
              p: 3,
              borderRadius: 3,
              background: 'white',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              transition: '0.25s ease',
              cursor: 'pointer',

              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                opacity: 0.7,
                fontSize: 14,
                letterSpacing: 0.5,
                mb: 0.8,
              }}
            >
              {item.label}
            </Typography>

            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                background: 'linear-gradient(90deg, #6366F1, #A855F7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1.3,
              }}
            >
              {item.value}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* LINE CHART */}
      <Paper sx={{ ...modernCard, mt: 5 }}>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            background: 'linear-gradient(90deg, #6366F1, #22D3EE)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Income Growth (6 Months)
        </Typography>

        <Divider sx={{ my: 2, opacity: 0.15 }} />

        <Box sx={{ width: '100%', height: 350 }}>
          <ResponsiveContainer>
            <LineChart data={incomeData}>
              <defs>
                <linearGradient id="lineColor" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="4 4" opacity={0.1} />
              <XAxis dataKey="month" tick={{ fill: '#aaa' }} />
              <YAxis tick={{ fill: '#aaa' }} />

              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.7)',
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                }}
              />

              <Line
                type="monotone"
                dataKey="total"
                stroke="url(#lineColor)"
                strokeWidth={4}
                dot={{ r: 6, fill: '#A855F7' }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* PIE CHART */}
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={3}>
        <Box flex={1}>
          <Paper sx={{ ...modernCard, mt: 5 }}>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                background: 'linear-gradient(90deg, #22C55E, #4ADE80)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Credit vs Debit
            </Typography>

            <Divider sx={{ my: 2, opacity: 0.15 }} />

            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={creditDebitData}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {creditDebitData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Box>
        {/* RECENT USERS */}
        <Box flex={1}>
          <Paper sx={{ ...modernCard, mt: 5 }}>
            <Typography variant="h6" fontWeight={700}>
              Recent Users
            </Typography>

            <Divider sx={{ my: 2, opacity: 0.15 }} />

            <Stack spacing={2}>
              {data.recent.users.map((u: any) => (
                <Box key={u.id} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar src={`/images/${u.image}`} alt={u.full_name} />
                  <Box>
                    <Typography fontWeight={600}>{u.full_name}</Typography>
                    <Typography color="gray">{u.email}</Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Box>
      </Box>

      {/* RECENT REQUESTS */}
      <Paper sx={{ ...modernCard, mt: 5, mb: 6 }}>
        <Typography variant="h6" fontWeight={700}>
          Recent Seller Requests
        </Typography>

        <Divider sx={{ my: 2, opacity: 0.15 }} />

        <Stack spacing={2}>
          {data.recent.requests.map((req: any) => (
            <Box key={req.id}>
              <Typography fontWeight={700}>Request #{req.id}</Typography>
              <Typography>Desc: {req.description}</Typography>
              <Typography>Status: {req.pending_status}</Typography>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}
