// swiftlint:disable all
import Amplify
import Foundation

public struct Offering: Model {
  public let id: String
  public var readableTitle: String
  public var heading: String?
  public var image: CdnImage?
  public var description: String?
  public var redirectUrl: String?
  public var cta: String?
  internal var _media: LazyReference<Asset>
  public var media: Asset?   {
      get async throws { 
        try await _media.get()
      } 
    }
  public var type: OfferingType?
  public var products: List<OfferingProduct>?
  public var overrides: OfferingOverrides?
  public var offeringStackOfferings: List<OfferingStack>?
  public var offeringStackOrderBumps: List<OfferingStack>?
  public var offeringStackUpsellOfferings: List<OfferingStackUpsell>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      readableTitle: String,
      heading: String? = nil,
      image: CdnImage? = nil,
      description: String? = nil,
      redirectUrl: String? = nil,
      cta: String? = nil,
      media: Asset? = nil,
      type: OfferingType? = nil,
      products: List<OfferingProduct>? = [],
      overrides: OfferingOverrides? = nil,
      offeringStackOfferings: List<OfferingStack>? = [],
      offeringStackOrderBumps: List<OfferingStack>? = [],
      offeringStackUpsellOfferings: List<OfferingStackUpsell>? = []) {
    self.init(id: id,
      readableTitle: readableTitle,
      heading: heading,
      image: image,
      description: description,
      redirectUrl: redirectUrl,
      cta: cta,
      media: media,
      type: type,
      products: products,
      overrides: overrides,
      offeringStackOfferings: offeringStackOfferings,
      offeringStackOrderBumps: offeringStackOrderBumps,
      offeringStackUpsellOfferings: offeringStackUpsellOfferings,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      readableTitle: String,
      heading: String? = nil,
      image: CdnImage? = nil,
      description: String? = nil,
      redirectUrl: String? = nil,
      cta: String? = nil,
      media: Asset? = nil,
      type: OfferingType? = nil,
      products: List<OfferingProduct>? = [],
      overrides: OfferingOverrides? = nil,
      offeringStackOfferings: List<OfferingStack>? = [],
      offeringStackOrderBumps: List<OfferingStack>? = [],
      offeringStackUpsellOfferings: List<OfferingStackUpsell>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.readableTitle = readableTitle
      self.heading = heading
      self.image = image
      self.description = description
      self.redirectUrl = redirectUrl
      self.cta = cta
      self._media = LazyReference(media)
      self.type = type
      self.products = products
      self.overrides = overrides
      self.offeringStackOfferings = offeringStackOfferings
      self.offeringStackOrderBumps = offeringStackOrderBumps
      self.offeringStackUpsellOfferings = offeringStackUpsellOfferings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setMedia(_ media: Asset? = nil) {
    self._media = LazyReference(media)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      readableTitle = try values.decode(String.self, forKey: .readableTitle)
      heading = try? values.decode(String?.self, forKey: .heading)
      image = try? values.decode(CdnImage?.self, forKey: .image)
      description = try? values.decode(String?.self, forKey: .description)
      redirectUrl = try? values.decode(String?.self, forKey: .redirectUrl)
      cta = try? values.decode(String?.self, forKey: .cta)
      _media = try values.decodeIfPresent(LazyReference<Asset>.self, forKey: .media) ?? LazyReference(identifiers: nil)
      type = try? values.decode(OfferingType?.self, forKey: .type)
      products = try values.decodeIfPresent(List<OfferingProduct>?.self, forKey: .products) ?? .init()
      overrides = try? values.decode(OfferingOverrides?.self, forKey: .overrides)
      offeringStackOfferings = try values.decodeIfPresent(List<OfferingStack>?.self, forKey: .offeringStackOfferings) ?? .init()
      offeringStackOrderBumps = try values.decodeIfPresent(List<OfferingStack>?.self, forKey: .offeringStackOrderBumps) ?? .init()
      offeringStackUpsellOfferings = try values.decodeIfPresent(List<OfferingStackUpsell>?.self, forKey: .offeringStackUpsellOfferings) ?? .init()
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(readableTitle, forKey: .readableTitle)
      try container.encode(heading, forKey: .heading)
      try container.encode(image, forKey: .image)
      try container.encode(description, forKey: .description)
      try container.encode(redirectUrl, forKey: .redirectUrl)
      try container.encode(cta, forKey: .cta)
      try container.encode(_media, forKey: .media)
      try container.encode(type, forKey: .type)
      try container.encode(products, forKey: .products)
      try container.encode(overrides, forKey: .overrides)
      try container.encode(offeringStackOfferings, forKey: .offeringStackOfferings)
      try container.encode(offeringStackOrderBumps, forKey: .offeringStackOrderBumps)
      try container.encode(offeringStackUpsellOfferings, forKey: .offeringStackUpsellOfferings)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}