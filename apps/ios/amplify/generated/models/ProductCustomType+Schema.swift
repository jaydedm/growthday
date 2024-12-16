// swiftlint:disable all
import Amplify
import Foundation

extension ProductCustomType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case name
    case description
    case productNamespace
    case store
    case productCategory
    case billingInterval
    case businessUnit
    case priceId
    case productId
    case subscriptionGroup
    case entitlements
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let productCustomType = ProductCustomType.keys
    
    model.listPluralName = "ProductCustomTypes"
    model.syncPluralName = "ProductCustomTypes"
    
    model.fields(
      .field(productCustomType.name, is: .required, ofType: .string),
      .field(productCustomType.description, is: .optional, ofType: .string),
      .field(productCustomType.productNamespace, is: .required, ofType: .string),
      .field(productCustomType.store, is: .optional, ofType: .enum(type: ProductCustomTypeStore.self)),
      .field(productCustomType.productCategory, is: .optional, ofType: .string),
      .field(productCustomType.billingInterval, is: .optional, ofType: .enum(type: ProductCustomTypeBillingInterval.self)),
      .field(productCustomType.businessUnit, is: .optional, ofType: .enum(type: ProductCustomTypeBusinessUnit.self)),
      .field(productCustomType.priceId, is: .optional, ofType: .string),
      .field(productCustomType.productId, is: .required, ofType: .string),
      .field(productCustomType.subscriptionGroup, is: .optional, ofType: .enum(type: ProductCustomTypeSubscriptionGroup.self)),
      .field(productCustomType.entitlements, is: .optional, ofType: .embeddedCollection(of: EntitlementCustomType.self))
    )
    }
}