// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityItem: Embeddable {
  var authorId: String?
  var displayName: String?
  var profileImage: CdnImage?
  var entityInfo: CommunityItemEntityInfo?
  var commentId: String
  var content: String?
  var isEdited: Bool?
  var parentId: String?
  var parentType: CommunityItemParentType?
  var pinnedState: CommunityItemPinnedState?
  var createdAt: Temporal.DateTime
  var likesCount: Int?
  var commentsCount: Int?
  var images: [CdnImage?]?
}