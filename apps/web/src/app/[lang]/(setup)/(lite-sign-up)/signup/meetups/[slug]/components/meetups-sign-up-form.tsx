'use client';

import { CampaignForm } from '@/app/[lang]/(setup)/campaign/[slug]/components/campaign-form';
import { campaignStore } from '@/app/[lang]/(setup)/campaign/[slug]/store/campaign-store';
import { MeetupPreview } from '@/app/[lang]/(shell)/meetups/api/get/query-options';
import { AspectRatio } from '@/components/aspect-ratio';
import { useRouter } from '@/hooks/use-router';
import useStableCallback from '@/hooks/use-stable-callback';
import { RenderHTML } from '@/libs/editor/html';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { Typography, Link, Box } from '@mui/material';
import Image from 'next/image';
import urlJoin from 'proper-url-join';

type MeetupsPreviewProps = Pick<MeetupsSignUpForm, 'meetup'>;

function MeetupPreviewCard({ meetup }: MeetupsPreviewProps) {
  const thumbnail = meetup.thumbnail;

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
        p: { xs: 1.5, sm: 2, md: 3 },
        mb: 3
      }}
    >
      {thumbnail?.url && (
        <AspectRatio ratio={[thumbnail.width ?? 0, thumbnail.height ?? 0]}>
          <Image src={thumbnail.url} fill alt={meetup.title} />
        </AspectRatio>
      )}
      <Typography variant="h6" textAlign="center">
        {meetup.title}
      </Typography>
    </Box>
  );
}

export type MeetupsSignUpForm = {
  meetup: MeetupPreview;
};

const analyticsParentId = 'Meetup Event Sign Up';
const formId = 'meetup-sign-up-form';
// Reuse campaign sign up flow
export function MeetupsSignUpForm({ meetup }: MeetupsSignUpForm) {
  const slug = meetup.slugId;
  const router = useRouter();
  const { i18n } = useLingui();

  const afterSignUp = useStableCallback(() => {
    router.replace(urlJoin('meetups', slug, { query: { join: 'true' } }));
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
    <Box maxWidth={'sm'} marginX="auto" pb={4}>
      <Typography variant="h6" textAlign="center" mb={3}>
        <Trans id="meetup-sign-up.title">
          Create your free account to watch
        </Trans>
      </Typography>
      <MeetupPreviewCard meetup={meetup} />
      <CampaignForm
        analyticsParentId={analyticsParentId}
        skipPaymentMethod
        afterSubmit={afterSignUp}
        formId={formId}
      />
      <Box mt={3}>
        <RenderHTML>{meetup.agenda}</RenderHTML>
      </Box>
      <Box mt={3}>
        <LoadingButton
          fullWidth
          type="submit"
          form={formId}
          loading={isLoading}
        >
          <Trans id="meetup-sign-up.button">Create Account</Trans>
        </LoadingButton>
      </Box>
      <Typography
        textAlign="center"
        color="text.secondary"
        variant="caption"
        component={'p'}
        mt={3}
      >
        <Trans id="meetup-sign-up.spam-warning">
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
