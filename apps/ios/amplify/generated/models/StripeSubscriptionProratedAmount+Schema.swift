// swiftlint:disable all
import Amplify
import Foundation

extension StripeSubscriptionProratedAmount {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case totalInCents
    case subTotalInCents
    case taxInCents
    case currency
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeSubscriptionProratedAmount = StripeSubscriptionProratedAmount.keys
    
    model.listPluralName = "StripeSubscriptionProratedAmounts"
    model.syncPluralName = "StripeSubscriptionProratedAmounts"
    
    model.fields(
      .field(stripeSubscriptionProratedAmount.totalInCents, is: .optional, ofType: .int),
      .field(stripeSubscriptionProratedAmount.subTotalInCents, is: .optional, ofType: .int),
      .field(stripeSubscriptionProratedAmount.taxInCents, is: .optional, ofType: .int),
      .field(stripeSubscriptionProratedAmount.currency, is: .optional, ofType: .string)
    )
    }
}