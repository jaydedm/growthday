// swiftlint:disable all
import Amplify
import Foundation

public struct ChatRoom: Model {
  public let id: String
  public var entityId: String
  public var messages: List<Message>?
  public var bannedUsers: [String?]?
  public var moderators: [String?]?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entityId: String,
      messages: List<Message>? = [],
      bannedUsers: [String?]? = nil,
      moderators: [String?]? = nil,
      createdAt: Temporal.DateTime? = nil) {
    self.init(id: id,
      entityId: entityId,
      messages: messages,
      bannedUsers: bannedUsers,
      moderators: moderators,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entityId: String,
      messages: List<Message>? = [],
      bannedUsers: [String?]? = nil,
      moderators: [String?]? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.entityId = entityId
      self.messages = messages
      self.bannedUsers = bannedUsers
      self.moderators = moderators
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}