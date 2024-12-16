// swiftlint:disable all
import Amplify
import Foundation

public struct EntitlementCustomType: Embeddable {
  var identifier: String
  var revenueCatEntitlementId: String?
}