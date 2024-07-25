// swiftlint:disable all
import Amplify
import Foundation

extension ReferralTransactionDetail {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case customerCount
    case earnings
    case leadsCount
    case transactionMonth
    case visitorCount
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let referralTransactionDetail = ReferralTransactionDetail.keys
    
    model.listPluralName = "ReferralTransactionDetails"
    model.syncPluralName = "ReferralTransactionDetails"
    
    model.fields(
      .field(referralTransactionDetail.customerCount, is: .required, ofType: .int),
      .field(referralTransactionDetail.earnings, is: .required, ofType: .double),
      .field(referralTransactionDetail.leadsCount, is: .required, ofType: .int),
      .field(referralTransactionDetail.transactionMonth, is: .required, ofType: .date),
      .field(referralTransactionDetail.visitorCount, is: .required, ofType: .int)
    )
    }
}