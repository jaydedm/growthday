// swiftlint:disable all
import Amplify
import Foundation

extension StripeTransaction {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case amount
    case tax
    case currency
    case status
    case date
    case description
    case lineItems
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeTransaction = StripeTransaction.keys
    
    model.listPluralName = "StripeTransactions"
    model.syncPluralName = "StripeTransactions"
    
    model.fields(
      .field(stripeTransaction.id, is: .required, ofType: .string),
      .field(stripeTransaction.amount, is: .required, ofType: .int),
      .field(stripeTransaction.tax, is: .required, ofType: .int),
      .field(stripeTransaction.currency, is: .required, ofType: .string),
      .field(stripeTransaction.status, is: .required, ofType: .string),
      .field(stripeTransaction.date, is: .required, ofType: .string),
      .field(stripeTransaction.description, is: .required, ofType: .string),
      .field(stripeTransaction.lineItems, is: .required, ofType: .embeddedCollection(of: StripeTransactionLineItem.self))
    )
    }
}