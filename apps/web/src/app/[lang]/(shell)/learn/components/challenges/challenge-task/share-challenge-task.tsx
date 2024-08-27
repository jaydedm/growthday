import { SocialShareBar } from '@/components/social-share/social-share-bar';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { ChallengeProgress } from '@/api/challenges/types';
import { useCompleteChallengeTask } from '@/api/challenges/complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { snackbarStore } from '@/stores/snackbar-store';
import { CustomChallengeTaskProps } from './custom-challenge-task';

type ShareChallengeTaskProps = {
  onShare(): void;
};

export function ShareChallengeTask({ onShare }: ShareChallengeTaskProps) {
  return <SocialShareBar onShare={onShare} />;
}
