'use client';

import React, { PropsWithChildren, ReactNode, Suspense, useMemo } from 'react';
import {
  useForm,
  useFieldArray,
  Control,
  useFormState,
  TextFieldElement,
  FormContainer,
  useWatch
} from 'react-hook-form-mui';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Button,
  Box,
  Typography,
  FormHelperText,
  Link,
  Unstable_Grid2 as Grid
} from '@mui/material';
import { lightBlue } from '@mui/material/colors';
import AddIcon from '@mui/icons-material/Add';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import {
  GiftSubscriptionOfferingsElement,
  GiftSubscriptionOfferingsElementLoading
} from './gift-subscription-offerings-element';
import { SendIcon } from '../assets/send-icon';
import { SelectionIcon } from '../assets/selection-icon';
import { GiftIcon } from '../assets/gift-icon';
import { GiftSubscriptionCheckoutDialog } from './gift-subscription-checkout-dialog';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import useStableCallback from '@/hooks/use-stable-callback';
import { useCreateGiftSubscriptions } from '../api/create';
import LoadingButton from '@mui/lab/LoadingButton';
import { snackbarStore } from '@/stores/snackbar-store';

const MaxGiftRecipients = 20;

type SectionHeadingProps = PropsWithChildren<{
  icon: ReactNode;
  title: ReactNode;
  caption: ReactNode;
}>;

function GiftSubscriptionFormSection({
  icon,
  title,
  caption,
  children
}: SectionHeadingProps) {
  return (
    <>
      <Grid container spacing={1}>
        <Grid>
          <Box
            sx={{
              borderRadius: '50%',
              height: 37,
              width: 37,
              backgroundColor: lightBlue[50],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </Box>
        </Grid>
        <Grid>
          <Typography>{caption}</Typography>
          <Typography variant="h6" gutterBottom>
            {title}
          </Typography>
        </Grid>
      </Grid>
      <Box ml={{ xs: 0, lg: '45px' }}>{children}</Box>
    </>
  );
}

// Define reusable types
type Recipient = {
  firstName: string | null;
  lastName: string | null;
  email: string;
};

export type GiftSubscriptionFormValues = {
  recipients: Recipient[];
  giftMessage: string | null;
  stripePriceId: string;
};

const defaultValues: GiftSubscriptionFormValues = {
  recipients: [{ firstName: '', lastName: '', email: '' }],
  giftMessage: '',
  stripePriceId: ''
};

type RecipientListProps = {
  control: Control<GiftSubscriptionFormValues>;
};

function RecipientList({ control }: RecipientListProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'recipients'
  });

  const { errors } = useFormState({
    control,
    name: 'recipients',
    exact: true
  });
  const recipientErrorMessage = errors.recipients?.root?.message;

  const { i18n } = useLingui();

  return (
    <Box mb={3}>
      <GiftSubscriptionFormSection
        icon={<SendIcon size={20} color="primary" />}
        title={
          <Trans id="settings.gift-subscription.form.recipients.title">
            Gift Recipients
          </Trans>
        }
        caption={
          <Trans id="settings.gift-subscription.form.recipients.caption">
            Step 1
          </Trans>
        }
      >
        {fields.map((field, index) => {
          const entryNumber = index + 1;

          return (
            <Box key={field.id} mb={1.5}>
              <Grid
                container
                alignItems={'center'}
                justifyContent={'space-between'}
              >
                <Grid>
                  <Typography variant="body2" mb={1}>
                    <Trans id="settings.gift-subscription.form.recipient.label">
                      Recipient {entryNumber}
                    </Trans>
                  </Typography>
                </Grid>
                {index > 0 && (
                  <Grid>
                    <Button variant="text" onClick={() => remove(index)}>
                      <Trans id="settings.gift-subscription.form.recipient.remove">
                        Remove
                      </Trans>
                    </Button>
                  </Grid>
                )}
              </Grid>
              <Grid container spacing={1.5}>
                <Grid xs={12} lg={4}>
                  <TextFieldElement
                    name={`recipients.${index}.firstName`}
                    fullWidth
                    placeholder={i18n.t({
                      id: 'settings.gift-subscription.form.recipient.first-name-placeholder',
                      message: 'First Name (Optional)'
                    })}
                  />
                </Grid>
                <Grid xs={12} lg={4}>
                  <TextFieldElement
                    name={`recipients.${index}.lastName`}
                    fullWidth
                    placeholder={i18n.t({
                      id: 'settings.gift-subscription.form.recipient.last-name-placeholder',
                      message: 'Last Name (Optional)'
                    })}
                  />
                </Grid>
                <Grid xs={12} lg={4}>
                  <TextFieldElement
                    name={`recipients.${index}.email`}
                    fullWidth
                    placeholder={i18n.t({
                      id: 'settings.gift-subscription.form.recipient.email-placeholder',
                      message: 'Email'
                    })}
                  />
                </Grid>
              </Grid>
            </Box>
          );
        })}
        {fields.length < MaxGiftRecipients && (
          <Box my={1.5}>
            <Button
              startIcon={<AddIcon />}
              onClick={() => append({ firstName: '', lastName: '', email: '' })}
              variant="outlined"
              size="small"
            >
              {i18n.t({
                id: 'settings.gift-subscription.form.add-recipient',
                message: 'Add recipient'
              })}
            </Button>
          </Box>
        )}
        <FormHelperText error={!!recipientErrorMessage}>
          {recipientErrorMessage ?? (
            <>
              <Trans id="settings.gift-subscription.form.recipient-helper-text">
                Save 10% off each membership when you gift to 5 people or more.
                Save 15% off when gifting to more than 10 people. Limit{' '}
                {MaxGiftRecipients}
                gifts. More than {MaxGiftRecipients}?
              </Trans>{' '}
              <Link href="mailto:support@growthday.com">
                <Trans id="settings.gift-subscription.form.recipient-helper-contact-support">
                  Contact support
                </Trans>
              </Link>
              .
            </>
          )}
        </FormHelperText>
      </GiftSubscriptionFormSection>
    </Box>
  );
}

type GiftMessageProps = {
  control: Control<GiftSubscriptionFormValues>;
};

const GiftMessageMaxLength = 100;

function GiftMessage({ control }: GiftMessageProps) {
  const message = useWatch({
    control,
    name: 'giftMessage',
    exact: true
  });

  const charactersUsed = message?.length;
  const lingui = useLingui();

  return (
    <Box mb={3}>
      <GiftSubscriptionFormSection
        icon={<GiftIcon size={20} color="primary" />}
        title={
          <Trans id="settings.gift-subscription.form.gift-message.title">
            Gift message
          </Trans>
        }
        caption={
          <Trans id="settings.gift-subscription.form.gift-message.caption">
            Step 3
          </Trans>
        }
      >
        <TextFieldElement
          name="giftMessage"
          fullWidth
          maxRows={5}
          minRows={2}
          multiline
          placeholder={lingui.i18n.t({
            id: 'settings.gift-subscription.form.gift-message.placeholder',
            message: 'Hey! Here is a gift for you...'
          })}
          helperText={
            <Trans id="settings.gift-subscription.form.gift-message.character-limit">
              {charactersUsed}/{GiftMessageMaxLength} characters left
            </Trans>
          }
        />
      </GiftSubscriptionFormSection>
    </Box>
  );
}

export function GiftSubscriptionForm() {
  const lingui = useLingui();
  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<GiftSubscriptionFormValues> = yup
      .object()
      .shape({
        recipients: yup
          .array()
          .of(
            yup.object().shape({
              firstName: yup.string().defined().nullable(),
              lastName: yup.string().defined().nullable(),
              email: yup
                .string()
                .email(lingui.i18n.t(`validations.invalid-email`))
                .required(lingui.i18n.t(`validations.required`))
            })
          )
          .min(
            1,
            lingui.i18n.t({
              id: `settings.gift-subscriptions.emails-min-size`,
              message: `The should be at least 1 email to invite`
            })
          )
          .max(
            MaxGiftRecipients,
            lingui.i18n.t({
              id: `settings.gift-subscriptions.emails-max-size`,
              message: `Cannot invite more than {MaxGiftRecipients} emails`,
              values: { MaxGiftRecipients }
            })
          )
          .defined(),
        giftMessage: yup
          .string()
          .defined()
          .nullable()
          .max(
            100,
            lingui.i18n.t({
              id: `validations.max-length`,
              values: { maxLength: GiftMessageMaxLength }
            })
          ),
        stripePriceId: yup
          .string()
          .defined()
          .required(lingui.i18n.t(`validations.required`))
      });

    return yupResolver(schema);
  }, [lingui.i18n]);

  const formContext = useForm<GiftSubscriptionFormValues>({
    resolver,
    defaultValues,
    mode: 'all'
  });

  const dialogState = usePopupState({
    variant: 'dialog'
  });

  const onCompleteCheckout = useStableCallback(() => {
    dialogState.open();
  });

  const { mutateAsync: createGiftSubscriptions, isPending: isSubmitting } =
    useCreateGiftSubscriptions();

  const onSubmit = useStableCallback(async (paymentMethodId: string) => {
    const data = formContext.getValues();
    try {
      dialogState.close();
      await createGiftSubscriptions({
        firstNames: data.recipients.map((recipient) => recipient.firstName),
        lastNames: data.recipients.map((recipient) => recipient.lastName),
        emails: data.recipients.map((recipient) => recipient.email),
        stripePriceIds: data.recipients.map(() => data.stripePriceId),
        paymentMethodId
      });
      snackbarStore.set.create(
        'success',
        lingui.i18n.t({
          id: 'settings.gift-subscription.form.success',
          message: `Gifts will be sent!`
        })
      );
      formContext.reset({
        ...defaultValues,
        stripePriceId: formContext.getValues('stripePriceId')
      });
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t(`error.something-went-wrong`)
      );
    }
  });

  const { control, formState } = formContext;
  const { isDirty } = formState;

  return (
    <FormContainer formContext={formContext} onSuccess={onCompleteCheckout}>
      <GiftSubscriptionCheckoutDialog
        control={control}
        onConfirm={onSubmit}
        {...bindDialog(dialogState)}
      />
      <RecipientList control={control} />
      <Box mb={3}>
        <GiftSubscriptionFormSection
          icon={<SelectionIcon size={20} color="primary" />}
          title={
            <Trans id="settings.gift-subscription.form.offerings.title">
              Select a Mastery Plan
            </Trans>
          }
          caption={
            <Trans id="settings.gift-subscription.form.offerings.caption">
              Step 2
            </Trans>
          }
        >
          <Suspense fallback={<GiftSubscriptionOfferingsElementLoading />}>
            <GiftSubscriptionOfferingsElement control={control} />
          </Suspense>
        </GiftSubscriptionFormSection>
      </Box>
      <GiftMessage control={control} />
      <Box display={'flex'} justifyContent={'flex-end'}>
        <LoadingButton
          type="submit"
          loading={isSubmitting}
          variant="contained"
          disabled={!isDirty}
        >
          <Trans id="settings.gift-subscription.form.submit">
            Complete checkout
          </Trans>
        </LoadingButton>
      </Box>
    </FormContainer>
  );
}
