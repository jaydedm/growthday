import { SocialShareBar } from '@/components/social-share/social-share-bar';

type ShareChallengeTaskProps = {
  onShare(): void;
};

export function ShareChallengeTask({ onShare }: ShareChallengeTaskProps) {
  return <SocialShareBar onShare={onShare} />;
}
