'use client';
import { Box, Container, Skeleton, Typography } from '@mui/material';
import { useStreamTeamOffering } from '../../api/read/read-client';
import { Trans } from '@lingui/macro';
import { AspectRatio } from '@/components/aspect-ratio';
import Image from 'next/image';
import { useLingui } from '@lingui/react';
import { RenderHTML } from '@/libs/editor/html';

export function BuyTeamsContent() {
  const { data: teamOffering } = useStreamTeamOffering();
  const { i18n } = useLingui();

  if (!teamOffering) {
    return null;
  }

  const image = teamOffering.image;

  return (
    <>
      <RenderHTML>{teamOffering.heading}</RenderHTML>
      {!!image?.url && (
        <AspectRatio ratio={[image.width ?? 0, image.height ?? 0]} my={3}>
          <Image
            src={image.url}
            // LCP
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            fill
            alt={i18n.t({
              id: 'settings.teams.buy-alt',
              message: 'Teams'
            })}
          />
        </AspectRatio>
      )}
      <RenderHTML>{teamOffering.description}</RenderHTML>
    </>
  );
}
