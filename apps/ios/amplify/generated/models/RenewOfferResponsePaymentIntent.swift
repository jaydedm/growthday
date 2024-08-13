// swiftlint:disable all
import Amplify
import Foundation

public struct RenewOfferResponsePaymentIntent: Embeddable {
  var id: String?
  var clientSecret: String?
  var type: String?
  var subscriptionId: String?
}