import { CampaignForm, CampaignFormInput } from './campaign-form';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Typography from '@mui/material/Typography';

export type CampaignStep1Props = {
  formId: string;
  onNext: (email: string) => void;
};

export function CampaignStep1({ formId, onNext }: CampaignStep1Props) {
  const handleNext = (data: CampaignFormInput) => {
    analytics.track('Email Opt-In', {
      element_id: 'email-open-in-button',
      type: 'FORM',
      parent_id: 'Campaign Page',
      context: {
        email: data.email
      }
    });
    onNext(data.email);
  };
  return (
    <>
      <Typography variant="h6" textAlign="center">
        <Trans id="campaign.offering.whatsYourEmail">
          What&apos;s your email?
        </Trans>
      </Typography>
      <CampaignForm skipPaymentMethod formId={formId} onSubmit={handleNext} />
      <LoadingButton
        id="email-open-in-button"
        size="large"
        type="submit"
        form={formId}
      >
        <Trans id="campaign.offering.signUp">Sign Up</Trans>
      </LoadingButton>
    </>
  );
}
