// swiftlint:disable all
import Amplify
import Foundation

extension CancelSubscriptionResult {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case success
    case message
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let cancelSubscriptionResult = CancelSubscriptionResult.keys
    
    model.listPluralName = "CancelSubscriptionResults"
    model.syncPluralName = "CancelSubscriptionResults"
    
    model.fields(
      .field(cancelSubscriptionResult.success, is: .optional, ofType: .bool),
      .field(cancelSubscriptionResult.message, is: .optional, ofType: .string)
    )
    }
}