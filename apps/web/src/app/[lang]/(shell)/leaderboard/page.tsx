import { redirect, RedirectType } from 'next/navigation';

export default async function LeaderboardPage() {
  redirect('/leaderboard/streaks', RedirectType.replace);
}
