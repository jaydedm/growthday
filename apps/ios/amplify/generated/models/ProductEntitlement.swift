// swiftlint:disable all
import Amplify
import Foundation

public struct ProductEntitlement: Embeddable {
  var identifier: String
  var revenueCatEntitlementId: String?
}