// swiftlint:disable all
import Amplify
import Foundation

extension StripeIntentResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case type
    case clientSecret
    case invoiceId
    case offerId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeIntentResponse = StripeIntentResponse.keys
    
    model.listPluralName = "StripeIntentResponses"
    model.syncPluralName = "StripeIntentResponses"
    
    model.fields(
      .field(stripeIntentResponse.id, is: .optional, ofType: .string),
      .field(stripeIntentResponse.type, is: .optional, ofType: .string),
      .field(stripeIntentResponse.clientSecret, is: .optional, ofType: .string),
      .field(stripeIntentResponse.invoiceId, is: .optional, ofType: .string),
      .field(stripeIntentResponse.offerId, is: .optional, ofType: .string)
    )
    }
}