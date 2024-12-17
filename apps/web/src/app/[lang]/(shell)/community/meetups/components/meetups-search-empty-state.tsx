'use client'

import React, { ReactNode, useCallback } from 'react';
import {
  Box,
  Typography,
  Button
} from '@mui/material';
import Image from 'next/image';
import Thumbnail from '../assets/meetups-search-empty.png';
import { AspectRatio } from '@/components/aspect-ratio';
import urlJoin from 'proper-url-join';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { useRouter } from '@/hooks/use-router';

interface MeetupsSearchEmptyStateProps {
  title: ReactNode;
  subtitle: ReactNode;
  hideExplore?: boolean;
}

export function MeetupsSearchEmptyState({
  title,
  subtitle,
  hideExplore
}: MeetupsSearchEmptyStateProps) {
  const lingui = useLingui();
  const router = useRouter();

  const { isEntitled, showUpsell, missingEntitlements, existingEntitlements, isLoading } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const handleClickSchedule = useCallback(() => {
    if (isEntitled) {
      router.push(urlJoin('meetups', 'create'));
    } else {
      showUpsell();
    }
  }, [isEntitled, router, showUpsell]);

  return (
    <Box
      display={'flex'}
      flexDirection="column"
      alignItems="center"
      py={5}
      px={1}
    >
      <AspectRatio mb={5} maxWidth={180} ratio={[179, 153]}>
        <Image
          src={Thumbnail.src}
          alt={lingui.i18n.t({
            id: 'community.meetups.searchEmpty.alt',
            message: 'No meetups found'
          })}
          fill
        />
      </AspectRatio>
      <Typography align="center" variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      <Typography
        align="center"
        variant="body2"
        color="text.secondary"
        paragraph
      >
        {subtitle}
      </Typography>
      {!isLoading && (
        <Button onClick={handleClickSchedule} sx={{ mt: 3, mb: 1 }} disabled={isLoading}>
          <Trans id="community.meetups.searchEmpty.schedule">Schedule</Trans>
        </Button>
      )}
      {!hideExplore && (
        <Button
          variant="text"
          href={urlJoin('community', 'meetups', 'explore')}
        >
          <Trans id="community.meetups.searchEmpty.explore">
            Explore Meetups
          </Trans>
        </Button>
      )}
    </Box>
  );
}
