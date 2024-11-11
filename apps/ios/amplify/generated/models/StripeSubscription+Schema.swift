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
    case lineItems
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
      .field(stripeSubscription.periodStart, is: .optional, ofType: .string),
      .field(stripeSubscription.periodEnd, is: .optional, ofType: .string),
      .field(stripeSubscription.trialStart, is: .optional, ofType: .string),
      .field(stripeSubscription.trialEnd, is: .optional, ofType: .string),
      .field(stripeSubscription.canceledAt, is: .optional, ofType: .string),
      .field(stripeSubscription.endedAt, is: .optional, ofType: .string),
      .field(stripeSubscription.createdAt, is: .optional, ofType: .string),
      .field(stripeSubscription.startDate, is: .optional, ofType: .string),
      .field(stripeSubscription.lineItems, is: .required, ofType: .embeddedCollection(of: StripeSubscriptionLineItem.self))
    )
    }
}