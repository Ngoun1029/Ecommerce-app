'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

const addressSchema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(7, 'Invalid phone'),
  address1: z.string().min(3, 'Required'),
  address2: z.string().optional().default(''),
  city: z.string().min(1, 'Required'),
  state: z.string().min(1, 'Required'),
  zip: z.string().min(3, 'Required'),
  notes: z.string().optional().default(''),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export default function AddressForm({ onSubmit }: { onSubmit: (data: AddressFormValues) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: '',
      notes: '',
    },
    mode: 'onBlur',
  });

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" fontWeight={700} mb={2}>
        Shipping Address
      </Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          <TextField
            label="First Name"
            fullWidth
            {...register('firstName')}
            error={!!errors.firstName}
            helperText={errors.firstName?.message}
          />
          <TextField
            label="Last Name"
            fullWidth
            {...register('lastName')}
            error={!!errors.lastName}
            helperText={errors.lastName?.message}
          />
          <TextField
            type="email"
            label="Email"
            fullWidth
            {...register('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <TextField
            label="Phone"
            fullWidth
            {...register('phone')}
            error={!!errors.phone}
            helperText={errors.phone?.message}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <TextField
            label="Address Line 1"
            fullWidth
            {...register('address1')}
            error={!!errors.address1}
            helperText={errors.address1?.message}
          />
        </Box>
        <Box sx={{ mt: 2 }}>
          <TextField label="Address Line 2 (Optional)" fullWidth {...register('address2')} />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
            gap: 2,
            mt: 2,
          }}
        >
          <TextField
            label="City"
            fullWidth
            {...register('city')}
            error={!!errors.city}
            helperText={errors.city?.message}
          />
          <TextField
            label="State/Province"
            fullWidth
            {...register('state')}
            error={!!errors.state}
            helperText={errors.state?.message}
          />
          <TextField
            label="Zip/Postal Code"
            fullWidth
            {...register('zip')}
            error={!!errors.zip}
            helperText={errors.zip?.message}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <TextField
            label="Order Notes (Optional)"
            fullWidth
            multiline
            minRows={3}
            {...register('notes')}
          />
        </Box>

        <Box mt={3} display="flex" gap={2} justifyContent="flex-end">
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            Continue
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
