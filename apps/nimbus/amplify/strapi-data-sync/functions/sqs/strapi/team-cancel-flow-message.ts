/**
 * Model definition for Team-cancel-flow-message
 */
export interface ITeamCancelFlowMessage {
  id: number;
  header?: string;
  description?: string;
  confirmMessageText?: string;
  confirmButtonText?: string;
  closeButtonText?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
