import { getI18nServer } from '@/i18n/server';
import { PageProps } from '@/types';
import { decodeBase64 } from '@/utils/base64';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { redirect } from 'next/navigation';
import { InviteForm } from './components/invite-form';

export default async function InvitePage({
  params: { lang },
  searchParams: { token }
}: PageProps<{}, { token?: string }>) {
  const email = token ? decodeBase64(token) : '';

  if (!email) {
    redirect('/');
  }

  return <InviteForm email={email} />;
}
