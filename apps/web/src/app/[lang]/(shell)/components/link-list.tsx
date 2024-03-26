'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Trans } from '@lingui/macro';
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/journal'}
          onClick={() => {
            router.push('/journal');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/life-scores'}
          onClick={() => {
            router.push('/life-scores');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/plans'}
          onClick={() => {
            router.push('/plans');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/challenges'}
          onClick={() => {
            router.push('/challenges');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/learn'}
          onClick={() => {
            router.push('/learn');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/community'}
          onClick={() => {
            router.push('/community');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/feedback'}
          onClick={() => {
            router.push('/feedback');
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

      <ListItem sx={{ p: 0 }}>
        <ListItemButton
          selected={pathname === '/settings'}
          onClick={() => {
            router.push('/settings');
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

    </List>
  );
}
