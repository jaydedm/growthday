// swiftlint:disable all
import Amplify
import Foundation

extension recommendedResult {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case items
    case recommendationId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recommendedResult = recommendedResult.keys
    
    model.listPluralName = "recommendedResults"
    model.syncPluralName = "recommendedResults"
    
    model.fields(
      .field(recommendedResult.items, is: .optional, ofType: .embeddedCollection(of: recommendedItem.self)),
      .field(recommendedResult.recommendationId, is: .optional, ofType: .string)
    )
    }
}