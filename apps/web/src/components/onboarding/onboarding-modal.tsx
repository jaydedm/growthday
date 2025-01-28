'use client';

import { UserAttributesInput } from '@/__generated__/API';
import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import { getSubscriptionStatus } from '@/app/[lang]/(shell)/settings/membership-and-billing/utils/subscription';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import { Carousel } from '@/components/carousel';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { useLingui } from '@lingui/react';
import { Button, Theme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import compact from 'lodash-es/compact';
import range from 'lodash-es/range';
import { Suspense, useEffect } from 'react';
import { FormContainer, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';
import { TrialTransparency } from './slides/trial-transparency';
import { OnboardingCustomerCategory } from './slides/onboarding-customer-category';
import { OnboardingIntent } from './slides/onboarding-intent';
import { OnboardingSurveyInterests } from './slides/onboarding-survey-interests';
import { MobileAppDownload } from './slides/mobile-app-download';
import Skeleton from '@mui/material/Skeleton';

const defaultValues: UserAttributesInput = {
  intents: [],
  surveyCustCategory: null,
  surveyInterests: []
};

const slideNames = [
  'trial-transparency',
  'intent',
  'customer-category',
  'survey-interests',
  'mobile-app-download'
];

function validationSchemaResolver(i18n: I18n) {
  const schema = yup.object().shape({
    intents: yup
      .array()
      .of(yup.string().required(i18n.t('validations.required')))
      .required(i18n.t('validations.required')),
    surveyCustCategory: yup
      .mixed()
      .nullable()
      .oneOf(['ENTREPRENEUR', 'EMPLOYEE', 'STUDENT', 'EXECUTIVE', 'OTHER'])
      .required(i18n.t('validations.required')),
    surveyInterests: yup
      .array()
      .of(yup.string().required(i18n.t('validations.required')))
      .required(i18n.t('validations.required'))
  }) as yup.ObjectSchema<UserAttributesInput>;
  return yupResolver(schema);
}

const formId = 'onboarding-form';

function OnboardingModalContent() {
  const { i18n } = useLingui();
  const { data: userProfile } = useGetCurrentUserProfile();
  const { mutateAsync: updateUserProfile } = useUpdateUserProfile();
  const form = useForm<UserAttributesInput>({
    defaultValues,
    resolver: validationSchemaResolver(i18n)
  });
  const {
    active: { memberships: membershipSubscriptions }
  } = useStreamingUserSubscriptions();

  const membershipSubscription = membershipSubscriptions[0];
  const { isTrial } = getSubscriptionStatus(membershipSubscription);

  useEffect(() => {
    analytics.track('Element Visible', {
      element_id: 'onboarding-modal',
      type: 'MODAL',
      parent_id: 'Onboarding Modal'
    });
  }, []);

  useEffect(() => {
    if (userProfile?.attributes) {
      form.reset({
        intents: compact(
          userProfile.attributes.intents as UserAttributesInput['intents']
        ),
        surveyInterests: compact(
          userProfile.attributes
            .surveyInterests as UserAttributesInput['surveyInterests']
        ),
        surveyCustCategory: userProfile.attributes
          .surveyCustCategory as UserAttributesInput['surveyCustCategory']
      });
    }
  }, [form, userProfile]);

  const handleSubmit = async (values: UserAttributesInput) => {
    try {
      analytics.track('Click', {
        element_id: 'onboarding-submit-button',
        type: 'BUTTON',
        parent_id: 'Onboarding Modal',
        context: {
          intents: values.intents,
          survey_cust_category: values.surveyCustCategory,
          survey_interests: values.surveyInterests
        }
      });
      await updateUserProfile({ attributes: values });
      analytics.track('Onboarding Completed', {
        element_id: 'onboarding-flow',
        type: 'FORM',
        parent_id: 'Onboarding Modal',
        context: {
          intents: values.intents,
          survey_cust_category: values.surveyCustCategory,
          survey_interests: values.surveyInterests
        }
      });
    } catch (error) {
      console.error(error);
      // Silently fail and let user move through the flow
    }
  };

  return (
    <FormContainer
      FormProps={{ id: formId }}
      formContext={form}
      onSuccess={handleSubmit}
    >
      <Carousel
        grabCursor={false}
        allowTouchMove={false}
        slidesPerViewPerBreakpoint={1}
        hideNavigation
        autoHeight
        onInit={(swiper) => {
          analytics.track('Element Visible', {
            element_id: `onboarding-slide-${slideNames[swiper.activeIndex]}`,
            type: 'CAROUSEL',
            parent_id: 'Onboarding Modal',
            context: {
              slide_index: swiper.activeIndex,
              slide_name: slideNames[swiper.activeIndex],
              form_values: form.getValues()
            }
          });
        }}
        onSlideChange={(swiper) => {
          analytics.track('Element Visible', {
            element_id: `onboarding-slide-${slideNames[swiper.activeIndex]}`,
            type: 'CAROUSEL',
            parent_id: 'Onboarding Modal',
            context: {
              slide_index: swiper.activeIndex,
              slide_name: slideNames[swiper.activeIndex],
              form_values: form.getValues()
            }
          });
        }}
      >
        {membershipSubscription && isTrial && (
          <TrialTransparency subscription={membershipSubscription} />
        )}
        <OnboardingIntent />
        <OnboardingCustomerCategory />
        <OnboardingSurveyInterests formId={formId} />
        <MobileAppDownload />
      </Carousel>
    </FormContainer>
  );
}

function OnboardingModalSkeleton() {
  return (
    <>
      <Stack direction="column" spacing={3}>
        <Typography variant="h6">
          <Skeleton sx={{ maxWidth: 240, margin: 'auto' }} />
        </Typography>
        <Box display="flex" flexDirection="column" gap={1} flexWrap="wrap">
          {range(4).map((index) => {
            return (
              <Typography key={index}>
                <Skeleton />
              </Typography>
            );
          })}
        </Box>
        <Button disabled>&nbsp;</Button>
      </Stack>
    </>
  );
}

export function OnboardingModal() {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  return (
    <Dialog fullWidth maxWidth="sm" open fullScreen={isMobileView}>
      <DialogContent>
        <Stack direction="column" spacing={2}>
          <Box py={1} textAlign="center">
            <GrowthDayLogo
              sx={{
                height: {
                  xs: 36,
                  sm: 50.4
                },
                width: {
                  xs: 192,
                  sm: 268.8
                }
              }}
            />
          </Box>
          <Suspense fallback={<OnboardingModalSkeleton />}>
            <OnboardingModalContent />
          </Suspense>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
