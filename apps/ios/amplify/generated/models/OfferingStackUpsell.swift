// swiftlint:disable all
import Amplify
import Foundation

public struct OfferingStackUpsell: Model {
  public let id: String
  internal var _offering: LazyReference<Offering>
  public var offering: Offering?   {
      get async throws { 
        try await _offering.get()
      } 
    }
  internal var _upsellYesParent: LazyReference<OfferingStackUpsell>
  public var upsellYesParent: OfferingStackUpsell?   {
      get async throws { 
        try await _upsellYesParent.get()
      } 
    }
  internal var _upsellYes: LazyReference<OfferingStackUpsell>
  public var upsellYes: OfferingStackUpsell?   {
      get async throws { 
        try await _upsellYes.get()
      } 
    }
  internal var _upsellNoParent: LazyReference<OfferingStackUpsell>
  public var upsellNoParent: OfferingStackUpsell?   {
      get async throws { 
        try await _upsellNoParent.get()
      } 
    }
  internal var _upsellNo: LazyReference<OfferingStackUpsell>
  public var upsellNo: OfferingStackUpsell?   {
      get async throws { 
        try await _upsellNo.get()
      } 
    }
  internal var _offeringStack: LazyReference<OfferingStack>
  public var offeringStack: OfferingStack?   {
      get async throws { 
        try await _offeringStack.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      offering: Offering? = nil,
      upsellYesParent: OfferingStackUpsell? = nil,
      upsellYes: OfferingStackUpsell? = nil,
      upsellNoParent: OfferingStackUpsell? = nil,
      upsellNo: OfferingStackUpsell? = nil,
      offeringStack: OfferingStack? = nil) {
    self.init(id: id,
      offering: offering,
      upsellYesParent: upsellYesParent,
      upsellYes: upsellYes,
      upsellNoParent: upsellNoParent,
      upsellNo: upsellNo,
      offeringStack: offeringStack,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      offering: Offering? = nil,
      upsellYesParent: OfferingStackUpsell? = nil,
      upsellYes: OfferingStackUpsell? = nil,
      upsellNoParent: OfferingStackUpsell? = nil,
      upsellNo: OfferingStackUpsell? = nil,
      offeringStack: OfferingStack? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self._offering = LazyReference(offering)
      self._upsellYesParent = LazyReference(upsellYesParent)
      self._upsellYes = LazyReference(upsellYes)
      self._upsellNoParent = LazyReference(upsellNoParent)
      self._upsellNo = LazyReference(upsellNo)
      self._offeringStack = LazyReference(offeringStack)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setOffering(_ offering: Offering? = nil) {
    self._offering = LazyReference(offering)
  }
  public mutating func setUpsellYesParent(_ upsellYesParent: OfferingStackUpsell? = nil) {
    self._upsellYesParent = LazyReference(upsellYesParent)
  }
  public mutating func setUpsellYes(_ upsellYes: OfferingStackUpsell? = nil) {
    self._upsellYes = LazyReference(upsellYes)
  }
  public mutating func setUpsellNoParent(_ upsellNoParent: OfferingStackUpsell? = nil) {
    self._upsellNoParent = LazyReference(upsellNoParent)
  }
  public mutating func setUpsellNo(_ upsellNo: OfferingStackUpsell? = nil) {
    self._upsellNo = LazyReference(upsellNo)
  }
  public mutating func setOfferingStack(_ offeringStack: OfferingStack? = nil) {
    self._offeringStack = LazyReference(offeringStack)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _offering = try values.decodeIfPresent(LazyReference<Offering>.self, forKey: .offering) ?? LazyReference(identifiers: nil)
      _upsellYesParent = try values.decodeIfPresent(LazyReference<OfferingStackUpsell>.self, forKey: .upsellYesParent) ?? LazyReference(identifiers: nil)
      _upsellYes = try values.decodeIfPresent(LazyReference<OfferingStackUpsell>.self, forKey: .upsellYes) ?? LazyReference(identifiers: nil)
      _upsellNoParent = try values.decodeIfPresent(LazyReference<OfferingStackUpsell>.self, forKey: .upsellNoParent) ?? LazyReference(identifiers: nil)
      _upsellNo = try values.decodeIfPresent(LazyReference<OfferingStackUpsell>.self, forKey: .upsellNo) ?? LazyReference(identifiers: nil)
      _offeringStack = try values.decodeIfPresent(LazyReference<OfferingStack>.self, forKey: .offeringStack) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_offering, forKey: .offering)
      try container.encode(_upsellYesParent, forKey: .upsellYesParent)
      try container.encode(_upsellYes, forKey: .upsellYes)
      try container.encode(_upsellNoParent, forKey: .upsellNoParent)
      try container.encode(_upsellNo, forKey: .upsellNo)
      try container.encode(_offeringStack, forKey: .offeringStack)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}