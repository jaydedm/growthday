// swiftlint:disable all
import Amplify
import Foundation

public struct Campaign: Model {
  public let id: String
  public var readableTitle: String
  public var isDefault: Bool?
  internal var _offeringStack: LazyReference<OfferingStack>
  public var offeringStack: OfferingStack?   {
      get async throws { 
        try await _offeringStack.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      readableTitle: String,
      isDefault: Bool? = nil,
      offeringStack: OfferingStack? = nil) {
    self.init(id: id,
      readableTitle: readableTitle,
      isDefault: isDefault,
      offeringStack: offeringStack,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      readableTitle: String,
      isDefault: Bool? = nil,
      offeringStack: OfferingStack? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.readableTitle = readableTitle
      self.isDefault = isDefault
      self._offeringStack = LazyReference(offeringStack)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setOfferingStack(_ offeringStack: OfferingStack? = nil) {
    self._offeringStack = LazyReference(offeringStack)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      readableTitle = try values.decode(String.self, forKey: .readableTitle)
      isDefault = try? values.decode(Bool?.self, forKey: .isDefault)
      _offeringStack = try values.decodeIfPresent(LazyReference<OfferingStack>.self, forKey: .offeringStack) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(readableTitle, forKey: .readableTitle)
      try container.encode(isDefault, forKey: .isDefault)
      try container.encode(_offeringStack, forKey: .offeringStack)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}