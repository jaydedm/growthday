// swiftlint:disable all
import Amplify
import Foundation

extension ProfileImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case url
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let profileImage = ProfileImage.keys
    
    model.listPluralName = "ProfileImages"
    model.syncPluralName = "ProfileImages"
    
    model.fields(
      .field(profileImage.height, is: .optional, ofType: .int),
      .field(profileImage.width, is: .optional, ofType: .int),
      .field(profileImage.url, is: .required, ofType: .string)
    )
    }
}