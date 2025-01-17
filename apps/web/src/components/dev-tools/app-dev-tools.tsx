'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { isUserDev } from '@/utils/acl';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';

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
  const devOpen = entitlementsStore.useTracked.devOpen();

  if (!isUserDev(user)) return null;

  return (
    <Drawer
      open={devOpen}
      onClose={() => entitlementsStore.set.devOpen(false)}
      variant="temporary"
      anchor="bottom"
      PaperProps={{ sx: { p: 2 } }}
    >
      <Typography gutterBottom variant="h6" component="div">
        Developer Tools
      </Typography>
      <SelectUserEntitlements />
      <div id="chat-dev-tools"></div>
    </Drawer>
  );
}
