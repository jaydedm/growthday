import { redirect } from 'next/navigation';

export default async function ChallengesPage() {
  redirect('/learn/challenges/active');
}
