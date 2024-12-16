// swiftlint:disable all
import Amplify
import Foundation

extension StripeTransactionLineItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case title
    case description
    case periodStart
    case periodEnd
    case priceId
    case amount
    case tax
    case quantity
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeTransactionLineItem = StripeTransactionLineItem.keys
    
    model.listPluralName = "StripeTransactionLineItems"
    model.syncPluralName = "StripeTransactionLineItems"
    
    model.fields(
      .field(stripeTransactionLineItem.title, is: .required, ofType: .string),
      .field(stripeTransactionLineItem.description, is: .required, ofType: .string),
      .field(stripeTransactionLineItem.periodStart, is: .optional, ofType: .dateTime),
      .field(stripeTransactionLineItem.periodEnd, is: .optional, ofType: .dateTime),
      .field(stripeTransactionLineItem.priceId, is: .optional, ofType: .string),
      .field(stripeTransactionLineItem.amount, is: .required, ofType: .int),
      .field(stripeTransactionLineItem.tax, is: .required, ofType: .int),
      .field(stripeTransactionLineItem.quantity, is: .required, ofType: .int)
    )
    }
}