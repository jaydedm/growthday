// swiftlint:disable all
import Amplify
import Foundation

extension RecommendedResult {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case items
    case recommendationId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recommendedResult = RecommendedResult.keys
    
    model.listPluralName = "RecommendedResults"
    model.syncPluralName = "RecommendedResults"
    
    model.fields(
      .field(recommendedResult.items, is: .optional, ofType: .embeddedCollection(of: RecommendedItem.self)),
      .field(recommendedResult.recommendationId, is: .optional, ofType: .string)
    )
    }
}