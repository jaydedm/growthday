// swiftlint:disable all
import Amplify
import Foundation

extension PurchaseTeamResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case success
    case message
    case requiresAction
    case teamId
    case subscriptionId
    case subscriptionItemId
    case stripeIntentId
    case stripeIntentClientSecret
    case stripeIntentType
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let purchaseTeamResponse = PurchaseTeamResponse.keys
    
    model.listPluralName = "PurchaseTeamResponses"
    model.syncPluralName = "PurchaseTeamResponses"
    
    model.fields(
      .field(purchaseTeamResponse.success, is: .required, ofType: .bool),
      .field(purchaseTeamResponse.message, is: .required, ofType: .string),
      .field(purchaseTeamResponse.requiresAction, is: .required, ofType: .bool),
      .field(purchaseTeamResponse.teamId, is: .optional, ofType: .string),
      .field(purchaseTeamResponse.subscriptionId, is: .optional, ofType: .string),
      .field(purchaseTeamResponse.subscriptionItemId, is: .optional, ofType: .string),
      .field(purchaseTeamResponse.stripeIntentId, is: .optional, ofType: .string),
      .field(purchaseTeamResponse.stripeIntentClientSecret, is: .optional, ofType: .string),
      .field(purchaseTeamResponse.stripeIntentType, is: .optional, ofType: .string)
    )
    }
}