// swiftlint:disable all
import Amplify
import Foundation

public struct Tag: Model {
  public let id: String
  public var name: String
  public var entities: List<EntityTag>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      name: String,
      entities: List<EntityTag>? = []) {
    self.init(id: id,
      name: name,
      entities: entities,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      name: String,
      entities: List<EntityTag>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.name = name
      self.entities = entities
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}