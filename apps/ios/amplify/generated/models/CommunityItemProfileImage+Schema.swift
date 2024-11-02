// swiftlint:disable all
import Amplify
import Foundation

extension CommunityItemProfileImage {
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
    let communityItemProfileImage = CommunityItemProfileImage.keys
    
    model.listPluralName = "CommunityItemProfileImages"
    model.syncPluralName = "CommunityItemProfileImages"
    
    model.fields(
      .field(communityItemProfileImage.url, is: .optional, ofType: .string),
      .field(communityItemProfileImage.cdnId, is: .optional, ofType: .string),
      .field(communityItemProfileImage.width, is: .optional, ofType: .int),
      .field(communityItemProfileImage.height, is: .optional, ofType: .int)
    )
    }
}