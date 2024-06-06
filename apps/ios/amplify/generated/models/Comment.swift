// swiftlint:disable all
import Amplify
import Foundation

public struct Comment: Model {
  public let id: String
  public var content: String
  public var likesCount: Int?
  public var likes: List<CommentLike>?
  internal var _author: LazyReference<UserProfile>
  public var author: UserProfile?   {
      get async throws { 
        try await _author.get()
      } 
    }
  public var commentVisibility: CommentVisibility?
  public var entityId: String?
  public var replies: List<Comment>?
  internal var _parent: LazyReference<Comment>
  public var parent: Comment?   {
      get async throws { 
        try await _parent.get()
      } 
    }
  public var createdAt: Temporal.DateTime
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      likesCount: Int? = nil,
      likes: List<CommentLike>? = [],
      author: UserProfile? = nil,
      commentVisibility: CommentVisibility? = nil,
      entityId: String? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime) {
    self.init(id: id,
      content: content,
      likesCount: likesCount,
      likes: likes,
      author: author,
      commentVisibility: commentVisibility,
      entityId: entityId,
      replies: replies,
      parent: parent,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      likesCount: Int? = nil,
      likes: List<CommentLike>? = [],
      author: UserProfile? = nil,
      commentVisibility: CommentVisibility? = nil,
      entityId: String? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.likesCount = likesCount
      self.likes = likes
      self._author = LazyReference(author)
      self.commentVisibility = commentVisibility
      self.entityId = entityId
      self.replies = replies
      self._parent = LazyReference(parent)
      self.createdAt = createdAt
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
      likesCount = try? values.decode(Int?.self, forKey: .likesCount)
      likes = try values.decodeIfPresent(List<CommentLike>?.self, forKey: .likes) ?? .init()
      _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
      commentVisibility = try? values.decode(CommentVisibility?.self, forKey: .commentVisibility)
      entityId = try? values.decode(String?.self, forKey: .entityId)
      replies = try values.decodeIfPresent(List<Comment>?.self, forKey: .replies) ?? .init()
      _parent = try values.decodeIfPresent(LazyReference<Comment>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      createdAt = try values.decode(Temporal.DateTime.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(content, forKey: .content)
      try container.encode(likesCount, forKey: .likesCount)
      try container.encode(likes, forKey: .likes)
      try container.encode(_author, forKey: .author)
      try container.encode(commentVisibility, forKey: .commentVisibility)
      try container.encode(entityId, forKey: .entityId)
      try container.encode(replies, forKey: .replies)
      try container.encode(_parent, forKey: .parent)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}