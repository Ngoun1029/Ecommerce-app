'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  Divider,
  Stack,
  CircularProgress,
  Card,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Transaction } from '@/types/admins/Transactions';
import { getTransactionsDetail } from '@/services/admins/Transactions';

type TransactionDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  transactionId: number | null;
};

export default function TransactionDetailDialog({
  open,
  onClose,
  transactionId,
}: TransactionDetailDialogProps) {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && transactionId) {
      setLoading(true);
      getTransactionsDetail(transactionId)
        .then((res) => {
          if (res.verified && res.data) setTransaction(res.data);
        })
        .finally(() => setLoading(false));
    }
  }, [open, transactionId]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.9)',
        },
      }}
    >
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : transaction ? (
        <>
          <DialogTitle
            sx={{
              fontWeight: 700,
              textAlign: 'center',
              color: '#1e293b',
              pb: 1,
            }}
          >
            Transaction #{transaction.id}
          </DialogTitle>

          <Divider sx={{ mb: 2 }} />

          <DialogContent>
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Reference ID
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {transaction.reference_id}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Type
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight={600}
                  sx={{ textTransform: 'capitalize' }}
                >
                  {transaction.type}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Amount
                </Typography>
                <Typography variant="body1" fontWeight={600} color="primary.main">
                  ${transaction.amount.toFixed(2)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight={600}
                  color={transaction.status === 'completed' ? 'success.main' : 'error.main'}
                  sx={{ textTransform: 'capitalize' }}
                >
                  {transaction.status}
                </Typography>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Typography variant="h6" fontWeight={700} color="#1e293b">
                Parties
              </Typography>

              <Card
                variant="outlined"
                sx={{
                  borderRadius: '12px',
                  p: 2,
                  backgroundColor: 'rgba(248,250,252,0.7)',
                }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  Buyer ID
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {transaction.buyer_id} — {transaction.buyer?.user.full_name ?? 'Unknown'}
                </Typography>

                <Typography variant="subtitle2" color="text.secondary" mt={1}>
                  Seller ID
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {transaction.seller_id} — {transaction.seller?.user.full_name ?? 'Unknown'}
                </Typography>
              </Card>

              <Divider sx={{ my: 1 }} />

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1">
                  {new Date(transaction.created_at).toLocaleString()}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Updated At
                </Typography>
                <Typography variant="body1">
                  {new Date(transaction.updated_at).toLocaleString()}
                </Typography>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
            <Button
              variant="contained"
              onClick={onClose}
              sx={{
                background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: '10px',
                px: 4,
                '&:hover': {
                  background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                },
              }}
            >
              Close
            </Button>
          </DialogActions>
        </>
      ) : (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography variant="body1" color="text.secondary">
            No transaction data found.
          </Typography>
        </Box>
      )}
    </Dialog>
  );
}
