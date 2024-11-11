// swiftlint:disable all
import Amplify
import Foundation

public struct Comment: Model {
  public let id: String
  public var content: String
  public var visibility: CommentVisibility
  public var threadId: String
  public var parentType: CommentParentType?
  public var type: CommentType?
  public var pinnedState: CommentPinnedState?
  public var version: Int?
  public var isEdited: Bool?
  internal var _author: LazyReference<UserProfile>
  public var author: UserProfile?   {
      get async throws { 
        try await _author.get()
      } 
    }
  public var likesCount: Int?
  public var likes: List<CommentLike>?
  public var commentsCount: Int?
  public var replies: List<Comment>?
  internal var _parent: LazyReference<Comment>
  public var parent: Comment?   {
      get async throws { 
        try await _parent.get()
      } 
    }
  public var createdAt: Temporal.DateTime
  public var images: [CdnImage?]?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      visibility: CommentVisibility,
      threadId: String,
      parentType: CommentParentType? = nil,
      type: CommentType? = nil,
      pinnedState: CommentPinnedState? = nil,
      version: Int? = nil,
      isEdited: Bool? = nil,
      author: UserProfile? = nil,
      likesCount: Int? = nil,
      likes: List<CommentLike>? = [],
      commentsCount: Int? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime,
      images: [CdnImage?]? = nil) {
    self.init(id: id,
      content: content,
      visibility: visibility,
      threadId: threadId,
      parentType: parentType,
      type: type,
      pinnedState: pinnedState,
      version: version,
      isEdited: isEdited,
      author: author,
      likesCount: likesCount,
      likes: likes,
      commentsCount: commentsCount,
      replies: replies,
      parent: parent,
      createdAt: createdAt,
      images: images,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      visibility: CommentVisibility,
      threadId: String,
      parentType: CommentParentType? = nil,
      type: CommentType? = nil,
      pinnedState: CommentPinnedState? = nil,
      version: Int? = nil,
      isEdited: Bool? = nil,
      author: UserProfile? = nil,
      likesCount: Int? = nil,
      likes: List<CommentLike>? = [],
      commentsCount: Int? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime,
      images: [CdnImage?]? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.visibility = visibility
      self.threadId = threadId
      self.parentType = parentType
      self.type = type
      self.pinnedState = pinnedState
      self.version = version
      self.isEdited = isEdited
      self._author = LazyReference(author)
      self.likesCount = likesCount
      self.likes = likes
      self.commentsCount = commentsCount
      self.replies = replies
      self._parent = LazyReference(parent)
      self.createdAt = createdAt
      self.images = images
      self.updatedAt = updatedAt
  }
  public mutating func setAuthor(_ author: UserProfile? = nil) {
    self._author = LazyReference(author)
  }
  public mutating func setParent(_ parent: Comment? = nil) {
    self._parent = LazyReference(parent)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      content = try values.decode(String.self, forKey: .content)
      visibility = try values.decode(CommentVisibility.self, forKey: .visibility)
      threadId = try values.decode(String.self, forKey: .threadId)
      parentType = try? values.decode(CommentParentType?.self, forKey: .parentType)
      type = try? values.decode(CommentType?.self, forKey: .type)
      pinnedState = try? values.decode(CommentPinnedState?.self, forKey: .pinnedState)
      version = try? values.decode(Int?.self, forKey: .version)
      isEdited = try? values.decode(Bool?.self, forKey: .isEdited)
      _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
      likesCount = try? values.decode(Int?.self, forKey: .likesCount)
      likes = try values.decodeIfPresent(List<CommentLike>?.self, forKey: .likes) ?? .init()
      commentsCount = try? values.decode(Int?.self, forKey: .commentsCount)
      replies = try values.decodeIfPresent(List<Comment>?.self, forKey: .replies) ?? .init()
      _parent = try values.decodeIfPresent(LazyReference<Comment>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      createdAt = try values.decode(Temporal.DateTime.self, forKey: .createdAt)
      images = try? values.decode([CdnImage].self, forKey: .images)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(content, forKey: .content)
      try container.encode(visibility, forKey: .visibility)
      try container.encode(threadId, forKey: .threadId)
      try container.encode(parentType, forKey: .parentType)
      try container.encode(type, forKey: .type)
      try container.encode(pinnedState, forKey: .pinnedState)
      try container.encode(version, forKey: .version)
      try container.encode(isEdited, forKey: .isEdited)
      try container.encode(_author, forKey: .author)
      try container.encode(likesCount, forKey: .likesCount)
      try container.encode(likes, forKey: .likes)
      try container.encode(commentsCount, forKey: .commentsCount)
      try container.encode(replies, forKey: .replies)
      try container.encode(_parent, forKey: .parent)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(images, forKey: .images)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}