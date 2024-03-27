'use client';

import { usePathname } from 'next/navigation';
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
  
  return (
    <List sx={{ py: 2, px: 0 }}>

      <ListItem sx={{ py: '0', px: '12px' }}>
        <ListItemButton
          id="nav-home"
          selected={pathname === '/'}
          href="/"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-home',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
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

      <ListItem sx={{ py: '2px', px: '12px' }}>
        <ListItemButton
          id="nav-journal"
          selected={pathname === '/journal'}
          href="/journal"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-journal',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-life-scores"
          selected={pathname === '/life-scores'}
          href="/life-scores"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-life-scores',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-plan"
          selected={pathname === '/plans'}
          href="/plans"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-plan',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-challenges"
          selected={pathname === '/challenges'}
          href="/challenges"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-challenges',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-learn"
          selected={pathname === '/learn'}
          href="/learn"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-learn',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-community"
          selected={pathname === '/community'}
          href="/community"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-community',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-feedback"
          selected={pathname === '/feedback'}
          href="/feedback"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-feedback',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-settings"
          selected={pathname === '/settings'}
          href="/settings"
          sx={{ borderRadius: '8px', px: '12px' }}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-settings',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
          }}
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
          id="nav-notifications"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'nav-notifications',
              parent_id: 'left-nav',
              type: 'BUTTON'
            });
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
