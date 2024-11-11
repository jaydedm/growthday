// swiftlint:disable all
import Amplify
import Foundation

public struct Product: Model {
  public let id: String
  public var readableTitle: String
  public var title: String?
  public var source: ProductSource?
  public var frequency: ProductFrequency?
  public var stripePriceId: String?
  public var stripeProductId: String?
  public var productSku: String?
  public var subscriptionGroup: ProductSubscriptionGroup?
  public var subscriptionGroupOrder: Int?
  public var entitlement: ProductEntitlement?
  public var offerings: List<OfferingProduct>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      readableTitle: String,
      title: String? = nil,
      source: ProductSource? = nil,
      frequency: ProductFrequency? = nil,
      stripePriceId: String? = nil,
      stripeProductId: String? = nil,
      productSku: String? = nil,
      subscriptionGroup: ProductSubscriptionGroup? = nil,
      subscriptionGroupOrder: Int? = nil,
      entitlement: ProductEntitlement? = nil,
      offerings: List<OfferingProduct>? = []) {
    self.init(id: id,
      readableTitle: readableTitle,
      title: title,
      source: source,
      frequency: frequency,
      stripePriceId: stripePriceId,
      stripeProductId: stripeProductId,
      productSku: productSku,
      subscriptionGroup: subscriptionGroup,
      subscriptionGroupOrder: subscriptionGroupOrder,
      entitlement: entitlement,
      offerings: offerings,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      readableTitle: String,
      title: String? = nil,
      source: ProductSource? = nil,
      frequency: ProductFrequency? = nil,
      stripePriceId: String? = nil,
      stripeProductId: String? = nil,
      productSku: String? = nil,
      subscriptionGroup: ProductSubscriptionGroup? = nil,
      subscriptionGroupOrder: Int? = nil,
      entitlement: ProductEntitlement? = nil,
      offerings: List<OfferingProduct>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.readableTitle = readableTitle
      self.title = title
      self.source = source
      self.frequency = frequency
      self.stripePriceId = stripePriceId
      self.stripeProductId = stripeProductId
      self.productSku = productSku
      self.subscriptionGroup = subscriptionGroup
      self.subscriptionGroupOrder = subscriptionGroupOrder
      self.entitlement = entitlement
      self.offerings = offerings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}