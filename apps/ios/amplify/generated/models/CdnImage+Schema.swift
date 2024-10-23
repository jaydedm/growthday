// swiftlint:disable all
import Amplify
import Foundation

extension CdnImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case url
    case cdnId
    case width
    case height
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let cdnImage = CdnImage.keys
    
    model.listPluralName = "CdnImages"
    model.syncPluralName = "CdnImages"
    
    model.fields(
      .field(cdnImage.url, is: .required, ofType: .string),
      .field(cdnImage.cdnId, is: .required, ofType: .string),
      .field(cdnImage.width, is: .optional, ofType: .int),
      .field(cdnImage.height, is: .optional, ofType: .int)
    )
    }
}