// swiftlint:disable all
import Amplify
import Foundation

public struct Asset: Model {
  public let id: String
  public var locator: String
  public var title: String?
  public var description: String?
  public var assetType: AssetType
  internal var _offering: LazyReference<Offering>
  public var offering: Offering?   {
      get async throws { 
        try await _offering.get()
      } 
    }
  internal var _entity: LazyReference<Entity>
  public var entity: Entity?   {
      get async throws { 
        try await _entity.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      locator: String,
      title: String? = nil,
      description: String? = nil,
      assetType: AssetType,
      offering: Offering? = nil,
      entity: Entity? = nil) {
    self.init(id: id,
      locator: locator,
      title: title,
      description: description,
      assetType: assetType,
      offering: offering,
      entity: entity,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      locator: String,
      title: String? = nil,
      description: String? = nil,
      assetType: AssetType,
      offering: Offering? = nil,
      entity: Entity? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.locator = locator
      self.title = title
      self.description = description
      self.assetType = assetType
      self._offering = LazyReference(offering)
      self._entity = LazyReference(entity)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setOffering(_ offering: Offering? = nil) {
    self._offering = LazyReference(offering)
  }
  public mutating func setEntity(_ entity: Entity? = nil) {
    self._entity = LazyReference(entity)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      locator = try values.decode(String.self, forKey: .locator)
      title = try? values.decode(String?.self, forKey: .title)
      description = try? values.decode(String?.self, forKey: .description)
      assetType = try values.decode(AssetType.self, forKey: .assetType)
      _offering = try values.decodeIfPresent(LazyReference<Offering>.self, forKey: .offering) ?? LazyReference(identifiers: nil)
      _entity = try values.decodeIfPresent(LazyReference<Entity>.self, forKey: .entity) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(locator, forKey: .locator)
      try container.encode(title, forKey: .title)
      try container.encode(description, forKey: .description)
      try container.encode(assetType, forKey: .assetType)
      try container.encode(_offering, forKey: .offering)
      try container.encode(_entity, forKey: .entity)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}