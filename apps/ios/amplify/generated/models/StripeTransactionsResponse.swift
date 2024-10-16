// swiftlint:disable all
import Amplify
import Foundation

public struct StripeTransactionsResponse: Embeddable {
  var items: [StripeTransaction?]
  var nextToken: String?
}