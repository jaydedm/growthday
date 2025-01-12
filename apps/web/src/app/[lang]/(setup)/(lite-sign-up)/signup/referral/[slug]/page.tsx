'use client';
import { setReferralCookie } from '@/utils/referral';
import { useRouter } from '@/hooks/use-router';
import { useEffect } from 'react';

interface params {
  slug: string;
}

export default function ReferralPage({params}: {params: params}) {
  const {slug} = params;
  const router = useRouter();

  useEffect(() => {
    setReferralCookie(slug);
    router.push(`https://growthday.com/referrals?via=${encodeURIComponent(slug)}`);
  }, [slug, router]);

  return <div></div>;
}