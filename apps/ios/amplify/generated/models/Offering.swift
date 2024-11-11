// swiftlint:disable all
import Amplify
import Foundation

public struct Offering: Model {
  public let id: String
  public var readableTitle: String
  public var heading: String?
  public var image: CdnImage?
  public var description: String?
  public var cta: String?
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
      cta: String? = nil,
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
      cta: cta,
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
      cta: String? = nil,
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
      self.cta = cta
      self.type = type
      self.products = products
      self.overrides = overrides
      self.offeringStackOfferings = offeringStackOfferings
      self.offeringStackOrderBumps = offeringStackOrderBumps
      self.offeringStackUpsellOfferings = offeringStackUpsellOfferings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}