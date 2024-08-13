// swiftlint:disable all
import Amplify
import Foundation

public struct CancelSubscriptionResult: Embeddable {
  var success: Bool?
  var message: String?
}