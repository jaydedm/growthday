import { ParentEntityItem } from '@/api/entities/types';
import { useJoinChallenge } from '../../challenges/hooks/use-join-challenge';
import { useGetEntitlements } from '@/entitlements/api/get';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export type ChallengeAutoJoinProps = {
  entity: ParentEntityItem;
  canJoin: boolean;
};

export function ChallengeAutoJoin({ entity, canJoin }: ChallengeAutoJoinProps) {
  const searchParams = useSearchParams();
  const { isLoading } = useGetEntitlements();
  const { handleJoin } = useJoinChallenge({ entity });
  const shouldAutoJoin = searchParams.get('join') === 'true';

  useEffect(() => {
    if (!isLoading && shouldAutoJoin && canJoin) {
      void handleJoin();
    }
  }, [isLoading, canJoin, handleJoin, shouldAutoJoin]);

  return null;
}
