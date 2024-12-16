// swiftlint:disable all
import Amplify
import Foundation

public struct Product: Model {
  public let id: String
  public var name: String
  public var description: String?
  public var productNamespace: String
  public var store: ProductStore?
  public var productCategory: String?
  public var billingInterval: ProductBillingInterval?
  public var businessUnit: ProductBusinessUnit?
  public var priceId: String?
  public var productId: String
  public var subscriptionGroup: ProductSubscriptionGroup?
  public var entitlements: [EntitlementCustomType?]?
  public var offerings: List<OfferingProduct>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      name: String,
      description: String? = nil,
      productNamespace: String,
      store: ProductStore? = nil,
      productCategory: String? = nil,
      billingInterval: ProductBillingInterval? = nil,
      businessUnit: ProductBusinessUnit? = nil,
      priceId: String? = nil,
      productId: String,
      subscriptionGroup: ProductSubscriptionGroup? = nil,
      entitlements: [EntitlementCustomType?]? = nil,
      offerings: List<OfferingProduct>? = []) {
    self.init(id: id,
      name: name,
      description: description,
      productNamespace: productNamespace,
      store: store,
      productCategory: productCategory,
      billingInterval: billingInterval,
      businessUnit: businessUnit,
      priceId: priceId,
      productId: productId,
      subscriptionGroup: subscriptionGroup,
      entitlements: entitlements,
      offerings: offerings,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      name: String,
      description: String? = nil,
      productNamespace: String,
      store: ProductStore? = nil,
      productCategory: String? = nil,
      billingInterval: ProductBillingInterval? = nil,
      businessUnit: ProductBusinessUnit? = nil,
      priceId: String? = nil,
      productId: String,
      subscriptionGroup: ProductSubscriptionGroup? = nil,
      entitlements: [EntitlementCustomType?]? = nil,
      offerings: List<OfferingProduct>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.name = name
      self.description = description
      self.productNamespace = productNamespace
      self.store = store
      self.productCategory = productCategory
      self.billingInterval = billingInterval
      self.businessUnit = businessUnit
      self.priceId = priceId
      self.productId = productId
      self.subscriptionGroup = subscriptionGroup
      self.entitlements = entitlements
      self.offerings = offerings
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}