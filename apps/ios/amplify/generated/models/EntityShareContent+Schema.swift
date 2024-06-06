// swiftlint:disable all
import Amplify
import Foundation

extension EntityShareContent {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case title
    case description
    case images
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityShareContent = EntityShareContent.keys
    
    model.listPluralName = "EntityShareContents"
    model.syncPluralName = "EntityShareContents"
    
    model.fields(
      .field(entityShareContent.title, is: .required, ofType: .string),
      .field(entityShareContent.description, is: .required, ofType: .string),
      .field(entityShareContent.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self))
    )
    }
}