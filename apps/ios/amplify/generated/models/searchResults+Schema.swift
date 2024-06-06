// swiftlint:disable all
import Amplify
import Foundation

extension searchResults {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case took
    case total
    case hits
    case suggest
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let searchResults = searchResults.keys
    
    model.listPluralName = "searchResults"
    model.syncPluralName = "searchResults"
    
    model.fields(
      .field(searchResults.took, is: .optional, ofType: .int),
      .field(searchResults.total, is: .optional, ofType: .int),
      .field(searchResults.hits, is: .optional, ofType: .embeddedCollection(of: searchHitEntity.self)),
      .field(searchResults.suggest, is: .optional, ofType: .string)
    )
    }
}