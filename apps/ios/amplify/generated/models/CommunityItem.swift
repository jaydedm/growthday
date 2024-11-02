// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityItem: Embeddable {
  var authorId: String?
  var displayName: String?
  var profileImage: CommunityItemProfileImage?
  var entityInfo: CommunityItemEntityInfo?
  var commentId: String
  var content: String?
  var parentId: String?
  var parentType: CommunityItemParentType?
  var pinnedState: CommunityItemPinnedState?
  var createdAt: Temporal.DateTime
  var likesCount: Int?
  var commentsCount: Int?
}