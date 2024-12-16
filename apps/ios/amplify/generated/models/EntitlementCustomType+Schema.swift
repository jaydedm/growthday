// swiftlint:disable all
import Amplify
import Foundation

extension EntitlementCustomType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case identifier
    case revenueCatEntitlementId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entitlementCustomType = EntitlementCustomType.keys
    
    model.listPluralName = "EntitlementCustomTypes"
    model.syncPluralName = "EntitlementCustomTypes"
    
    model.fields(
      .field(entitlementCustomType.identifier, is: .required, ofType: .string),
      .field(entitlementCustomType.revenueCatEntitlementId, is: .optional, ofType: .string)
    )
    }
}