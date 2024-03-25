'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Trans } from '@lingui/macro';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import HomeIcon from '@mui/icons-material/Home';

export function LinkList() {
  const pathname = usePathname();
  const router = useRouter();
  
  return (
    <List sx={{ p: 0 }}>

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/'}
          onClick={() => {
            router.push('/');
          }}
        >
          <ListItemIcon>
            <HomeIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.home">Home</Trans>}
          />
        </ListItemButton>
      </ListItem>

    </List>
  );
}
