'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { CenterFocusStrong } from '@mui/icons-material';
import styled from 'styled-components';

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Typography
      component={Link}
      href={href}
      color="inherit"
      sx={{ textDecoration: 'none', opacity: 0.85, '&:hover': { opacity: 1 } }}
    >
      {children}
    </Typography>
  );
}

export default function Footer() {
//   const [email, setEmail] = useState('');
//   const [sent, setSent] = useState(false);

//   const onSubscribe = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (email.trim()) setSent(true);
//   };

  return (
    <FooterRoot>
      <FooterInner>
        <Box
          sx={{ gap: 6 }}
        >
          {/* Contact & Support */}
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={900}
              sx={{ mb: 2, color: '#fff', fontSize: 22, letterSpacing: 0.5 }}
            >
              Contact & Support
            </Typography>
            <Stack spacing={2}>
              <FooterLink href="/contact">Contact Us</FooterLink>
              <FooterLink href="/help">Help Center</FooterLink>
              <FooterLink href="/shipping">Shipping & Delivery</FooterLink>
            </Stack>
          </Box>
        </Box>

        {/* Social & Copyright Row */}
        <Box
          sx={{
            mt: 7,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 3,
          }}
        >
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                bgcolor: '#23234a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 1,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={900}
                sx={{ color: '#fff', fontSize: 22, letterSpacing: 1 }}
              >
                N
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 500, fontSize: 16 }}
            >
              © {new Date().getFullYear()} All rights reserved.
            </Typography>
          </Box>
          {/* Social Icons */}
          <Stack direction="row" spacing={2}>
            <IconButton
              aria-label="Facebook"
              size="medium"
              sx={{
                color: '#fff',
                bgcolor: 'rgba(99,102,241,0.16)',
                '&:hover': { bgcolor: '#6366f1', color: '#fff' },
                transition: 'all 0.2s',
              }}
            >
              <FacebookIcon fontSize="medium" />
            </IconButton>
            <IconButton
              aria-label="Twitter"
              size="medium"
              sx={{
                color: '#fff',
                bgcolor: 'rgba(99,102,241,0.16)',
                '&:hover': { bgcolor: '#6366f1', color: '#fff' },
                transition: 'all 0.2s',
              }}
            >
              <TwitterIcon fontSize="medium" />
            </IconButton>
            <IconButton
              aria-label="Instagram"
              size="medium"
              sx={{
                color: '#fff',
                bgcolor: 'rgba(99,102,241,0.16)',
                '&:hover': { bgcolor: '#6366f1', color: '#fff' },
                transition: 'all 0.2s',
              }}
            >
              <InstagramIcon fontSize="medium" />
            </IconButton>
            <IconButton
              aria-label="LinkedIn"
              size="medium"
              sx={{
                color: '#fff',
                bgcolor: 'rgba(99,102,241,0.16)',
                '&:hover': { bgcolor: '#6366f1', color: '#fff' },
                transition: 'all 0.2s',
              }}
            >
              <LinkedInIcon fontSize="medium" />
            </IconButton>
          </Stack>
        </Box>
      </FooterInner>
    </FooterRoot>
  );
}

const FooterRoot = styled.footer`
  margin-top: 64px; /* approx MUI spacing(8) */
  color: #fff;
  background: linear-gradient(120deg, #23234a 60%, #a5b4fc 100%);
  box-shadow: 0 -2px 32px 0 rgba(99, 102, 241, 0.1);
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  overflow: hidden;

  @media (min-width: 900px) {
    border-top-left-radius: 40px;
    border-top-right-radius: 40px;
  }
`;

const FooterInner = styled.div`
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
  padding-left: 16px;
  padding-right: 16px;
  padding-top: 56px;
  padding-bottom: 56px;

  @media (min-width: 900px) {
    padding-left: 32px;
    padding-right: 32px;
  }
`;
