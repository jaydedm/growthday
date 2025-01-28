import Foundation
import Amplify

public struct ChatMessage: Model {
    public let id: String
    public var content: String
    public var mediaPosition: Int
    public var metadata: String?
    public var type: MessageType
    public var pinnedState: MessagePinnedState?
    public var author: ChatMessageUserProfile?
    public var createdAt: Temporal.DateTime?
    public var updatedAt: Temporal.DateTime?
}

public struct ChatMessageUserProfile: Model {
    public let owner: String?
    public var displayName: String?
    public var publicProfileId: String?
    public var profileImage: CdnImage?
    public var badges: UserProfileBadges?
}

extension ChatMessage: Equatable {
    public static func == (lhs: ChatMessage, rhs: ChatMessage) -> Bool {
        return lhs.id == rhs.id &&
               lhs.pinnedState == rhs.pinnedState &&
               lhs.updatedAt == rhs.updatedAt
    }
}
