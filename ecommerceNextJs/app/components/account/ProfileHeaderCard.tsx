import React from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';

export default function ProfileHeaderCard({
  name,
  email,
  avatarUrl,
  balance,
  tier,
  avatarNode,
}: {
  name?: string;
  email?: string;
  avatarUrl?: string;
  balance?: string;
  tier?: string;
  avatarNode?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        height: 100,
        p: 2,
        alignItems: 'center',
        borderRadius: 3,
        boxShadow: 3,
        bgcolor: 'background.paper',
        transition: '0.3s all',
        '&:hover': { boxShadow: 6 },
      }}
    >
      {/* Avatar + User Info */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {avatarNode ? (
          avatarNode
        ) : (
          <Avatar
            src={avatarUrl}
            alt={name || email || 'User'}
            sx={{
              width: 72,
              height: 72,
              border: '3px solid',
              borderColor: 'primary.light',
              transition: '0.2s',
              '&:hover': { transform: 'scale(1.05)' },
            }}
          />
        )}
        <Box>
          <Typography variant="h6" fontWeight={800}>
            {name || '\u2014'}
          </Typography>
          {email && (
            <Typography variant="body2" color="text.secondary">
              {email}
            </Typography>
          )}
          {balance !== undefined && (
            <Chip
              label={`Balance: ${balance}`}
              size="small"
              sx={{
                mt: 1,
                fontWeight: 700,
                bgcolor: 'error.lighter',
                color: 'error.main',
              }}
            />
          )}
        </Box>
      </Box>

      {/* Tier Badge */}
      {tier && (
        <Chip
          label={tier.toUpperCase()}
          size="small"
          color="primary"
          sx={{
            fontWeight: 700,
            letterSpacing: 0.5,
            bgcolor: 'primary.lighter',
            color: 'primary.main',
          }}
        />
      )}
    </Box>
  );
}
