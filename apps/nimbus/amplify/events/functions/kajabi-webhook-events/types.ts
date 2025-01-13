import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { UserProfile } from '../../common/types/types-cognito';

export interface KajabiWebhookEvent {
  detail: {
    properties: {
      member: {
        email: string;
        first_name: string;
        id: number;
        name: string;
      };
      offer: {
        id: number;
        internal_title: string;
        title: string;
        type: string;
      };
      payment_transaction: {
        amount_paid: number;
        amount_paid_decimal: number;
        coupon_code: string;
        created_at: string;
        currency: string;
        discount_amount: number;
        discount_amount_decimal: number;
        id: string;
        payment_method: string;
        payment_processor: string;
        quantity: number;
        sales_tax: number;
        sales_tax_decimal: number;
        subtotal: number;
        subtotal_decimal: number;
      };
      recurring?: {
        interval: string;
        interval_count: number;
      };
    };
  };
}

export interface KajabiPurchase {
  transactionId: string;
  amount: number;
  currency: string;
  purchaseDate: Date;
  offerId: number;
  offerType: string;
  offerTitle: string;
  offerInternalTitle: string;
  paymentProcessor: string;
  paymentMethod: string;
  recurringInterval?: string;
  recurringIntervalCount?: number;
}

export function mapKajabiEventToPurchase(
  event: KajabiWebhookEvent
): KajabiPurchase {
  const props = event.detail.properties;
  const transaction = props.payment_transaction;
  const offer = props.offer;

  // Base purchase object
  const purchase: KajabiPurchase = {
    transactionId: transaction.id,
    amount: transaction.amount_paid_decimal,
    currency: transaction.currency,
    purchaseDate: new Date(transaction.created_at),
    offerId: offer.id,
    offerType: offer.type,
    offerTitle: offer.title,
    offerInternalTitle: offer.internal_title,
    paymentProcessor: transaction.payment_processor,
    paymentMethod: transaction.payment_method
  };

  // Only add recurring fields if they exist
  if (props.recurring) {
    purchase.recurringInterval = props.recurring.interval;
    purchase.recurringIntervalCount = props.recurring.interval_count;
  }

  return purchase;
}

export interface KajabiEventProcessor {
  userProfile: UserProfile;
  purchase: KajabiPurchase;
  brazeAttributes: BrazeUserAttributes;
  purchaseEvents: BrazePurchase[];
  customEvents: BrazeCustomEvent[];
}
