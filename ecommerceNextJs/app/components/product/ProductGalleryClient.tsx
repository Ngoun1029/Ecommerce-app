'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Image from 'next/image';

export default function ProductGalleryClient({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = React.useState(0);
  const main = images[active] || images[0];
  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 520,
          height: { xs: 340, md: 480 },
          bgcolor: '#fafafa',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        {main && (
          <Image
            src={main}
            alt={alt}
            fill
            style={{ objectFit: 'contain' }}
            sizes="(max-width: 768px) 100vw, 520px"
          />
        )}
      </Box>
      {images.length > 1 && (
        <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          {images.map((src, idx) => (
            <Box
              key={idx}
              onClick={() => setActive(idx)}
              sx={{
                width: 72,
                height: 72,
                position: 'relative',
                borderRadius: 1,
                overflow: 'hidden',
                cursor: 'pointer',
                outline: active === idx ? '2px solid #1976d2' : '1px solid #eee',
                outlineOffset: -1,
                bgcolor: '#fff',
              }}
            >
              <Image
                src={src}
                alt={`${alt}-${idx}`}
                fill
                style={{ objectFit: 'cover' }}
                sizes="72px"
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
