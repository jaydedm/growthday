// swiftlint:disable all
import Amplify
import Foundation

extension HasNewFeedItemsResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case numItems
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let hasNewFeedItemsResponse = HasNewFeedItemsResponse.keys
    
    model.listPluralName = "HasNewFeedItemsResponses"
    model.syncPluralName = "HasNewFeedItemsResponses"
    
    model.fields(
      .field(hasNewFeedItemsResponse.numItems, is: .optional, ofType: .int)
    )
    }
}