export interface BodiConfig {
  RUDDER_HOST: string;
  RUDDER_BODI_KEY: string;
  UPDATE_ATTRIBUTES_IN_RC: boolean;
}

export interface BodiUser {
  uuid: string;
  email: string;
  firstName: string;
  lastName: string;
  partnerSku: string;
  partnerSubscriptionId: string;
  partnerSubscriptionStart: number;
  partnerSubscriptionRenewed: number | undefined;
  subscriptionExpiry: number;
}

export enum PartnerEventType {
  SYNC_PURCHASE = 'SYNC_PURCHASE',
  SYNC_RENEWAL = 'SYNC_RENEWAL'
}

export interface PartnerSyncEvent {
  event: PartnerEventType;
  partnerId: 'bodi';
  sku: string;
  subscriptionId: string;
  subscriptionStart: number;
  subscriptionRenewed: number | undefined;
  subscriptionEnd: number;
  userUuid: string;
  userProfile: PartnerUserProfile;
}

export interface PartnerUserProfile {
  email: string;
  firstName?: string;
  lastName?: string;
  updateAttributesInRc: boolean;
}

export interface ProcessedTransaction {
  uuid: string;
  transactionId: string;
  processedAt: string;
}
