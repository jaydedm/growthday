// swiftlint:disable all
import Amplify
import Foundation

public struct RevenueCatSubscriber: Embeddable {
  var entitlements: String?
  var firstSeen: String?
  var managementUrl: String?
  var nonSubscriptions: String?
  var originalAppUserId: String?
  var originalApplicationVersion: String?
  var originalPurchaseDate: String?
  var otherPurchases: String?
  var subscriptions: String?
}