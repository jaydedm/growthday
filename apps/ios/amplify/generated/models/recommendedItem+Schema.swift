// swiftlint:disable all
import Amplify
import Foundation

extension recommendedItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case itemId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recommendedItem = recommendedItem.keys
    
    model.listPluralName = "recommendedItems"
    model.syncPluralName = "recommendedItems"
    
    model.fields(
      .field(recommendedItem.itemId, is: .optional, ofType: .string)
    )
    }
}