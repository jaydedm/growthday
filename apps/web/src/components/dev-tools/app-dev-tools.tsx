'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { isUserDev } from '@/utils/acl';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';

const SelectUserEntitlements = dynamic(
  () =>
    import('./select-user-entitlements').then(
      (mod) => mod.SelectUserEntitlements
    ),
  { ssr: false }
);

export function AppDevTools() {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();

  if (!isUserDev(user)) return null;

  return (
    <Paper sx={{ p: 3, m: 3 }}>
      <Typography gutterBottom variant="h6" component="div">
        Developer Tools
      </Typography>
      <SelectUserEntitlements />
      <div id="chat-dev-tools"></div>
    </Paper>
  );
}
