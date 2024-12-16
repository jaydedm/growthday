// swiftlint:disable all
import Amplify
import Foundation

extension StripePurchaseLineItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case name
    case priceId
    case amount
    case quantity
    case currency
    case interval
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let stripePurchaseLineItem = StripePurchaseLineItem.keys
    
    model.listPluralName = "StripePurchaseLineItems"
    model.syncPluralName = "StripePurchaseLineItems"
    
    model.fields(
      .field(stripePurchaseLineItem.id, is: .required, ofType: .string),
      .field(stripePurchaseLineItem.name, is: .required, ofType: .string),
      .field(stripePurchaseLineItem.priceId, is: .required, ofType: .string),
      .field(stripePurchaseLineItem.amount, is: .required, ofType: .int),
      .field(stripePurchaseLineItem.quantity, is: .required, ofType: .int),
      .field(stripePurchaseLineItem.currency, is: .required, ofType: .string),
      .field(stripePurchaseLineItem.interval, is: .optional, ofType: .enum(type: StripePurchaseLineItemInterval.self))
    )
    }
}