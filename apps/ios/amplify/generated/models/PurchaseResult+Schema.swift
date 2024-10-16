// swiftlint:disable all
import Amplify
import Foundation

extension PurchaseResult {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case success
    case message
    case requiresAction
    case paymentIntents
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let purchaseResult = PurchaseResult.keys
    
    model.listPluralName = "PurchaseResults"
    model.syncPluralName = "PurchaseResults"
    
    model.fields(
      .field(purchaseResult.success, is: .required, ofType: .bool),
      .field(purchaseResult.message, is: .optional, ofType: .string),
      .field(purchaseResult.requiresAction, is: .optional, ofType: .bool),
      .field(purchaseResult.paymentIntents, is: .optional, ofType: .embeddedCollection(of: StripeIntentResponse.self))
    )
    }
}
