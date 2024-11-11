// swiftlint:disable all
import Amplify
import Foundation

public struct Message: Model {
  public let id: String
  public var content: String
  public var mediaPosition: Int
  public var metadata: String?
  internal var _room: LazyReference<ChatRoom>
  public var room: ChatRoom?   {
      get async throws { 
        try await _room.get()
      } 
    }
  public var type: MessageType
  public var pinnedState: MessagePinnedState?
  public var isEdited: Bool?
  internal var _author: LazyReference<UserProfile>
  public var author: UserProfile?   {
      get async throws { 
        try await _author.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      mediaPosition: Int,
      metadata: String? = nil,
      room: ChatRoom? = nil,
      type: MessageType,
      pinnedState: MessagePinnedState? = nil,
      isEdited: Bool? = nil,
      author: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil) {
    self.init(id: id,
      content: content,
      mediaPosition: mediaPosition,
      metadata: metadata,
      room: room,
      type: type,
      pinnedState: pinnedState,
      isEdited: isEdited,
      author: author,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      mediaPosition: Int,
      metadata: String? = nil,
      room: ChatRoom? = nil,
      type: MessageType,
      pinnedState: MessagePinnedState? = nil,
      isEdited: Bool? = nil,
      author: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.mediaPosition = mediaPosition
      self.metadata = metadata
      self._room = LazyReference(room)
      self.type = type
      self.pinnedState = pinnedState
      self.isEdited = isEdited
      self._author = LazyReference(author)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setRoom(_ room: ChatRoom? = nil) {
    self._room = LazyReference(room)
  }
  public mutating func setAuthor(_ author: UserProfile? = nil) {
    self._author = LazyReference(author)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      content = try values.decode(String.self, forKey: .content)
      mediaPosition = try values.decode(Int.self, forKey: .mediaPosition)
      metadata = try? values.decode(String?.self, forKey: .metadata)
      _room = try values.decodeIfPresent(LazyReference<ChatRoom>.self, forKey: .room) ?? LazyReference(identifiers: nil)
      type = try values.decode(MessageType.self, forKey: .type)
      pinnedState = try? values.decode(MessagePinnedState?.self, forKey: .pinnedState)
      isEdited = try? values.decode(Bool?.self, forKey: .isEdited)
      _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(content, forKey: .content)
      try container.encode(mediaPosition, forKey: .mediaPosition)
      try container.encode(metadata, forKey: .metadata)
      try container.encode(_room, forKey: .room)
      try container.encode(type, forKey: .type)
      try container.encode(pinnedState, forKey: .pinnedState)
      try container.encode(isEdited, forKey: .isEdited)
      try container.encode(_author, forKey: .author)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}