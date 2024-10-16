// swiftlint:disable all
import Amplify
import Foundation

public struct Note: Model {
  public let id: String
  public var content: String
  public var pinned: Bool
  public var entityPosition: Int?
  public var parentType: NoteParentType?
  public var parentId: String?
  public var entityId: String
  public var entityType: EntityType?
  public var createdAt: Temporal.DateTime
  public var owner: String?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      content: String,
      pinned: Bool,
      entityPosition: Int? = nil,
      parentType: NoteParentType? = nil,
      parentId: String? = nil,
      entityId: String,
      entityType: EntityType? = nil,
      createdAt: Temporal.DateTime,
      owner: String? = nil) {
    self.init(id: id,
      content: content,
      pinned: pinned,
      entityPosition: entityPosition,
      parentType: parentType,
      parentId: parentId,
      entityId: entityId,
      entityType: entityType,
      createdAt: createdAt,
      owner: owner,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      content: String,
      pinned: Bool,
      entityPosition: Int? = nil,
      parentType: NoteParentType? = nil,
      parentId: String? = nil,
      entityId: String,
      entityType: EntityType? = nil,
      createdAt: Temporal.DateTime,
      owner: String? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.content = content
      self.pinned = pinned
      self.entityPosition = entityPosition
      self.parentType = parentType
      self.parentId = parentId
      self.entityId = entityId
      self.entityType = entityType
      self.createdAt = createdAt
      self.owner = owner
      self.updatedAt = updatedAt
  }
}