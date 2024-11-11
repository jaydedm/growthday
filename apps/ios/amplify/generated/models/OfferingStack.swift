// swiftlint:disable all
import Amplify
import Foundation

public struct OfferingStack: Model {
  public let id: String
  public var readableTitle: String
  internal var _offering: LazyReference<Offering>
  public var offering: Offering?   {
      get async throws { 
        try await _offering.get()
      } 
    }
  internal var _orderBump: LazyReference<Offering>
  public var orderBump: Offering?   {
      get async throws { 
        try await _orderBump.get()
      } 
    }
  internal var _upsell: LazyReference<OfferingStackUpsell>
  public var upsell: OfferingStackUpsell?   {
      get async throws { 
        try await _upsell.get()
      } 
    }
  public var campaign: List<Campaign>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      readableTitle: String,
      offering: Offering? = nil,
      orderBump: Offering? = nil,
      upsell: OfferingStackUpsell? = nil,
      campaign: List<Campaign>? = []) {
    self.init(id: id,
      readableTitle: readableTitle,
      offering: offering,
      orderBump: orderBump,
      upsell: upsell,
      campaign: campaign,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      readableTitle: String,
      offering: Offering? = nil,
      orderBump: Offering? = nil,
      upsell: OfferingStackUpsell? = nil,
      campaign: List<Campaign>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.readableTitle = readableTitle
      self._offering = LazyReference(offering)
      self._orderBump = LazyReference(orderBump)
      self._upsell = LazyReference(upsell)
      self.campaign = campaign
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setOffering(_ offering: Offering? = nil) {
    self._offering = LazyReference(offering)
  }
  public mutating func setOrderBump(_ orderBump: Offering? = nil) {
    self._orderBump = LazyReference(orderBump)
  }
  public mutating func setUpsell(_ upsell: OfferingStackUpsell? = nil) {
    self._upsell = LazyReference(upsell)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      readableTitle = try values.decode(String.self, forKey: .readableTitle)
      _offering = try values.decodeIfPresent(LazyReference<Offering>.self, forKey: .offering) ?? LazyReference(identifiers: nil)
      _orderBump = try values.decodeIfPresent(LazyReference<Offering>.self, forKey: .orderBump) ?? LazyReference(identifiers: nil)
      _upsell = try values.decodeIfPresent(LazyReference<OfferingStackUpsell>.self, forKey: .upsell) ?? LazyReference(identifiers: nil)
      campaign = try values.decodeIfPresent(List<Campaign>?.self, forKey: .campaign) ?? .init()
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(readableTitle, forKey: .readableTitle)
      try container.encode(_offering, forKey: .offering)
      try container.encode(_orderBump, forKey: .orderBump)
      try container.encode(_upsell, forKey: .upsell)
      try container.encode(campaign, forKey: .campaign)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}