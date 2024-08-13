// swiftlint:disable all
import Amplify
import Foundation

extension RenewOfferResponsePaymentIntent {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case clientSecret
    case type
    case subscriptionId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let renewOfferResponsePaymentIntent = RenewOfferResponsePaymentIntent.keys
    
    model.listPluralName = "RenewOfferResponsePaymentIntents"
    model.syncPluralName = "RenewOfferResponsePaymentIntents"
    
    model.fields(
      .field(renewOfferResponsePaymentIntent.id, is: .optional, ofType: .string),
      .field(renewOfferResponsePaymentIntent.clientSecret, is: .optional, ofType: .string),
      .field(renewOfferResponsePaymentIntent.type, is: .optional, ofType: .string),
      .field(renewOfferResponsePaymentIntent.subscriptionId, is: .optional, ofType: .string)
    )
    }
}