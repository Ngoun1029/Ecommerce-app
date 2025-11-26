'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';

type Props = {
  sellerId: number | string;
  initialAverage?: number;
  allowRating?: boolean;
};

export default function SellerRatingWidget({ sellerId, initialAverage = 0, allowRating = true }: Props) {
  const [value, setValue] = React.useState<number | null>(null);
  const [avg, setAvg] = React.useState<number>(Number(initialAverage || 0));
  const [loadingAvg, setLoadingAvg] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;

    async function loadAvg() {
      setLoadingAvg(true);
      try {
        const res = await fetch(`/api/seller-profile/${sellerId}/rating`);
        if (!res.ok) {
          setLoadingAvg(false);
          return;
        }
        const json = await res.json().catch(() => null);
        // API shape: { data: { rating: number, ... } }
        const rating = json?.data?.rating ?? json?.rating ?? initialAverage ?? 0;
        if (mounted) {
          setAvg(Number(rating || 0));
          if (!allowRating) setValue(Number(rating || 0));
        }
      } catch (e) {
        // ignore network errors for now
      } finally {
        if (mounted) setLoadingAvg(false);
      }
    }

    // always attempt to load the seller average rating to display
    loadAvg();

    // load user's saved rating only when rating is allowed
    if (allowRating) {
      const key = 'seller_rating:' + sellerId;
      try {
        const saved = localStorage.getItem(key);
        if (saved) setValue(Number(saved));
      } catch {}
    } else {
      setValue(Number(initialAverage || 0));
    }

    return () => {
      mounted = false;
    };
  }, [sellerId, initialAverage, allowRating]);

  const submit = async () => {
    if (!allowRating) return;
    if (!value || value <= 0) {
      setMessage('Please select a rating');
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/seller-profile/${sellerId}/rating`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ rating: value }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        try { localStorage.setItem(`seller_rating:${sellerId}`, String(value)); } catch {}
        const msg = (json && (json.error || json.message)) || '(feature rating store coming soon....)';
        setMessage(String(msg));
      } else {
        try { localStorage.setItem(`seller_rating:${sellerId}`, String(value)); } catch {}
        setMessage('Thanks for your rating!');
      }
    } catch (e) {
      try { localStorage.setItem(`seller_rating:${sellerId}`, String(value)); } catch {}
      setMessage('Network issue: rating saved locally');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <Box>
        <Typography variant="caption" color="text.secondary">Average</Typography>
        <Typography fontWeight={700}>{Number(initialAverage || 0).toFixed(1)}</Typography>
      </Box>
      <Rating
        // use string concatenation to avoid templating-parsing edgecases
        name={'seller-rating-' + sellerId}
        value={allowRating ? value : avg}
        onChange={allowRating ? (_e, newValue) => setValue(newValue) : undefined}
        precision={0.5}
        readOnly={!allowRating}
      />
      {allowRating && (
        <Button variant="contained" size="small" onClick={submit} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Rate Store'}
        </Button>
      )}
      {message && (
        <Typography variant="caption" color="text.secondary">{message}</Typography>
      )}
    </Box>
  );
}
