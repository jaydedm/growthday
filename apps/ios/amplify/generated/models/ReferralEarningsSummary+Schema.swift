// swiftlint:disable all
import Amplify
import Foundation

extension ReferralEarningsSummary {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case currentMonthEarnings
    case totalCustomerCount
    case transactions
    case totalLeadsCount
    case nextPayDay
    case totalEarningsPaid
    case totalVisitorCount
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let referralEarningsSummary = ReferralEarningsSummary.keys
    
    model.listPluralName = "ReferralEarningsSummaries"
    model.syncPluralName = "ReferralEarningsSummaries"
    
    model.fields(
      .field(referralEarningsSummary.currentMonthEarnings, is: .required, ofType: .int),
      .field(referralEarningsSummary.totalCustomerCount, is: .required, ofType: .int),
      .field(referralEarningsSummary.transactions, is: .required, ofType: .embeddedCollection(of: ReferralTransactionDetail.self)),
      .field(referralEarningsSummary.totalLeadsCount, is: .required, ofType: .int),
      .field(referralEarningsSummary.nextPayDay, is: .required, ofType: .date),
      .field(referralEarningsSummary.totalEarningsPaid, is: .required, ofType: .double),
      .field(referralEarningsSummary.totalVisitorCount, is: .required, ofType: .int)
    )
    }
}