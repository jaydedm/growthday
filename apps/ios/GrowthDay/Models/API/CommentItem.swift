import Foundation
import Amplify

public struct CommentItem: Model {
    public let id: String
    public var content: String
    public var visibility: CommentVisibility
    public var threadId: String
    public var parentId: String?
    public var parentType: CommentParentType?
    public var type: CommentType?
    public var pinnedState: CommentPinnedState?
    public var version: Int?
    public var images: [CdnImage?]?

    public var author: CommentItemUserProfile?
    public var createdAt: Temporal.DateTime
    public var updatedAt: Temporal.DateTime?

    public var replies: List<CommentItem>?
    public var likesCount: Int?
    public var likes: List<CommentLike>?
    public var commentsCount: Int?

}

public struct CommentItemUserProfile: Model {
    public let owner: String?
    public var displayName: String?
    public var publicProfileId: String?
    public var profileImage: CdnImage?
    public var badges: UserProfileBadges?

}

extension CommentItem: Equatable {
    public static func == (lhs: CommentItem, rhs: CommentItem) -> Bool {
        return lhs.id == rhs.id &&
               lhs.pinnedState == rhs.pinnedState &&
               lhs.updatedAt == rhs.updatedAt &&
               lhs.likesCount == rhs.likesCount &&
               lhs.commentsCount == rhs.commentsCount  &&
               lhs.images?.count == rhs.images?.count
    }
}
