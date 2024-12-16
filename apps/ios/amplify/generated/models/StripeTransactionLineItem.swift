// swiftlint:disable all
import Amplify
import Foundation

public struct StripeTransactionLineItem: Embeddable {
  var title: String
  var description: String
  var periodStart: Temporal.DateTime?
  var periodEnd: Temporal.DateTime?
  var priceId: String?
  var amount: Int
  var tax: Int
  var quantity: Int
}