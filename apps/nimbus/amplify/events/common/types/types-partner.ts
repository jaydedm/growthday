import { RudderAwsEventBridgeEvent } from './types-rudder';

export enum PartnerEventType {
  CANCEL = 'CANCEL',
  RENEW = 'RENEW',
  SYNC_PURCHASE = 'SYNC_PURCHASE',
  SYNC_RENEWAL = 'SYNC_RENEWAL'
}

/**
 * RudderStack with AWS Event Bridge event wrapper for Partner events.
 */
export interface RudderPartnerEvent
  extends RudderAwsEventBridgeEvent<any, PartnerEventType, PartnerEvent> {}

export interface PartnerUserProfile {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | undefined;
  userId?: string | undefined;
}

export interface PartnerEvent {
  event: PartnerEventType;
  partnerId: 'bodi';
  sku?: string | undefined;
  subscriptionId: string;
  subscriptionStart?: number | undefined;
  subscriptionRenewed?: number | undefined;
  subscriptionEnd?: number | undefined;
  userUuid: string;
  userProfile?: PartnerUserProfile | undefined;
}

export interface PartnerSyncEvent {
  sku: string;
  subscriptionId: string;
  subscriptionStart: number;
  subscriptionRenewed: number | undefined;
  subscriptionEnd: number;
  userUuid: string;
  userProfile: PartnerUserProfile;
  type: PartnerEventType.SYNC_PURCHASE | PartnerEventType.SYNC_RENEWAL;
}
