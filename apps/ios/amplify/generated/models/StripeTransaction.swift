// swiftlint:disable all
import Amplify
import Foundation

public struct StripeTransaction: Embeddable {
  var id: String
  var amount: Int
  var tax: Int
  var currency: String
  var status: StripeTransactionStatus?
  var date: String
  var description: String
  var invoicePdfUrl: String?
  var lineItems: [StripeTransactionLineItem?]
}