// swiftlint:disable all
import Amplify
import Foundation

public struct StripeIntentResponse: Embeddable {
  var id: String?
  var type: String?
  var clientSecret: String?
  var invoiceId: String?
  var offerId: String?
}