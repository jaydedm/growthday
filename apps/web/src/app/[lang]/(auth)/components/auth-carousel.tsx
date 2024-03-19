'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export function AuthCarousel({ trackParentId }: { trackParentId: string }) {
  const [carouselCardItems] = useState<any[]>([
    'https://d3f61nufdi54kf.cloudfront.net/public/brendon-1.jpeg',
    'https://d3f61nufdi54kf.cloudfront.net/public/ed-1.png',
  ]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageFading, setImageFading] = useState(false);

  const handleNext = () => {
    analytics.track('Click', {
      element_id: 'auth-carousel-next-button',
      type: 'BUTTON',
      name: 'Auth Carousel Next Button',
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
      name: 'Auth Carousel Previous Button',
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
          background: `linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 20%, rgba(0, 0, 0, 1) 100%), url(${carouselCardItems[currentImageIndex]}) no-repeat center top`,
          backgroundSize: 'cover',
        }}
      />
    </Box>
  );
}
