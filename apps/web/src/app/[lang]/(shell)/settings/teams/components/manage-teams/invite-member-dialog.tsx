'use client';

import React, { useMemo } from 'react';
import {
  useForm,
  FormContainer,
  useFieldArray,
  TextFieldElement,
  Control,
  UseFormWatch,
  useWatch
} from 'react-hook-form-mui';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Button,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Collapse,
  DialogProps,
  Unstable_Grid2 as Grid,
  IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useLingui } from '@lingui/react';
import { Plural, Trans } from '@lingui/macro';
import { TeamMember } from '../../api/read/query-options';
import useStableCallback from '@/hooks/use-stable-callback';
import { Close } from '@mui/icons-material';
import { useCreateTeamMember } from '../../api/create';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';

export type MembersListProps = {
  control: Control<InviteTeamMembersFormValues>;
};

function MembersList({ control }: MembersListProps) {
  const { i18n } = useLingui();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'members'
  });

  return (
    <>
      {fields.map((field, index) => (
        <Box key={field.id} mb={2}>
          <Grid container spacing={2} alignItems="center">
            <Grid xs={12} sm={3}>
              <TextFieldElement
                helperText={' '}
                name={`members.${index}.firstName`}
                label={i18n.t({
                  id: 'settings.teams.manage.invite.first-name.label',
                  message: 'First Name'
                })}
                placeholder={i18n.t({
                  id: 'settings.teams.manage.invite.first-name.placeholder',
                  message: 'Enter First Name'
                })}
                fullWidth
              />
            </Grid>
            <Grid xs={12} sm={3}>
              <TextFieldElement
                helperText={' '}
                name={`members.${index}.lastName`}
                label={i18n.t({
                  id: 'settings.teams.manage.invite.last-name.label',
                  message: 'Last Name'
                })}
                placeholder={i18n.t({
                  id: 'settings.teams.manage.invite.last-name.placeholder',
                  message: 'Enter Last Name'
                })}
                fullWidth
              />
            </Grid>
            <Grid xs={index === 0 ? 12 : 11} sm={5}>
              <TextFieldElement
                helperText={' '}
                name={`members.${index}.email`}
                label={i18n.t({
                  id: 'settings.teams.manage.invite.email.label',
                  message: 'Email'
                })}
                placeholder={i18n.t({
                  id: 'settings.teams.manage.invite.email.placeholder',
                  message: 'email@example.com'
                })}
                fullWidth
              />
            </Grid>
            <Grid xs={1}>
              {index > 0 && (
                <IconButton
                  onClick={() => remove(index)}
                  aria-label={i18n.t({
                    id: 'settings.teams.manage.invite.remove.aria-label',
                    message: 'Remove'
                  })}
                >
                  <Close />
                </IconButton>
              )}
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        startIcon={<AddIcon />}
        onClick={() => append({ firstName: '', lastName: '', email: '' })}
        variant="outlined"
        size="small"
      >
        <Trans id="settings.teams.manage.invite.add">Add Member</Trans>
      </Button>
    </>
  );
}

export type ProratedAmountProps = {
  watch: UseFormWatch<InviteTeamMembersFormValues>;
} & Pick<InviteTeamMembersDialogProps, 'availableSeats'>;

function ProratedAmount({ availableSeats, watch }: ProratedAmountProps) {
  const members = watch('members');
  const extraSeats = members.length - availableSeats;
  const showProratedAmount = extraSeats > 0;

  return (
    <Collapse in={showProratedAmount}>
      <Box mt={2} px={3} py={2} mx={-3} bgcolor={'background.default'}>
        <Typography color="text.secondary" gutterBottom>
          <Plural
            id="settings.teams.manage.invite.prorated-amount.title"
            value={extraSeats}
            one="Purchase # seat"
            other="Purchase # seats"
          />
        </Typography>
        <Typography>
          <Trans id="settings.teams.manage.invite.prorated-amount.description">
            Prorated amount for additional seats: $0
          </Trans>
        </Typography>
      </Box>
    </Collapse>
  );
}
type SendInvitesLabelProps = {
  control: Control<InviteTeamMembersFormValues>;
};
function SendInvitesLabel({ control }: SendInvitesLabelProps) {
  const members = useWatch({
    control,
    name: 'members'
  });

  const membersCount = members.length;

  return (
    <Plural
      id="settings.teams.manage.invite.send-invites"
      value={membersCount}
      one="Send # Invite"
      other="Send # Invites"
    />
  );
}

type InviteTeamMembersFormValues = {
  members: { firstName: string; lastName: string; email: string }[];
};

const defaultValues: InviteTeamMembersFormValues = {
  members: [{ firstName: '', lastName: '', email: '' }]
};

export type InviteTeamMembersDialogProps = DialogProps & {
  availableSeats: number;
  teamId: string;
};

export function InviteTeamMembersDialog({
  availableSeats,
  teamId,
  ...props
}: InviteTeamMembersDialogProps) {
  const lingui = useLingui();

  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<InviteTeamMembersFormValues> = yup
      .object()
      .shape({
        members: yup
          .array()
          .of(
            yup.object().shape({
              firstName: yup
                .string()
                .required(lingui.i18n.t('validations.required')),
              lastName: yup
                .string()
                .required(lingui.i18n.t('validations.required')),
              email: yup
                .string()
                .email(lingui.i18n.t('validations.invalid-email'))
                .required(lingui.i18n.t('validations.required'))
            })
          )
          .min(
            1,
            lingui.i18n.t({
              id: 'settings.teams.manage.invite.min-members',
              message: 'At least one member must be invited'
            })
          )
          .defined()
      });

    return yupResolver(schema);
  }, [lingui]);

  const formContext = useForm({
    resolver,
    defaultValues,
    mode: 'all'
  });

  const submitDisabled = !formContext.formState.isDirty;

  const close = useStableCallback(() => props.onClose?.({}, 'backdropClick'));

  const { mutateAsync: sendInvites, isPending: submitLoading } =
    useCreateTeamMember(teamId);

  const onSubmit = useStableCallback(
    async (data: InviteTeamMembersFormValues) => {
      try {
        await Promise.all(data.members.map((member) => sendInvites(member)));
        snackbarStore.set.create(
          'success',
          lingui.i18n.t({
            id: 'settings.teams.manage.invite.success',
            message: `Invites will be sent`
          })
        );
      } catch {
        snackbarStore.set.create(
          'error',
          lingui.i18n.t(`error.something-went-wrong`)
        );
      }
      close();
    }
  );

  const { control, watch } = formContext;

  return (
    <Dialog {...props} maxWidth="md" fullWidth>
      <DialogTitle>
        <Trans id="settings.teams.manage.invite.title">
          Invite Team Members
        </Trans>
      </DialogTitle>
      <FormContainer formContext={formContext} onSuccess={onSubmit}>
        <DialogContent>
          <MembersList control={control} />
          <ProratedAmount availableSeats={availableSeats} watch={watch} />
        </DialogContent>
        <DialogActions>
          <Button onClick={close} variant="text">
            <Trans id="settings.teams.manage.invite.cancel">Cancel</Trans>
          </Button>
          <LoadingButton
            loading={submitLoading}
            disabled={submitDisabled}
            type="submit"
          >
            <SendInvitesLabel control={control} />
          </LoadingButton>
        </DialogActions>
      </FormContainer>
    </Dialog>
  );
}
