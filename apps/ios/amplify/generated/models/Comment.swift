// swiftlint:disable all
import Amplify
import Foundation

public struct Comment: Model {
  public let id: String
  public var content: String
  public var parentType: CommentParentType?
  public var type: CommentType?
  public var isPinned: Bool?
  public var version: Int?
  internal var _author: LazyReference<UserProfile>
  public var author: UserProfile?   {
      get async throws { 
        try await _author.get()
      } 
    }
  public var visibility: CommentVisibility?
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
      parentType: CommentParentType? = nil,
      type: CommentType? = nil,
      isPinned: Bool? = nil,
      version: Int? = nil,
      author: UserProfile? = nil,
      visibility: CommentVisibility? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime) {
    self.init(id: id,
      content: content,
      parentType: parentType,
      type: type,
      isPinned: isPinned,
      version: version,
      author: author,
      visibility: visibility,
      replies: replies,
      parent: parent,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      parentType: CommentParentType? = nil,
      type: CommentType? = nil,
      isPinned: Bool? = nil,
      version: Int? = nil,
      author: UserProfile? = nil,
      visibility: CommentVisibility? = nil,
      replies: List<Comment>? = [],
      parent: Comment? = nil,
      createdAt: Temporal.DateTime,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.parentType = parentType
      self.type = type
      self.isPinned = isPinned
      self.version = version
      self._author = LazyReference(author)
      self.visibility = visibility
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
      parentType = try? values.decode(CommentParentType?.self, forKey: .parentType)
      type = try? values.decode(CommentType?.self, forKey: .type)
      isPinned = try? values.decode(Bool?.self, forKey: .isPinned)
      version = try? values.decode(Int?.self, forKey: .version)
      _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
      visibility = try? values.decode(CommentVisibility?.self, forKey: .visibility)
      replies = try values.decodeIfPresent(List<Comment>?.self, forKey: .replies) ?? .init()
      _parent = try values.decodeIfPresent(LazyReference<Comment>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      createdAt = try values.decode(Temporal.DateTime.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(content, forKey: .content)
      try container.encode(parentType, forKey: .parentType)
      try container.encode(type, forKey: .type)
      try container.encode(isPinned, forKey: .isPinned)
      try container.encode(version, forKey: .version)
      try container.encode(_author, forKey: .author)
      try container.encode(visibility, forKey: .visibility)
      try container.encode(replies, forKey: .replies)
      try container.encode(_parent, forKey: .parent)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}