'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export function AuthCarousel() {
  const [carouselCardItems] = useState<any[]>([
    'https://d175kkmsn0biey.cloudfront.net/f2a5c92e20501ed74773f26d0c7bc9dd_2e959683b1_90e753f986.webp',
    'https://d175kkmsn0biey.cloudfront.net/83a84c3aaaacba58b59ebfd028b7bae0_361745145d_97b7b28813_847658d2eb.webp',
    'https://d175kkmsn0biey.cloudfront.net/b7029709c4f731ff577a94c9535679e7_46a19ac977_fdc0f0413c.webp',
  ]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageFading, setImageFading] = useState(false);

  const handleNext = () => {
    analytics.track('Click', {
      element_id: 'auth-carousel-next-button',
      type: 'BUTTON',
    });
    setImageFading(true);
    setTimeout(() => {
      setCurrentImageIndex(
        (prevIndex) => (prevIndex + 1) % carouselCardItems.length
      );
      setImageFading(false);
    }, 300);
  };

  const handlePrev = () => {
    analytics.track('Click', {
      element_id: 'auth-carousel-prev-button',
      type: 'BUTTON',
    });
    setImageFading(true);
    setTimeout(() => {
      setCurrentImageIndex(
        (prevIndex) =>
          (prevIndex - 1 + carouselCardItems.length) % carouselCardItems.length
      );
      setImageFading(false);
    }, 300);
  };

  return (
    <Box
      position="relative"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      height="100%"
      width="100%"
      overflow="hidden"
    >
      <Fab
        id="auth-carousel-next-button"
        data-testid="auth-carousel-next-button"
        sx={{
          display: 'flex',
          color: 'white',
          '&:hover': {
            color: 'black',
          },
          border: '0.5px solid white',
          backgroundColor: 'transparent',
          position: 'absolute',
          top: 20,
          right: 20,
          height: '44px',
          width: '44px',
        }}
        aria-label="add"
        onClick={handleNext}
      >
        <ArrowForwardIcon />
      </Fab>
      <Fab
        id="auth-carousel-prev-button"
        data-testid="auth-carousel-prev-button"
        sx={{
          display: 'flex',
          color: 'white',
          '&:hover': {
            color: 'black',
          },
          border: '0.5px solid white',
          backgroundColor: 'transparent',
          position: 'absolute',
          top: 20,
          right: 77,
          height: '44px',
          width: '44px',
        }}
        aria-label="add"
        onClick={handlePrev}
      >
        <ArrowBackIcon />
      </Fab>
      <Box
        id="auth-carousel"
        data-testid="auth-carousel"
        sx={{
          opacity: imageFading ? 0.2 : 1,
          transition: 'opacity .6s ease-in-out',
          display: 'flex',
          p: 4,
          flexDirection: 'column',
          justifyContent: 'flex-end',
          color: 'white',
          minHeight: '100%',
          minWidth: '100%',
          background: `url(${carouselCardItems[currentImageIndex]}) no-repeat center top`,
          backgroundSize: 'cover',
        }}
      />
    </Box>
  );
}
