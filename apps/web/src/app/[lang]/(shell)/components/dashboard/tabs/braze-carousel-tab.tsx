import { Carousel } from '@/components/carousel';
import { ImageOnly as BrazeImageCard } from '@braze/web-sdk';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import { useCallback, useEffect, useState } from 'react';

export function BrazeCarouselTab() {
  const [cards, setCards] = useState<BrazeImageCard[]>([]);

  const updateRecommendations = useCallback(() => {
    if (window.braze) {
      const cards = window.braze.getCachedContentCards()
        .cards as BrazeImageCard[];
      // .filter((card) => card.extras['type'] === 'recommended');
      setCards(cards);
    } else {
      setTimeout(updateRecommendations, 300);
    }
  }, []);

  useEffect(() => {
    updateRecommendations();
  }, [updateRecommendations]);

  return (
    <Carousel>
      {cards.map((card) => (
        <Card key={card.id}>
          <CardActionArea href={card.url ?? ''}>
            <CardMedia component="img" image={card.imageUrl} alt="" />
          </CardActionArea>
        </Card>
      ))}
    </Carousel>
  );
}
