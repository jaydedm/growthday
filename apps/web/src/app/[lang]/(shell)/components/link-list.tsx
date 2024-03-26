'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { HomeIcon } from '@/assets/icons/home-icon';
import { JournalIcon } from '@/assets/icons/journal-icon';
import { LifeScoresIcon } from '@/assets/icons/life-scores-icon';
import { PlanIcon } from '@/assets/icons/plan-icon';
import { ChallengesIcon } from '@/assets/icons/challenges-icon';
import { LearnIcon } from '@/assets/icons/learn-icon';
import { CommunityIcon } from '@/assets/icons/community-icon';
import { FeedbackIcon } from '@/assets/icons/feedback-icon';
import { SettingsIcon } from '@/assets/icons/settings-icon';
import { NotificationIcon } from '@/assets/icons/notification-icon';

export function LinkList() {
  const pathname = usePathname();
  const router = useRouter();
  
  return (
    <List sx={{ py: 2, px: 0 }}>

      <ListItem sx={{ py: '0', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/'}
          onClick={() => {
            router.push('/');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <HomeIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.home">Home</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/journal'}
          onClick={() => {
            router.push('/journal');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <JournalIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.journal">Journal</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/life-scores'}
          onClick={() => {
            router.push('/life-scores');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <LifeScoresIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.life-scores">Life Scores</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/plans'}
          onClick={() => {
            router.push('/plans');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <PlanIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.plan">Plan</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/challenges'}
          onClick={() => {
            router.push('/challenges');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <ChallengesIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.challenges">Challenges</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/learn'}
          onClick={() => {
            router.push('/learn');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <LearnIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.learn">Learn</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/community'}
          onClick={() => {
            router.push('/community');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <CommunityIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.community">Community</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <Box sx={{ flexGrow: 1 }} />

      <ListItem sx={{ mt: '110px', py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/feedback'}
          onClick={() => {
            router.push('/feedback');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <FeedbackIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.feedback">Feedback</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          selected={pathname === '/settings'}
          onClick={() => {
            router.push('/settings');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.settings">Settings</Trans>}
          />
        </ListItemButton>
      </ListItem>

      <Divider sx={{ py: '2px' }} />

      <ListItem sx={{ py: '6px', px: '12px' }}>
        <ListItemButton
          onClick={() => {
            alert('TBD');
          }}
          sx={{ borderRadius: '8px', px: '12px' }}
        >
          <ListItemIcon>
            <NotificationIcon />
          </ListItemIcon>
          <ListItemText
            primary={<Trans id="left-nav.notifications">Notifications</Trans>}
          />
        </ListItemButton>
      </ListItem>
    
    </List>
  );
}
