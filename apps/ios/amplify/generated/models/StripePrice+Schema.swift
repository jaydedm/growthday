// swiftlint:disable all
import Amplify
import Foundation

extension StripePrice {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case productId
    case name
    case amount
    case currency
    case interval
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripePrice = StripePrice.keys
    
    model.listPluralName = "StripePrices"
    model.syncPluralName = "StripePrices"
    
    model.fields(
      .field(stripePrice.id, is: .required, ofType: .string),
      .field(stripePrice.productId, is: .required, ofType: .string),
      .field(stripePrice.name, is: .required, ofType: .string),
      .field(stripePrice.amount, is: .required, ofType: .int),
      .field(stripePrice.currency, is: .required, ofType: .string),
      .field(stripePrice.interval, is: .optional, ofType: .enum(type: StripePriceInterval.self))
    )
    }
}