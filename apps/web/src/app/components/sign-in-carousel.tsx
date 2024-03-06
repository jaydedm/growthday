'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { generateClient } from 'aws-amplify/api';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Fab from '@mui/material/Fab';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import * as queries from '@/graphql/queries';
import { CarouselCardType } from '@/API';
import i18n from '@/i18n';

export default function SignInCarousel() {
  const client = generateClient();
  const params = useParams<{ lang: string }>();
  const [carouselCardItems, setCarouselCardItems] = useState<any[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const t = i18n(params.lang);

  const getCarouselCards = async () => {
    try {
      console.log('fetching carousel cards')
      const filter = {
        type: { eq: CarouselCardType.SIGNIN },
      };
      const res = await client.graphql({
        query: queries.listCarouselCards,
        variables: { filter: filter },
      });
      console.log('res: ', res);
      const captions = [
        {
          caption: t('sign-in', 'slide-0-caption'),
          author: t('sign-in', 'slide-0-author'),
          description: t('sign-in', 'slide-0-description')
        },
        {
          caption: t('sign-in', 'slide-1-caption'),
          author: t('sign-in', 'slide-1-author'),
          description: t('sign-in', 'slide-1-description')
        }
      ]
      const cards = res.data.listCarouselCards.items.map((item, idx) => {
        return {
          url: item.Image!.url,
          caption: captions[idx].caption,
          author: captions[idx].author,
          description: captions[idx].description
        }
      });
      setCarouselCardItems(cards);
    } catch (e) {
      console.log(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getCarouselCards();
  }, []);

  return (
    <Box
      sx={{
        height: {
          xs: '400px',
          md: '100vh',
        },
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {!isLoading && (
        <>
          <Fab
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
              width: '44px'
            }}
            aria-label='add'
            onClick={() => {
              setCurrentImageIndex((prevIndex) => {
                return (prevIndex + 1) % carouselCardItems.length;
              });
            }}
          >
            <ArrowForwardIcon />
          </Fab>
          <Fab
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
              width: '44px'
            }}
            aria-label='add'
            onClick={() => {
              setCurrentImageIndex((prevIndex) => {
                return (
                  (prevIndex - 1 + carouselCardItems.length) %
                  carouselCardItems.length
                );
              });
            }}
          >
            <ArrowBackIcon />
          </Fab>
          <Box
            sx={{
              display: 'flex',
              p: 4,
              flexDirection: 'column',
              justifyContent: 'flex-end',
              color: 'white',
              minHeight: '100%',
              minWidth: '100%',
              background: `linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 20%, rgba(0, 0, 0, 1) 100%), url(${carouselCardItems[currentImageIndex].url}) no-repeat center top`,
              backgroundSize: 'cover',
            }}
          >
            <Box
              sx={{
                display: { xs: 'flex', md: 'flex' },
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <Typography variant='h6' sx={{ fontWeight: 'light' }}>
                <FormatQuoteIcon sx={{ transform: 'scale(-1, -1)' }} /><br/>
                {carouselCardItems[currentImageIndex].caption}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Typography color='#FF770E'>
                  {carouselCardItems[currentImageIndex].author}
                </Typography>
                <Divider sx={{ border: '0.01em solid grey', my: 0.5 }} />
                <Typography
                  sx={{
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontStyle: 'italic',
                  }}
                >
                  {carouselCardItems[currentImageIndex].description}
                </Typography>
              </Box>
            </Box>
          </Box>
        </>
      )}
    </Box>
  )
}
