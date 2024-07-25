// swiftlint:disable all
import Amplify
import Foundation

public struct ReferralTransactionDetail: Embeddable {
  var customerCount: Int
  var earnings: Double
  var leadsCount: Int
  var transactionMonth: Temporal.Date
  var visitorCount: Int
}