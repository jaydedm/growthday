import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { UserProfile } from '../../common/types/types-cognito';

export interface KajabiWebhookEvent {
  detail: {
    properties: {
      offer_title: string;
      offer_internal_title: string;
      member_email: string;
      member_first_name: string;
      member_name: string;
      member_last_name: string;
      member_id: string;
      offer_id: string;
      offer_type: string;
      payment_transaction_id: string;
      payment_transaction_amount_paid_decimal: number;
      payment_transaction_currency: string;
      payment_transaction_created_at: string;
      payment_transaction_payment_processor: string;
      payment_transaction_payment_method: string;
      recurring_interval?: string;
      recurring_interval_count?: number;
    };
  };
}

export interface KajabiPurchase {
  transactionId: string;
  amount: number;
  currency: string;
  purchaseDate: Date;
  offerId: string;
  offerType: string;
  offerTitle: string;
  offerInternalTitle: string;
  interval?: string;
  intervalCount?: number;
  paymentProcessor: string;
  paymentMethod: string;
}

export function mapKajabiEventToPurchase(
  event: KajabiWebhookEvent
): KajabiPurchase {
  const props = event.detail.properties;

  return {
    transactionId: props.payment_transaction_id,
    amount: props.payment_transaction_amount_paid_decimal,
    currency: props.payment_transaction_currency,
    purchaseDate: new Date(props.payment_transaction_created_at),
    offerId: props.offer_id,
    offerType: props.offer_type,
    offerTitle: props.offer_title,
    offerInternalTitle: props.offer_internal_title,
    interval: props.recurring_interval,
    intervalCount: props.recurring_interval_count,
    paymentProcessor: props.payment_transaction_payment_processor,
    paymentMethod: props.payment_transaction_payment_method
  };
}

export interface KajabiEventProcessor {
  userProfile: UserProfile;
  purchase: KajabiPurchase;
  brazeAttributes: BrazeUserAttributes;
  purchaseEvents: BrazePurchase[];
  customEvents: BrazeCustomEvent[];
}
