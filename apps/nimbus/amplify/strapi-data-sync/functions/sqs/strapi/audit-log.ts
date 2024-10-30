/**
 * Model definition for AuditLog
 */
export interface IAuditLog {
  id: number;
  uid?: string;
  params?: { [key: string]: any };
  result?: { [key: string]: any };
  user?: { [key: string]: any };
  actionType?: string;
  changedId?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
