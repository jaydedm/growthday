// swiftlint:disable all
import Amplify
import Foundation

extension Address {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case line1
    case line2
    case city
    case state
    case zip
    case country
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let address = Address.keys
    
    model.listPluralName = "Addresses"
    model.syncPluralName = "Addresses"
    
    model.fields(
      .field(address.line1, is: .optional, ofType: .string),
      .field(address.line2, is: .optional, ofType: .string),
      .field(address.city, is: .optional, ofType: .string),
      .field(address.state, is: .optional, ofType: .string),
      .field(address.zip, is: .optional, ofType: .string),
      .field(address.country, is: .optional, ofType: .string)
    )
    }
}