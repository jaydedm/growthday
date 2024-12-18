import { decomposeUrl } from '@/utils/decompose-url';
import { Grid, Stack } from '@mui/material';
import Button from '@mui/material/Button';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { UserProfileProps } from '../types';
import { useLingui } from '@lingui/react';
import { ReactNode, useMemo, useState } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';
import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import urlJoin from 'proper-url-join';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import DialogActions from '@mui/material/DialogActions';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import InstagramIcon from '@mui/icons-material/Instagram';
import XIcon from '@mui/icons-material/X';
import FacebookIcon from '@mui/icons-material/Facebook';
import LanguageIcon from '@mui/icons-material/Language';
import { SocialMediaLinks } from '@/__generated__/API';
import { useUpdateUserProfile } from '../api/user-profile/update';
import { snackbarStore } from '@/stores/snackbar-store';

export type UserProfileEditSocialLinkProps = {
  onCancel?(): void;
  onSubmit(newValue: string): void;
  currentValue: string;
  urlPrefix?: string;
  label?: string;
  placeholder?: string;
  type: Exclude<keyof SocialMediaLinks, '__typename'>;
} & Pick<UserProfileSocialLinksProps, 'profile'>;

export type UserProfileEditSocialLinkDefaultValues = {
  value?: string | null | undefined;
};

const editFormId = 'user-profile.social-links.edit-form';

/**
 * Component to edit a social link
 * @param currentValue - Current username
 * @param label - Label for the social media link
 * @param placeholder - Placeholder for edit text
 * @param onCancel - Handle cancel
 * @param urlPrefix - Unchangeable prefix
 * @param type - Type of the link
 * @param profile - User profile
 */
export function UserProfileEditSocialLink({
  currentValue,
  label,
  placeholder,
  onCancel,
  urlPrefix,
  type,
  profile
}: UserProfileEditSocialLinkProps) {
  const defaultValues = {
    value: currentValue
  };
  const lingui = useLingui();

  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<UserProfileEditSocialLinkDefaultValues> =
      yup.object({
        value: yup.string().optional().nullable()
      });

    return yupResolver(schema);
  }, []);

  const formContext = useForm({
    defaultValues,
    resolver,
    mode: 'all'
  });

  const { mutateAsync: updateProfile } = useUpdateUserProfile();

  const onSubmit: FormContainerProps<UserProfileEditSocialLinkDefaultValues>['onSuccess'] =
    useStableCallback(async ({ value }) => {
      try {
        snackbarStore.set.close();

        if (type === 'website' && value) {
          value = decomposeUrl(value).href;
        }

        await updateProfile({
          socialMediaLinks: {
            ...profile.socialMediaLinks,
            [type]: value
          }
        });
        onCancel?.();
      } catch {
        snackbarStore.set.create(
          'error',
          lingui.i18n.t('error.something-went-wrong')
        );
      }
    });

  return (
    <>
      <DialogTitle>{label}</DialogTitle>
      <DialogContent>
        <FormContainer
          formContext={formContext}
          onSuccess={onSubmit}
          FormProps={{
            id: editFormId
          }}
        >
          <Stack direction={'row'} mt={1}>
            <Typography sx={{ pt: 1 }} variant={'subtitle2'}>
              {urlPrefix}
            </Typography>
            <TextFieldElement
              fullWidth
              size={'small'}
              placeholder={placeholder}
              name={'value'}
              aria-label={label}
            />
          </Stack>
        </FormContainer>
      </DialogContent>
      <DialogActions>
        <Button variant={'text'} color={'inherit'} onClick={onCancel}>
          <Trans id={'user-profile.social-links.edit-cancel'}>Cancel</Trans>
        </Button>
        <LoadingButton
          form={editFormId}
          type={'submit'}
          loading={formContext.formState.isSubmitting}
          disabled={!formContext.formState.isDirty}
        >
          <Trans id={'user-profile.social-links.edit-submit'}>Submit</Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

export type UserProfileDisplaySocialLinkProps = {
  icon: ReactNode;
  value: string | null | undefined;
  editPlaceholder: string;
  editLabel: string;
} & Pick<UserProfileSocialLinksProps, 'isOwner'> &
  Pick<UserProfileEditSocialLinkProps, 'urlPrefix' | 'type' | 'profile'>;

/**
 * Component to render and edit social media links
 * @param icon - Icon of the platform
 * @param value - Current link
 * @param editPlaceholder - Placeholder shown for edit dialog
 * @param editLabel - Label for edit text box
 * @param urlPrefix - Unchangeable prefix
 * @param isOwner - Allow editing link
 * @param type - type of social media platform
 * @param profile - User profile
 */
export function UserProfileDisplaySocialLink({
  icon,
  value,
  editPlaceholder,
  editLabel,
  urlPrefix,
  isOwner,
  type,
  profile
}: UserProfileDisplaySocialLinkProps) {
  const [editMode, setEditMode] = useState(false);

  const onEdit = useStableCallback(() => {
    if (isOwner) {
      setEditMode(true);
    }
  });
  const onEditCancel = useStableCallback(() => setEditMode(false));

  const redirectUrl = urlJoin(urlPrefix || '', value);

  if (!isOwner && !value) {
    return null;
  }

  const editOpen = Boolean(isOwner) && editMode;

  return (
    <Grid item>
      <Dialog fullWidth open={editOpen} onClose={onEditCancel}>
        <UserProfileEditSocialLink
          profile={profile}
          type={type}
          urlPrefix={urlPrefix}
          onCancel={onEditCancel}
          onSubmit={console.log}
          currentValue={value || ''}
          label={editLabel}
          placeholder={editPlaceholder}
        />
      </Dialog>
      <Button
        startIcon={icon}
        href={redirectUrl}
        target={'_blank'}
        onClick={(e) => {
          if (isOwner) {
            e.preventDefault();
            onEdit();
          }
        }}
        color={'inherit'}
        variant="outlined"
        size="small"
      >
        {value || editLabel}
      </Button>
    </Grid>
  );
}

export type UserProfileSocialLinksProps = Pick<
  UserProfileProps,
  'profile' | 'isOwner'
>;

/**
 * Displays and allows editing of all social media links
 * @param profile - User profile
 * @param isOwner - Allow editing
 */
export function UserProfileSocialLinks({
  profile,
  isOwner
}: UserProfileSocialLinksProps) {
  const lingui = useLingui();

  const linkedin = profile.socialMediaLinks?.linkedin;
  const x = profile.socialMediaLinks?.x;
  const facebook = profile.socialMediaLinks?.facebook;
  const instagram = profile.socialMediaLinks?.instagram;
  const website = profile.socialMediaLinks?.website;

  return (
    <Grid container spacing={2}>
      <UserProfileDisplaySocialLink
        profile={profile}
        type={'instagram'}
        urlPrefix={`https://www.instagram.com/`}
        icon={<InstagramIcon />}
        editPlaceholder={lingui.i18n.t({
          id: `user-profile.social-links.instagram-placeholder`,
          message: 'username'
        })}
        editLabel={lingui.i18n.t({
          id: `user-profile.social-links.add-instagram`,
          message: 'Add Instagram'
        })}
        value={instagram}
        isOwner={isOwner}
      />
      <UserProfileDisplaySocialLink
        profile={profile}
        type={'linkedin'}
        urlPrefix={`https://www.linkedin.com/in/`}
        icon={<LinkedInIcon />}
        editPlaceholder={lingui.i18n.t({
          id: `user-profile.social-links.linkedin-placeholder`,
          message: 'username'
        })}
        editLabel={lingui.i18n.t({
          id: `user-profile.social-links.add-linkedin`,
          message: 'Add LinkedIn'
        })}
        value={linkedin}
        isOwner={isOwner}
      />
      <UserProfileDisplaySocialLink
        profile={profile}
        type={'x'}
        urlPrefix={`https://www.x.com/`}
        icon={<XIcon />}
        editPlaceholder={lingui.i18n.t({
          id: `user-profile.social-links.x-placeholder`,
          message: 'username'
        })}
        editLabel={lingui.i18n.t({
          id: `user-profile.social-links.add-x`,
          message: 'Add X'
        })}
        value={x}
        isOwner={isOwner}
      />
      <UserProfileDisplaySocialLink
        profile={profile}
        type={'facebook'}
        urlPrefix={`https://www.facebook.com/`}
        icon={<FacebookIcon />}
        editPlaceholder={lingui.i18n.t({
          id: `user-profile.social-links.facebook-placeholder`,
          message: 'username'
        })}
        editLabel={lingui.i18n.t({
          id: `user-profile.social-links.add-facebook`,
          message: 'Add Facebook'
        })}
        value={facebook}
        isOwner={isOwner}
      />
      <UserProfileDisplaySocialLink
        profile={profile}
        type={'website'}
        icon={<LanguageIcon />}
        editPlaceholder={lingui.i18n.t({
          id: `user-profile.social-links.website-placeholder`,
          message: 'Website'
        })}
        editLabel={lingui.i18n.t({
          id: `user-profile.social-links.add-website`,
          message: 'Add Website'
        })}
        value={website}
        isOwner={isOwner}
      />
    </Grid>
  );
}
