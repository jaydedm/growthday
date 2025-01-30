'use client';

import { EntityImageType } from '@/__generated__/API';
import { EntityItem } from '@/api/entities/types';
import { CampaignForm } from '@/app/[lang]/(setup)/campaign/[slug]/components/campaign-form';
import { campaignStore } from '@/app/[lang]/(setup)/campaign/[slug]/store/campaign-store';
import { AspectRatio } from '@/components/aspect-ratio';
import { useRouter } from '@/hooks/use-router';
import useStableCallback from '@/hooks/use-stable-callback';
import { RenderHTML } from '@/libs/editor/html';
import { findEntityImages } from '@/utils/find-entity';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { Typography, Link, Box } from '@mui/material';
import Image from 'next/image';
import urlJoin from 'proper-url-join';

type EventPreviewProps = Pick<EventsSignUpForm, 'event'>;
function EventPreview({ event }: EventPreviewProps) {
  const thumbnail = findEntityImages(
    event,
    EntityImageType.THUMBNAIL,
    EntityImageType.BANNER
  ).at(0);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, sm: 2 },
        borderColor: 'divider',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 2,
        p: { xs: 1.5, sm: 2, md: 3 }
      }}
    >
      {thumbnail?.url && (
        <AspectRatio ratio={[thumbnail.width ?? 0, thumbnail.height ?? 0]}>
          <Image src={thumbnail.url} fill alt={event.title} />
        </AspectRatio>
      )}
      <Typography variant="h6" textAlign="center">
        {event.title}
      </Typography>
    </Box>
  );
}

export type EventsSignUpForm = {
  event: EntityItem;
};

const analyticsParentId = 'Live Event Sign Up';
const formId = 'live-event-sign-up-form';
// Reuse campaign sign up flow
export function EventsSignUpForm({ event }: EventsSignUpForm) {
  const slug = event.id;
  const router = useRouter();
  const { i18n } = useLingui();

  const afterSignUp = useStableCallback(() => {
    router.replace(
      urlJoin('learn', 'events', slug, { query: { join: 'true' } })
    );
  });

  const isLoading = campaignStore.useTracked.loading();

  const trackLinkClick = (linkType: 'terms' | 'privacy') => {
    analytics.track('Click', {
      element_id: `${linkType}-link`,
      type: 'BUTTON',
      parent_id: analyticsParentId
    });
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={{ xs: 1, sm: 2 }}
      maxWidth={560}
      marginX="auto"
      pb={4}
    >
      <Typography variant="h6" textAlign="center">
        <Trans id="event-sign-up.title">
          Create your free account to watch
        </Trans>
      </Typography>
      <EventPreview event={event} />
      <CampaignForm
        analyticsParentId={analyticsParentId}
        skipPaymentMethod
        afterSubmit={afterSignUp}
        formId={formId}
      />
      <LoadingButton
        size="large"
        fullWidth
        type="submit"
        form={formId}
        loading={isLoading}
      >
        <Trans id="event-sign-up.button">Create Account</Trans>
      </LoadingButton>
      <RenderHTML>{event.description}</RenderHTML>
      <Typography
        textAlign="center"
        color="text.secondary"
        variant="caption"
        component={'p'}
      >
        <Trans id="event-sign-up.spam-warning">
          You&apos;re one step away from extraordinary growth in your life.
          Unsubscribe anytime. By registering, you agree to our{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/terms"
            aria-label={i18n.t('campaign.aria.terms-of-use')}
            onClick={() => trackLinkClick('terms')}
          >
            terms of use
          </Link>{' '}
          and{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/privacy"
            aria-label={i18n.t('campaign.aria.privacy-policy')}
            onClick={() => trackLinkClick('privacy')}
          >
            privacy policy
          </Link>
          .
        </Trans>
      </Typography>
    </Box>
  );
}
