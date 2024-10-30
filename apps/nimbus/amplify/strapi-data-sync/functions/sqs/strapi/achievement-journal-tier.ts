import { IAchievementBadge } from './achievement-badge';
import { IAchievementCelebration } from './achievement-celebration';
import { IAchievementCoin } from './achievement-coin';

/**
 * Model definition for achievement-journal-tier
 */
export interface IAchievementJournalTier {
  id: number;
  value?: number;
  coin?: IAchievementCoin;
  badge?: IAchievementBadge;
  celebration?: IAchievementCelebration;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
