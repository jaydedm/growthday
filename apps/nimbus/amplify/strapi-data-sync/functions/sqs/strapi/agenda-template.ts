/**
 * Model definition for agenda-template
 */
export interface IAgendaTemplate {
  id: number;
  title?: string;
  authorName?: string;
  template?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
