// swiftlint:disable all
import Amplify
import Foundation

public struct EntityRelations: Model {
  public let id: String
  internal var _entity: LazyReference<Entity>
  public var entity: Entity?   {
      get async throws { 
        try await _entity.get()
      } 
    }
  public var entities: List<Entity>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entity: Entity? = nil,
      entities: List<Entity>? = []) {
    self.init(id: id,
      entity: entity,
      entities: entities,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entity: Entity? = nil,
      entities: List<Entity>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self._entity = LazyReference(entity)
      self.entities = entities
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setEntity(_ entity: Entity? = nil) {
    self._entity = LazyReference(entity)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _entity = try values.decodeIfPresent(LazyReference<Entity>.self, forKey: .entity) ?? LazyReference(identifiers: nil)
      entities = try values.decodeIfPresent(List<Entity>?.self, forKey: .entities) ?? .init()
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_entity, forKey: .entity)
      try container.encode(entities, forKey: .entities)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}