import React from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import LocalPhoneOutlined from '@mui/icons-material/LocalPhoneOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import WcOutlined from '@mui/icons-material/WcOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';

type AddressLike = {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  [k: string]: unknown;
};

function Field({ label, value, icon }: { label: string; value?: string; icon?: React.ReactNode }) {
  return (
    <Stack spacing={0.5} minWidth={0}>
      <Stack direction="row" spacing={0.75} alignItems="center">
        {icon}
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.4 }}>
          {label}
        </Typography>
      </Stack>
      <Typography fontWeight={600} sx={{ wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Stack>
  );
}

export default function ProfileInfoRow({
  name,
  firstName,
  lastName,
  email,
  phone,
  gender,
  birthDate,
  address,
  addresses,
}: {
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  gender?: string;
  birthDate?: string;
  address?: string | AddressLike;
  addresses?: AddressLike[];
}) {

  const prettyGender = (() => {
    const g = (gender || '').toString().trim().toLowerCase();
    if (!g) return undefined;
    if (g === 'm' || g === 'male') return 'Male';
    if (g === 'f' || g === 'female') return 'Female';
    return g.charAt(0).toUpperCase() + g.slice(1);
  })();

  const displayName = (() => {
    if (name && name.trim()) return name;
    const fn = (firstName || '').trim();
    const ln = (lastName || '').trim();
    const full = [fn, ln].filter(Boolean).join(' ');
    return full || undefined;
  })();

  const pickAddress = (() => {
    if (address && typeof address === 'object') return address as AddressLike;
    if (Array.isArray(addresses) && addresses.length) return addresses[0] as AddressLike;
    return undefined;
  })();

  const formatAddress = (a?: AddressLike | string) => {
    if (!a) return undefined;
    if (typeof a === 'string') return a;
    const parts = [a.line1, a.line2, a.city, a.state, a.postal_code, a.country]
      .filter(Boolean)
      .map((s) => String(s))
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    return parts.join(', ');
  };

  return (
    <Paper sx={{ p: { xs: 2, md: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Field label="Full Name" value={displayName} icon={<WcOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
          <Field label="Email" value={email} icon={<EmailOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
          <Field label="Phone" value={phone} icon={<LocalPhoneOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
        </Box>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {prettyGender && (
            <Field label="Gender" value={prettyGender} icon={<WcOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
          )}
          {birthDate && (
            <Field label="Birth date" value={birthDate} icon={<CalendarMonthOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
          )}
          {formatAddress(pickAddress || address) && (
            <Field label="Default Address" value={formatAddress(pickAddress || address)} icon={<LocationOnOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />} />
          )}
          {Array.isArray(addresses) && addresses.length > 1 && (
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {addresses.slice(1, 4).map((a, idx) => (
                <Chip key={idx} size="small" icon={<LocationOnOutlined sx={{ fontSize: 16 }} />} label={formatAddress(a) || 'Address'} variant="outlined" />
              ))}
              {addresses.length > 4 && (
                <Chip size="small" label={`+${addresses.length - 4} more`} />
              )}
            </Stack>
          )}
        </Box>
      </Box>
      <Divider sx={{ mt: 3 }} />
      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
        Tip: You can update your profile details and default address from this page.
      </Typography>
    </Paper>
  );
}
