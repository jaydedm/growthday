// swiftlint:disable all
import Amplify
import Foundation

extension ItemCompletion {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case itemId
    case completed
    case deleted
    case order
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let itemCompletion = ItemCompletion.keys
    
    model.listPluralName = "ItemCompletions"
    model.syncPluralName = "ItemCompletions"
    
    model.fields(
      .field(itemCompletion.itemId, is: .optional, ofType: .string),
      .field(itemCompletion.completed, is: .optional, ofType: .bool),
      .field(itemCompletion.deleted, is: .optional, ofType: .bool),
      .field(itemCompletion.order, is: .optional, ofType: .int)
    )
    }
}