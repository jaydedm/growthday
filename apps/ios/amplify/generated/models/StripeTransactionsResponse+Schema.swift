// swiftlint:disable all
import Amplify
import Foundation

extension StripeTransactionsResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case items
    case nextToken
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripeTransactionsResponse = StripeTransactionsResponse.keys
    
    model.listPluralName = "StripeTransactionsResponses"
    model.syncPluralName = "StripeTransactionsResponses"
    
    model.fields(
      .field(stripeTransactionsResponse.items, is: .required, ofType: .embeddedCollection(of: StripeTransaction.self)),
      .field(stripeTransactionsResponse.nextToken, is: .optional, ofType: .string)
    )
    }
}