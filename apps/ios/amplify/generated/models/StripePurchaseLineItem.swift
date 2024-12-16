// swiftlint:disable all
import Amplify
import Foundation

public struct StripePurchaseLineItem: Embeddable {
  var id: String
  var name: String
  var priceId: String
  var amount: Int
  var quantity: Int
  var currency: String
  var interval: StripePurchaseLineItemInterval?
}