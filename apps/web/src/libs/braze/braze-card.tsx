'use client';

import { useBrazeSdk } from '@/libs/braze/use-braze-sdk';
import type * as BrazeType from '@braze/web-sdk';
import Box from '@mui/material/Box';
import Card, { CardProps } from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import { clsx } from 'clsx';
import { useMemo, useCallback, useEffect } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';

export type BrazeCardProps = CardProps & {
  card: BrazeType.Card;
};

export function BrazeCard({ card, ...props }: BrazeCardProps) {
  const { data: braze } = useBrazeSdk();
  const cardUrl = 'url' in card ? (card.url as string) : '';
  const { ref: cardRef, isIntersecting } = useIntersectionObserver({
    freezeOnceVisible: true
  });

  const isRow = braze && card instanceof braze.ClassicCard;

  useEffect(() => {
    if (braze && isIntersecting) {
      braze.logContentCardImpressions([card]);
    }
  }, [card, braze, isIntersecting, cardRef]);

  const handleCardClick = useCallback(() => {
    if (braze && cardUrl) {
      braze.logContentCardClick(card);
    }
  }, [braze, card, cardUrl]);

  const renderedContent = useMemo(() => {
    if (braze) {
      if (card instanceof braze.ImageOnly) {
        return (
          card.imageUrl && <CardMedia component="img" image={card.imageUrl} />
        );
      } else if (
        card instanceof braze.CaptionedImage ||
        card instanceof braze.ClassicCard
      ) {
        return (
          <>
            {card.imageUrl && (
              <Box
                sx={
                  isRow
                    ? {
                        width: '40%',
                        padding: 2,
                        paddingRight: 0
                      }
                    : {}
                }
              >
                <CardMedia
                  sx={isRow ? { borderRadius: 1 } : {}}
                  component="img"
                  image={card.imageUrl}
                  alt={card.title || card.description || ''}
                />
              </Box>
            )}
            <CardContent sx={isRow ? { flex: 1 } : {}}>
              {card.title && (
                <Typography variant="h6" component="h2">
                  {card.title}
                </Typography>
              )}
              {card.description && (
                <Typography variant="body2" color="text.secondary">
                  {card.description}
                </Typography>
              )}
            </CardContent>
          </>
        );
      }
    }
    return null;
  }, [braze, card, isRow]);

  return (
    <Card
      {...props}
      ref={cardRef}
      data-ab-card-id={card.id}
      id={card.id}
      className={clsx('ab-card', card.extras?.customClassName)}
    >
      <CardActionArea
        disabled={!cardUrl}
        href={cardUrl}
        onClick={cardUrl ? handleCardClick : undefined}
        sx={
          isRow
            ? {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'flex-start',
                flexWrap: 'wrap'
              }
            : {}
        }
      >
        {renderedContent}
      </CardActionArea>
    </Card>
  );
}
