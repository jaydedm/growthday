// swiftlint:disable all
import Amplify
import Foundation

public struct RevenueCatEntitlementResponse: Embeddable {
  var requestDate: String
  var subscriber: RevenueCatSubscriber
}