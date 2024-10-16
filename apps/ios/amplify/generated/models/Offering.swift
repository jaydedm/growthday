// swiftlint:disable all
import Amplify
import Foundation

public struct Offering: Model {
  public var title: String?
  public let slugId: String
  public var isDefault: Bool?
  public var image: OfferingImage?
  public var description: String?
  public var cta: String?
  public var products: List<OfferingProduct>?
  public var features: [OfferingFeature?]?
  public var overrides: OfferingOverrides?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(title: String? = nil,
      slugId: String,
      isDefault: Bool? = nil,
      image: OfferingImage? = nil,
      description: String? = nil,
      cta: String? = nil,
      products: List<OfferingProduct>? = [],
      features: [OfferingFeature?]? = nil,
      overrides: OfferingOverrides? = nil) {
    self.init(title: title,
      slugId: slugId,
      isDefault: isDefault,
      image: image,
      description: description,
      cta: cta,
      products: products,
      features: features,
      overrides: overrides,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(title: String? = nil,
      slugId: String,
      isDefault: Bool? = nil,
      image: OfferingImage? = nil,
      description: String? = nil,
      cta: String? = nil,
      products: List<OfferingProduct>? = [],
      features: [OfferingFeature?]? = nil,
      overrides: OfferingOverrides? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.title = title
      self.slugId = slugId
      self.isDefault = isDefault
      self.image = image
      self.description = description
      self.cta = cta
      self.products = products
      self.features = features
      self.overrides = overrides
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}