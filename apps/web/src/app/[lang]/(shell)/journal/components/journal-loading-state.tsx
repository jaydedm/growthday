import { JournalSkeleton } from './journal-skeleton';

export function JournalLoadingState() {
  return Array(5)
    .fill(0)
    .map((_, i) => <JournalSkeleton key={i} />);
}
