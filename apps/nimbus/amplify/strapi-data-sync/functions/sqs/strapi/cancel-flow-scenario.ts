import { ICancelFlowModal } from './cancel-flow-modal';

/**
 * Model definition for Cancel-flow-scenario
 */
export interface ICancelFlowScenario {
  id: number;
  name: string;
  active: boolean;
  modals?: ICancelFlowModal[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
