// swiftlint:disable all
import Amplify
import Foundation

public struct RenewOfferResponse: Embeddable {
  var success: Bool
  var message: String
  var requiresAction: Bool?
  var paymentIntent: RenewOfferResponsePaymentIntent?
}