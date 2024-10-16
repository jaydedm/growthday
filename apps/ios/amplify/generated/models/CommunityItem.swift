// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityItem: Embeddable {
  var authorId: String?
  var displayName: String?
  var profileImage: UserProfileImage?
  var entityInfo: CommunityItemEntityInfo?
  var content: String
  var parentId: String
  var parentType: CommunityItemParentType?
  var isPinned: Bool?
  var createdAt: Temporal.DateTime
  var socialProofId: String?
  var likesCount: Int?
  var commentsCount: Int?
}