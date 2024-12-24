import { ParentEntityItem } from '@/api/entities/types';
import { useJoinChallenge } from '../../challenges/hooks/use-join-challenge';
import { useGetEntitlements } from '@/entitlements/api/get';
import { useEffect } from 'react';

export type ChallengeAutoJoinProps = {
  entity: ParentEntityItem;
  canJoin: boolean;
  shouldAutoJoin: boolean;
};

export function ChallengeAutoJoin({
  entity,
  canJoin,
  shouldAutoJoin
}: ChallengeAutoJoinProps) {
  const { isLoading } = useGetEntitlements();
  const { handleJoin } = useJoinChallenge({ entity });

  useEffect(() => {
    if (!isLoading && shouldAutoJoin && canJoin) {
      void handleJoin();
    }
  }, [isLoading, canJoin, handleJoin, shouldAutoJoin]);

  return null;
}
