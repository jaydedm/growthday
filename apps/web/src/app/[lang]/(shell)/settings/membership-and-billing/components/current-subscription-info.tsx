import { CurrentSubscriptionSkeleton } from './current-subscription-skeleton';
import { Suspense } from 'react';
import { CurrentSubscriptionInfoContent } from './current-subscription-info-content';

export function CurrentSubscriptionInfo() {
  return (
    <Suspense fallback={<CurrentSubscriptionSkeleton />}>
      <CurrentSubscriptionInfoContent />
    </Suspense>
  );
}
