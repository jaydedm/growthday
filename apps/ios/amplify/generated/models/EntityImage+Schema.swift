// swiftlint:disable all
import Amplify
import Foundation

extension EntityImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case imageType
    case url
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityImage = EntityImage.keys
    
    model.listPluralName = "EntityImages"
    model.syncPluralName = "EntityImages"
    
    model.fields(
      .field(entityImage.height, is: .optional, ofType: .int),
      .field(entityImage.width, is: .optional, ofType: .int),
      .field(entityImage.imageType, is: .required, ofType: .enum(type: EntityImageType.self)),
      .field(entityImage.url, is: .required, ofType: .string)
    )
    }
}