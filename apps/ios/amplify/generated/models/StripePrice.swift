// swiftlint:disable all
import Amplify
import Foundation

public struct StripePrice: Embeddable {
  var id: String
  var productId: String
  var name: String
  var amount: Int
  var currency: String
  var interval: StripePriceInterval?
}