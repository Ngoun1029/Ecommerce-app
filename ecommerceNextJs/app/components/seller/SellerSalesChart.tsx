"use client";

import React from 'react';
import { Box, Stack, ToggleButtonGroup, ToggleButton, Typography } from '@mui/material';
import AreaChart from '@/components/seller/AreaChart';
import type { OrderGraph } from '@/types/sellers/OrderGraph';

type Mode = 'auto' | 'daily' | 'weekly' | 'monthly';

function buildSeries(
  graph: OrderGraph | undefined,
  mode: Mode,
  minDaily = 3,
): { values: number[]; labels: string[] } {
  if (!graph)
    return { values: [], labels: [] };
  const daily = Array.isArray(graph.daily) ? graph.daily : [];
  const weekly = Array.isArray(graph.weekly) ? graph.weekly : [];
  const monthly = Array.isArray(graph.monthly) ? graph.monthly : [];

  const pick = (arr: any[], labelKey: string, prefix?: string) => ({
    values: arr.map((p: any) =>
      typeof p?.order_count === 'number'
        ? p.order_count
        : Number.parseFloat(String(p?.revenue ?? 0)) || 0,
    ),
    labels: arr.map((p: any) => `${prefix ? prefix + ' ' : ''}${String(p?.[labelKey] ?? '')}`),
  });

  if (mode === 'daily') return pick(daily, 'date');
  if (mode === 'weekly') return pick(weekly, 'week_start');
  if (mode === 'monthly') return pick(monthly, 'month_start');

  // auto: prefer daily; if too sparse, merge in weekly then monthly
  if (daily.length >= minDaily) return pick(daily, 'date');
  const mergedVals: number[] = [];
  const mergedLabels: string[] = [];
  const push = (res: { values: number[]; labels: string[] }) => {
    mergedVals.push(...res.values);
    mergedLabels.push(...res.labels);
  };
  if (daily.length) push(pick(daily, 'date', 'D'));
  if (weekly.length) push(pick(weekly, 'week_start', 'W'));
  if (monthly.length) push(pick(monthly, 'month_start', 'M'));
  return { values: mergedVals, labels: mergedLabels };
}

export default function SellerSalesChart({ graph }: { graph?: OrderGraph | null }) {
  const [mode, setMode] = React.useState<Mode>('auto');
  const { values, labels } = React.useMemo(() => buildSeries(graph ?? undefined, mode), [graph, mode]);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="h6" fontWeight={800} sx={{ color: '#23234a' }}>
          Sales
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mode}
          onChange={(_, v: Mode | null) => v && setMode(v)}
        >
          <ToggleButton value="auto">Auto</ToggleButton>
          <ToggleButton value="daily">Daily</ToggleButton>
          <ToggleButton value="weekly">Weekly</ToggleButton>
          <ToggleButton value="monthly">Monthly</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      {values.length ? (
        <AreaChart points={values} labels={labels} color="#6A5BFF" />
      ) : (
        <Typography variant="body2" color="text.secondary">
          No sales data yet.
        </Typography>
      )}
    </Box>
  );
}
