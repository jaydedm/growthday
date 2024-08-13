// swiftlint:disable all
import Amplify
import Foundation

extension RenewOfferResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case success
    case message
    case requiresAction
    case paymentIntent
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let renewOfferResponse = RenewOfferResponse.keys
    
    model.listPluralName = "RenewOfferResponses"
    model.syncPluralName = "RenewOfferResponses"
    
    model.fields(
      .field(renewOfferResponse.success, is: .required, ofType: .bool),
      .field(renewOfferResponse.message, is: .required, ofType: .string),
      .field(renewOfferResponse.requiresAction, is: .optional, ofType: .bool),
      .field(renewOfferResponse.paymentIntent, is: .optional, ofType: .embedded(type: RenewOfferResponsePaymentIntent.self))
    )
    }
}