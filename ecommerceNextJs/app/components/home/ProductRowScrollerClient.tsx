'use client';
import React from 'react';
import { Box, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

type Props = {
  children: React.ReactNode;
  itemWidth?: number; // px to scroll per step
};

export default function ProductRowScrollerClient({ children, itemWidth = 260 }: Props) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(true);

  const update = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 0);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  React.useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const onScroll = () => update();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [update]);

  const scrollBy = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const amount = itemWidth * 3; // scroll by ~3 cards
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <Box ref={ref} sx={{ overflowX: 'auto', pb: 2 }}>
        <Box display="flex" flexWrap="nowrap" justifyContent="center" gap={3}>
          {children}
        </Box>
      </Box>
      <IconButton
        aria-label="previous"
        onClick={() => scrollBy(-1)}
        disabled={!canLeft}
        sx={{
          position: 'absolute',
          top: '40%',
          left: -8,
          bgcolor: 'background.paper',
          boxShadow: 2,
        }}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton
        aria-label="next"
        onClick={() => scrollBy(1)}
        disabled={!canRight}
        sx={{
          position: 'absolute',
          top: '40%',
          right: -8,
          bgcolor: 'background.paper',
          boxShadow: 2,
        }}
      >
        <ChevronRightIcon />
      </IconButton>
    </Box>
  );
}
