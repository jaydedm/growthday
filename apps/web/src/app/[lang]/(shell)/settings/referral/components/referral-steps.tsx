'use client';

import { useGetReferralProfile } from '../api/get';
import { ReferralStep1 } from './step-1';
import { ReferralStep2 } from './step-2';
import { ReferralStep3 } from './step-3';
import { ReferralStep4 } from './step-4';

export function ReferralSteps() {
  const { data } = useGetReferralProfile();
  return (
    <>
      <ReferralStep1 />
      {data && (
        <>
          <ReferralStep2 />
          <ReferralStep3 />
          <ReferralStep4 />
        </>
      )}
    </>
  );
}
