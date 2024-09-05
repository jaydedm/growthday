// swiftlint:disable all
import Amplify
import Foundation

public struct Message: Model {
  public let id: String
  public var content: String
  public var metadata: String?
  internal var _room: LazyReference<ChatRoom>
  public var room: ChatRoom?   {
      get async throws { 
        try await _room.get()
      } 
    }
  public var type: MessageType
  public var isPinned: Bool?
  internal var _authorId: LazyReference<UserProfile>
  public var authorId: UserProfile?   {
      get async throws { 
        try await _authorId.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      metadata: String? = nil,
      room: ChatRoom? = nil,
      type: MessageType,
      isPinned: Bool? = nil,
      authorId: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil) {
    self.init(id: id,
      content: content,
      metadata: metadata,
      room: room,
      type: type,
      isPinned: isPinned,
      authorId: authorId,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      metadata: String? = nil,
      room: ChatRoom? = nil,
      type: MessageType,
      isPinned: Bool? = nil,
      authorId: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.metadata = metadata
      self._room = LazyReference(room)
      self.type = type
      self.isPinned = isPinned
      self._authorId = LazyReference(authorId)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setRoom(_ room: ChatRoom? = nil) {
    self._room = LazyReference(room)
  }
  public mutating func setAuthorId(_ authorId: UserProfile? = nil) {
    self._authorId = LazyReference(authorId)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      content = try values.decode(String.self, forKey: .content)
      metadata = try? values.decode(String?.self, forKey: .metadata)
      _room = try values.decodeIfPresent(LazyReference<ChatRoom>.self, forKey: .room) ?? LazyReference(identifiers: nil)
      type = try values.decode(MessageType.self, forKey: .type)
      isPinned = try? values.decode(Bool?.self, forKey: .isPinned)
      _authorId = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .authorId) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(content, forKey: .content)
      try container.encode(metadata, forKey: .metadata)
      try container.encode(_room, forKey: .room)
      try container.encode(type, forKey: .type)
      try container.encode(isPinned, forKey: .isPinned)
      try container.encode(_authorId, forKey: .authorId)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}