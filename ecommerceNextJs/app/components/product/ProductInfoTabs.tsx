'use client';
import React, { useEffect, useState } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Avatar from '@mui/material/Avatar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import dayjs from 'dayjs';
import { normalizeImageUrl } from '@/lib/media';

type ReviewItem = {
  id?: number | string;
  rating?: number;
  comment?: string;
  created_at?: string;
  user?: { full_name?: string; image?: string } | null;
  [k: string]: any;
};

export default function ProductInfoTabs({ description, productId }: { description?: string; productId?: string | number }) {
  const [tab, setTab] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [metadata, setMetadata] = useState<any>(null);

  const fetchReviews = async (p = 1) => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/buyer/reviews/data/${productId}?page=${p}&per_page=15`);
      const body = await res.json();
      if (body && body.data) {
        setReviews(Array.isArray(body.data) ? body.data : []);
        setMetadata(body.metadata ?? null);
      } else {
        setReviews([]);
        setMetadata(null);
      }
    } catch (e) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 1 && productId) {
      fetchReviews(1);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, productId]);

  const submit = async () => {
    if (!productId) return;
    if (!rating || !String(comment).trim()) return;
    setPosting(true);
    try {
      const res = await fetch('/api/buyer/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, rating, comment }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Failed');
      // refresh
      setComment('');
      setRating(5);
      fetchReviews(1);
    } catch (err) {
      // ignore for now; could show toast
      // console.error(err);
    } finally {
      setPosting(false);
    }
  };

  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Description" />
        <Tab label="Reviews" />
      </Tabs>
      {tab === 0 && (
        <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
          {description || 'No description provided.'}
        </Typography>
      )}
      {tab === 1 && (
        <Box>
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Leave a review
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
              <Rating value={rating} onChange={(_, v) => setRating(v)} />
              <TextField
                placeholder="Write your review..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                fullWidth
                multiline
                minRows={2}
                size="small"
              />
              <Button variant="contained" onClick={submit} disabled={posting}>
                {posting ? <CircularProgress size={18} /> : 'Submit'}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 2 }} />

          {loading ? (
            <CircularProgress />
          ) : reviews.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No reviews yet.
            </Typography>
          ) : (
            <List>
              {reviews.map((r) => (
                <React.Fragment key={String(r.id || Math.random())}>
                  <ListItem alignItems="flex-start">
                    <ListItemAvatar>
                      <Avatar src={normalizeImageUrl(r.user?.image) ?? undefined}>{(r.user?.full_name || 'U').slice(0, 1)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body2" fontWeight={700}>{r.user?.full_name ?? 'User'}</Typography>
                          <Rating value={Number(r.rating ?? 0)} readOnly size="small" />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography component="div" variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
                            {r.comment}
                          </Typography>
                          <Typography component="div" variant="caption" color="text.secondary">
                            {r.created_at ? dayjs(r.created_at).format('MMM D, YYYY HH:mm') : ''}
                          </Typography>
                        </>
                      }
                      primaryTypographyProps={{ component: 'div' }}
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                  </ListItem>
                  <Divider component="li" />
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>
      )}
    </Box>
  );
}
