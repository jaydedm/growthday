export enum PartnerEventType {
  CANCEL = 'CANCEL',
  RENEW = 'RENEW'
}

export interface PartnerEvent {
  event: PartnerEventType;
  partnerId: 'bodi';
  subscriptionId: string;
  subscriptionStart?: string | undefined;
  subscriptionEnd?: string | undefined;
  userId: string;
}
