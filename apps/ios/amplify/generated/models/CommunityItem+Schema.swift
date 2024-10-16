// swiftlint:disable all
import Amplify
import Foundation

extension CommunityItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case authorId
    case displayName
    case profileImage
    case entityInfo
    case content
    case parentId
    case parentType
    case isPinned
    case createdAt
    case socialProofId
    case likesCount
    case commentsCount
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let communityItem = CommunityItem.keys
    
    model.listPluralName = "CommunityItems"
    model.syncPluralName = "CommunityItems"
    
    model.fields(
      .field(communityItem.authorId, is: .optional, ofType: .string),
      .field(communityItem.displayName, is: .optional, ofType: .string),
      .field(communityItem.profileImage, is: .optional, ofType: .embedded(type: UserProfileImage.self)),
      .field(communityItem.entityInfo, is: .optional, ofType: .embedded(type: CommunityItemEntityInfo.self)),
      .field(communityItem.content, is: .required, ofType: .string),
      .field(communityItem.parentId, is: .required, ofType: .string),
      .field(communityItem.parentType, is: .optional, ofType: .enum(type: CommunityItemParentType.self)),
      .field(communityItem.isPinned, is: .optional, ofType: .bool),
      .field(communityItem.createdAt, is: .required, ofType: .dateTime),
      .field(communityItem.socialProofId, is: .optional, ofType: .string),
      .field(communityItem.likesCount, is: .optional, ofType: .int),
      .field(communityItem.commentsCount, is: .optional, ofType: .int)
    )
    }
}