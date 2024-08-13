// swiftlint:disable all
import Amplify
import Foundation

public struct PurchaseResult: Embeddable {
  var success: Bool
  var message: String?
  var requiresAction: Bool?
  var paymentIntents: [StripeIntentResponse?]?
}