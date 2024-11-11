// swiftlint:disable all
import Amplify
import Foundation

extension ProductEntitlement {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case identifier
    case revenueCatEntitlementId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let productEntitlement = ProductEntitlement.keys
    
    model.listPluralName = "ProductEntitlements"
    model.syncPluralName = "ProductEntitlements"
    
    model.fields(
      .field(productEntitlement.identifier, is: .required, ofType: .string),
      .field(productEntitlement.revenueCatEntitlementId, is: .optional, ofType: .string)
    )
    }
}