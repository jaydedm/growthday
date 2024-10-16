// swiftlint:disable all
import Amplify
import Foundation

extension StripeSubscriptionLineItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case priceId
    case amount
    case quantity
    case currency
    case interval
    case productId
    case productName
    case productImage
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeSubscriptionLineItem = StripeSubscriptionLineItem.keys
    
    model.listPluralName = "StripeSubscriptionLineItems"
    model.syncPluralName = "StripeSubscriptionLineItems"
    
    model.fields(
      .field(stripeSubscriptionLineItem.id, is: .required, ofType: .string),
      .field(stripeSubscriptionLineItem.priceId, is: .required, ofType: .string),
      .field(stripeSubscriptionLineItem.amount, is: .required, ofType: .int),
      .field(stripeSubscriptionLineItem.quantity, is: .required, ofType: .int),
      .field(stripeSubscriptionLineItem.currency, is: .required, ofType: .string),
      .field(stripeSubscriptionLineItem.interval, is: .optional, ofType: .enum(type: StripeSubscriptionLineItemInterval.self)),
      .field(stripeSubscriptionLineItem.productId, is: .required, ofType: .string),
      .field(stripeSubscriptionLineItem.productName, is: .optional, ofType: .string),
      .field(stripeSubscriptionLineItem.productImage, is: .optional, ofType: .string)
    )
    }
}