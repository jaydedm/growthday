import { redirect, RedirectType } from 'next/navigation';

export default async function ChallengesPage() {
  redirect('/learn/challenges/active', RedirectType.replace);
}
