// swiftlint:disable all
import Amplify
import Foundation

public struct Note: Model {
  public let parentId: String
  public var parentType: NoteParentType?
  public let entityId: String
  public var entityType: EntityType?
  public var content: String
  public var pinnedState: NotePinnedState?
  public var createdAt: Temporal.DateTime?
  public let owner: String
  public var updatedAt: Temporal.DateTime?
  
  public init(parentId: String,
      parentType: NoteParentType? = nil,
      entityId: String,
      entityType: EntityType? = nil,
      content: String,
      pinnedState: NotePinnedState? = nil,
      createdAt: Temporal.DateTime? = nil,
      owner: String) {
    self.init(parentId: parentId,
      parentType: parentType,
      entityId: entityId,
      entityType: entityType,
      content: content,
      pinnedState: pinnedState,
      createdAt: createdAt,
      owner: owner,
      updatedAt: nil)
  }
  internal init(parentId: String,
      parentType: NoteParentType? = nil,
      entityId: String,
      entityType: EntityType? = nil,
      content: String,
      pinnedState: NotePinnedState? = nil,
      createdAt: Temporal.DateTime? = nil,
      owner: String,
      updatedAt: Temporal.DateTime? = nil) {
      self.parentId = parentId
      self.parentType = parentType
      self.entityId = entityId
      self.entityType = entityType
      self.content = content
      self.pinnedState = pinnedState
      self.createdAt = createdAt
      self.owner = owner
      self.updatedAt = updatedAt
  }
}