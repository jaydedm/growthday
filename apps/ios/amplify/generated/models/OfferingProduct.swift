// swiftlint:disable all
import Amplify
import Foundation

public struct OfferingProduct: Model {
  public let id: String
  internal var _offering: LazyReference<Offering>
  public var offering: Offering?   {
      get async throws { 
        try await _offering.get()
      } 
    }
  internal var _product: LazyReference<Product>
  public var product: Product?   {
      get async throws { 
        try await _product.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      offering: Offering? = nil,
      product: Product? = nil) {
    self.init(id: id,
      offering: offering,
      product: product,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      offering: Offering? = nil,
      product: Product? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self._offering = LazyReference(offering)
      self._product = LazyReference(product)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setOffering(_ offering: Offering? = nil) {
    self._offering = LazyReference(offering)
  }
  public mutating func setProduct(_ product: Product? = nil) {
    self._product = LazyReference(product)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _offering = try values.decodeIfPresent(LazyReference<Offering>.self, forKey: .offering) ?? LazyReference(identifiers: nil)
      _product = try values.decodeIfPresent(LazyReference<Product>.self, forKey: .product) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_offering, forKey: .offering)
      try container.encode(_product, forKey: .product)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}