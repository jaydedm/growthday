// swiftlint:disable all
import Amplify
import Foundation

extension StripeSubscription {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case status
    case periodStart
    case periodEnd
    case trialStart
    case trialEnd
    case canceledAt
    case endedAt
    case createdAt
    case startDate
    case item
    case product
    case type
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeSubscription = StripeSubscription.keys
    
    model.listPluralName = "StripeSubscriptions"
    model.syncPluralName = "StripeSubscriptions"
    
    model.fields(
      .field(stripeSubscription.id, is: .required, ofType: .string),
      .field(stripeSubscription.status, is: .optional, ofType: .enum(type: StripeSubscriptionStatus.self)),
      .field(stripeSubscription.periodStart, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.periodEnd, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.trialStart, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.trialEnd, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.canceledAt, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.endedAt, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.createdAt, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.startDate, is: .optional, ofType: .dateTime),
      .field(stripeSubscription.item, is: .required, ofType: .embedded(type: StripePurchaseLineItem.self)),
      .field(stripeSubscription.product, is: .required, ofType: .embedded(type: ProductCustomType.self)),
      .field(stripeSubscription.type, is: .optional, ofType: .enum(type: StripeSubscriptionType.self))
    )
    }
}