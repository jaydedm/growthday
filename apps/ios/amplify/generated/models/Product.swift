// swiftlint:disable all
import Amplify
import Foundation

public struct Product: Model {
  public var title: String?
  public var frequency: ProductFrequency?
  public let stripePriceId: String
  public var stripeProductId: String
  public var offerings: List<OfferingProduct>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(title: String? = nil,
      frequency: ProductFrequency? = nil,
      stripePriceId: String,
      stripeProductId: String,
      offerings: List<OfferingProduct>? = []) {
    self.init(title: title,
      frequency: frequency,
      stripePriceId: stripePriceId,
      stripeProductId: stripeProductId,
      offerings: offerings,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(title: String? = nil,
      frequency: ProductFrequency? = nil,
      stripePriceId: String,
      stripeProductId: String,
      offerings: List<OfferingProduct>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.title = title
      self.frequency = frequency
      self.stripePriceId = stripePriceId
      self.stripeProductId = stripeProductId
      self.offerings = offerings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}