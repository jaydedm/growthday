// swiftlint:disable all
import Amplify
import Foundation

public struct ProductCustomType: Embeddable {
  var name: String
  var description: String?
  var productNamespace: String
  var store: ProductCustomTypeStore?
  var productCategory: String?
  var billingInterval: ProductCustomTypeBillingInterval?
  var businessUnit: ProductCustomTypeBusinessUnit?
  var priceId: String?
  var productId: String
  var subscriptionGroup: ProductCustomTypeSubscriptionGroup?
  var entitlements: [EntitlementCustomType?]?
}