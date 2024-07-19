/**
 * Model definition for daily-journal-message
 */
export interface IDailyJournalMessages {
  id: number;
  firstUserTitle?: string;
  firstUserDescription?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
