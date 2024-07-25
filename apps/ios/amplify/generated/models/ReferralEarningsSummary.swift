// swiftlint:disable all
import Amplify
import Foundation

public struct ReferralEarningsSummary: Embeddable {
  var currentMonthEarnings: Int
  var totalCustomerCount: Int
  var transactions: [ReferralTransactionDetail]
  var totalLeadsCount: Int
  var nextPayDay: Temporal.Date
  var totalEarningsPaid: Double
  var totalVisitorCount: Int
}