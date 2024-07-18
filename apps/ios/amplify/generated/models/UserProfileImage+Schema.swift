// swiftlint:disable all
import Amplify
import Foundation

extension UserProfileImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case s3Key
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let userProfileImage = UserProfileImage.keys
    
    model.listPluralName = "UserProfileImages"
    model.syncPluralName = "UserProfileImages"
    
    model.fields(
      .field(userProfileImage.height, is: .optional, ofType: .int),
      .field(userProfileImage.width, is: .optional, ofType: .int),
      .field(userProfileImage.s3Key, is: .required, ofType: .string)
    )
    }
}