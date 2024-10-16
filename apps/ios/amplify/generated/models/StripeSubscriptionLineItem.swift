// swiftlint:disable all
import Amplify
import Foundation

public struct StripeSubscriptionLineItem: Embeddable {
  var id: String
  var priceId: String
  var amount: Int
  var quantity: Int
  var currency: String
  var interval: StripeSubscriptionLineItemInterval?
  var productId: String
  var productName: String?
  var productImage: String?
}