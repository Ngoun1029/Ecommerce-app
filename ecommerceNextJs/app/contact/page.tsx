import { Box, Typography, TextField, Button, Paper, Stack } from '@mui/material';
import type { Metadata } from 'next';
import { Header as RootHeader, Footer, AppContainer } from '@/components/common';

export const metadata: Metadata = {
  title: 'Contact Us – Sellora',
  description: 'Reach out to the Sellora team for support, feedback, or partnership inquiries.',
};

export default function ContactPage() {
  return (
    <>
      {/* <AppContainer maxWidth={900}> */}
        <Box sx={{ py: 6 }}>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Contact Us
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 740 }}>
            Have a question or feedback? Send us a message and we’ll get back to you soon.
          </Typography>

          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
            <Stack component="form" spacing={2} noValidate>
              <TextField label="Name" name="name" fullWidth required />
              <TextField label="Email" name="email" type="email" fullWidth required />
              <TextField label="Subject" name="subject" fullWidth />
              <TextField label="Message" name="message" fullWidth required multiline minRows={4} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="contained" color="primary">
                  Send Message
                </Button>
              </Box>
            </Stack>
          </Paper>
        </Box>
      {/* </AppContainer> */}
    </>
  );
}
