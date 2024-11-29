'use client';

import { UserAttributesInput } from '@/__generated__/API';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import { Carousel } from '@/components/carousel';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import { compact } from 'lodash-es';
import { useEffect } from 'react';
import { FormContainer, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';
import { OnboardingCustomerCategory } from './slides/onboarding-customer-category';
import { OnboardingIntent } from './slides/onboarding-intent';
import { OnboardingSurveyInterests } from './slides/onboarding-survey-interests';
import { MobileAppDownload } from './slides/mobile-app-download';

export type OnboardingModalProps = DialogProps;

const defaultValues: UserAttributesInput = {
  intents: [],
  surveyCustCategory: null,
  surveyInterests: []
};

const slideNames = [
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

export function OnboardingModal(props: OnboardingModalProps) {
  const { i18n } = useLingui();
  const { data: userProfile } = useGetCurrentUserProfile();
  const { mutateAsync: updateUserProfile, isPending } = useUpdateUserProfile();
  const form = useForm<UserAttributesInput>({
    defaultValues,
    resolver: validationSchemaResolver(i18n)
  });

  useEffect(() => {
    if (props.open) {
      analytics.track('Element Visible', {
        element_id: 'onboarding-modal',
        type: 'MODAL',
        parent_id: 'Onboarding Modal'
      });
    }
  }, [props.open]);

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
          surveyCustCategory: values.surveyCustCategory,
          surveyInterests: values.surveyInterests
        }
      });
      await updateUserProfile({ attributes: values });
      analytics.track('Onboarding Completed', {
        element_id: 'onboarding-flow',
        type: 'FORM',
        parent_id: 'Onboarding Modal',
        context: {
          intents: values.intents,
          surveyCustCategory: values.surveyCustCategory,
          surveyInterests: values.surveyInterests
        }
      });
    } catch (error) {
      console.error(error);
      // Silently fail and let user move through the flow
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...props}>
      <DialogContent>
        <Stack direction="column" spacing={2}>
          <Box textAlign="center">
            <GrowthDayLogo />
          </Box>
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
                    slideIndex: swiper.activeIndex,
                    slideName: slideNames[swiper.activeIndex],
                    formValues: form.getValues()
                  }
                });
              }}
              onSlideChange={(swiper) => {
                analytics.track('Element Visible', {
                  element_id: `onboarding-slide-${slideNames[swiper.activeIndex]}`,
                  type: 'CAROUSEL',
                  parent_id: 'Onboarding Modal',
                  context: {
                    slideIndex: swiper.activeIndex,
                    slideName: slideNames[swiper.activeIndex],
                    formValues: form.getValues()
                  }
                });
              }}
            >
              <OnboardingIntent />
              <OnboardingCustomerCategory />
              <OnboardingSurveyInterests
                isLoading={isPending}
                formId={formId}
              />
              <MobileAppDownload />
            </Carousel>
          </FormContainer>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
