// swiftlint:disable all
import Amplify
import Foundation

public struct Offering: Model {
  public let id: String
  public var title: String?
  public var image: CdnImage?
  public var description: String?
  public var cta: String?
  public var products: List<OfferingProduct>?
  public var features: [OfferingFeature?]?
  public var overrides: OfferingOverrides?
  public var offeringStackOfferings: List<OfferingStack>?
  public var offeringStackOrderBumps: List<OfferingStack>?
  public var offeringStackUpsellOfferings: List<OfferingStackUpsell>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      title: String? = nil,
      image: CdnImage? = nil,
      description: String? = nil,
      cta: String? = nil,
      products: List<OfferingProduct>? = [],
      features: [OfferingFeature?]? = nil,
      overrides: OfferingOverrides? = nil,
      offeringStackOfferings: List<OfferingStack>? = [],
      offeringStackOrderBumps: List<OfferingStack>? = [],
      offeringStackUpsellOfferings: List<OfferingStackUpsell>? = []) {
    self.init(id: id,
      title: title,
      image: image,
      description: description,
      cta: cta,
      products: products,
      features: features,
      overrides: overrides,
      offeringStackOfferings: offeringStackOfferings,
      offeringStackOrderBumps: offeringStackOrderBumps,
      offeringStackUpsellOfferings: offeringStackUpsellOfferings,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      title: String? = nil,
      image: CdnImage? = nil,
      description: String? = nil,
      cta: String? = nil,
      products: List<OfferingProduct>? = [],
      features: [OfferingFeature?]? = nil,
      overrides: OfferingOverrides? = nil,
      offeringStackOfferings: List<OfferingStack>? = [],
      offeringStackOrderBumps: List<OfferingStack>? = [],
      offeringStackUpsellOfferings: List<OfferingStackUpsell>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.title = title
      self.image = image
      self.description = description
      self.cta = cta
      self.products = products
      self.features = features
      self.overrides = overrides
      self.offeringStackOfferings = offeringStackOfferings
      self.offeringStackOrderBumps = offeringStackOrderBumps
      self.offeringStackUpsellOfferings = offeringStackUpsellOfferings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}