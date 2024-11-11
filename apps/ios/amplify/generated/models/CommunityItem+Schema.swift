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
    case commentId
    case content
    case isEdited
    case parentId
    case parentType
    case pinnedState
    case createdAt
    case likesCount
    case commentsCount
    case images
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
      .field(communityItem.profileImage, is: .optional, ofType: .embedded(type: CdnImage.self)),
      .field(communityItem.entityInfo, is: .optional, ofType: .embedded(type: CommunityItemEntityInfo.self)),
      .field(communityItem.commentId, is: .required, ofType: .string),
      .field(communityItem.content, is: .optional, ofType: .string),
      .field(communityItem.isEdited, is: .optional, ofType: .bool),
      .field(communityItem.parentId, is: .optional, ofType: .string),
      .field(communityItem.parentType, is: .optional, ofType: .enum(type: CommunityItemParentType.self)),
      .field(communityItem.pinnedState, is: .optional, ofType: .enum(type: CommunityItemPinnedState.self)),
      .field(communityItem.createdAt, is: .required, ofType: .dateTime),
      .field(communityItem.likesCount, is: .optional, ofType: .int),
      .field(communityItem.commentsCount, is: .optional, ofType: .int),
      .field(communityItem.images, is: .optional, ofType: .embeddedCollection(of: CdnImage.self))
    )
    }
}