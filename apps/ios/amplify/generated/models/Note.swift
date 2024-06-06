// swiftlint:disable all
import Amplify
import Foundation

public struct Note: Model {
  public let id: String
  public var content: String
  public var pinned: Bool
  public var entityPosition: Int?
  public var entityType: EntityType
  public var entityId: String
  public var owner: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      pinned: Bool,
      entityPosition: Int? = nil,
      entityType: EntityType,
      entityId: String,
      owner: String? = nil) {
    self.init(id: id,
      content: content,
      pinned: pinned,
      entityPosition: entityPosition,
      entityType: entityType,
      entityId: entityId,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      pinned: Bool,
      entityPosition: Int? = nil,
      entityType: EntityType,
      entityId: String,
      owner: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.pinned = pinned
      self.entityPosition = entityPosition
      self.entityType = entityType
      self.entityId = entityId
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}